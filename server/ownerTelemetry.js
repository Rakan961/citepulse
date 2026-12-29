import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb, verifyBearerToken } from './firebaseAdmin.js';
import { OUTREACH_AGENCIES, OUTREACH_BY_SHARE_ID } from './data/outreachCatalog.js';

export const DEFAULT_OWNER_EMAILS = ['rakan_loves@yahoo.com', 'aifactory.global5@gmail.com'];

export function getAllowedOwnerEmails() {
  const raw = process.env.OWNER_EMAILS || '';
  const extra = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_OWNER_EMAILS.map((e) => e.toLowerCase()), ...extra]);
}

export function isOwnerDecodedToken(decoded) {
  if (!decoded || !decoded.uid || !decoded.email) return false;
  if (decoded.email_verified === false) return false;
  const allowed = getAllowedOwnerEmails();
  return allowed.has(String(decoded.email).trim().toLowerCase());
}

export async function requireOwner(req, res, next) {
  const decoded = await verifyBearerToken(req);
  if (!decoded || !decoded.uid) {
    return res.status(401).json({
      error: 'AUTH_REQUIRED',
      message: 'Valid Firebase Authentication Bearer ID token is required.'
    });
  }
  if (!isOwnerDecodedToken(decoded)) {
    return res.status(403).json({
      error: 'OWNER_FORBIDDEN',
      message: 'This dashboard is restricted to the verified site owner account.'
    });
  }
  req.user = decoded;
  return next();
}

export function getUtcDayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

const BOT_UA_RE = /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|whatsapp|telegrambot|slackbot|discordbot|preview|curl|wget|headless/i;

export function isLikelyAutomatedBot(req) {
  const ua = String(req.headers?.['user-agent'] || '');
  return !ua || BOT_UA_RE.test(ua);
}

export function trackDailyStat(field, delta = 1, now = new Date()) {
  if (!field) return;
  const dayKey = getUtcDayKey(now);
  adminDb
    .collection('daily_stats')
    .doc(dayKey)
    .set(
      {
        day: dayKey,
        [field]: FieldValue.increment(delta),
        updatedAt: now.toISOString()
      },
      { merge: true }
    )
    .catch(() => {});
}

export function trackReportOpen({ shareId, domain = '', overallScore = null, grade = '', pitchId = '', req }) {
  if (!shareId || typeof shareId !== 'string') return;
  if (req?.query?.preview === 'owner') return;
  const isBot = req ? isLikelyAutomatedBot(req) : false;
  const now = new Date();
  const iso = now.toISOString();
  const country = String(
    req?.headers?.['x-appengine-country'] || req?.headers?.['cf-ipcountry'] || ''
  )
    .trim()
    .slice(0, 8);
  const referrer = String(req?.headers?.referer || req?.headers?.referrer || '')
    .trim()
    .slice(0, 200);
  const outreach = OUTREACH_BY_SHARE_ID.get(shareId) || null;

  const updatePayload = {
    shareId: shareId.slice(0, 64),
    domain: String(domain || outreach?.domain || '').slice(0, 253),
    agencyName: outreach?.agencyName || '',
    isOutreachTarget: Boolean(outreach),
    lastViewedAt: iso,
    views: FieldValue.increment(1)
  };
  if (isBot) {
    updatePayload.botViews = FieldValue.increment(1);
  } else {
    updatePayload.humanViews = FieldValue.increment(1);
    updatePayload.lastHumanViewedAt = iso;
  }
  if (overallScore !== null && Number.isFinite(Number(overallScore))) {
    updatePayload.overallScore = Number(overallScore);
  }
  if (grade) {
    updatePayload.grade = String(grade).slice(0, 6);
  }
  if (country && country !== 'ZZ') {
    updatePayload.lastCountry = country;
  }
  if (referrer) {
    updatePayload.lastReferrer = referrer;
  }
  if (pitchId) {
    updatePayload.lastPitchId = String(pitchId).slice(0, 64);
  }

  adminDb
    .collection('report_views')
    .doc(shareId)
    .set(updatePayload, { merge: true })
    .catch(() => {});

  if (!isBot) {
    trackDailyStat('reportOpens', 1, now);
  }
}

export async function buildOwnerSummary(ownerUser) {
  const [dailySnap, viewsSnap, intentsSnap, subsSnap, recentAuditsSnap] = await Promise.all([
    adminDb.collection('daily_stats').orderBy('day', 'desc').limit(14).get().catch(() => ({ docs: [] })),
    adminDb.collection('report_views').orderBy('lastViewedAt', 'desc').limit(150).get().catch(() => ({ docs: [] })),
    adminDb.collection('upgrade_intents').orderBy('createdAt', 'desc').limit(100).get().catch(() => ({ docs: [] })),
    adminDb.collection('subscriptions').orderBy('updatedAt', 'desc').limit(100).get().catch(() => ({ docs: [] })),
    adminDb.collection('audits').orderBy('createdAt', 'desc').limit(30).get().catch(() => ({ docs: [] }))
  ]);

  const dailyStats = dailySnap.docs
    .map((d) => d.data())
    .sort((a, b) => String(a.day || '').localeCompare(String(b.day || '')));

  const viewsMap = new Map();
  for (const doc of viewsSnap.docs) {
    viewsMap.set(doc.id, { shareId: doc.id, ...doc.data() });
  }

  const outreachReports = OUTREACH_AGENCIES.map((agency) => {
    const v = viewsMap.get(agency.shareId) || null;
    return {
      shareId: agency.shareId,
      domain: agency.domain,
      agencyName: agency.agencyName,
      region: agency.region,
      email: agency.email,
      channel: agency.channel,
      lang: agency.lang,
      views: Number(v?.views || 0),
      humanViews: Number(v?.humanViews || 0),
      botViews: Number(v?.botViews || 0),
      lastViewedAt: v?.lastHumanViewedAt || v?.lastViewedAt || null,
      lastCountry: v?.lastCountry || '',
      overallScore: v?.overallScore ?? null,
      grade: v?.grade || ''
    };
  }).sort((a, b) => {
    if (b.humanViews !== a.humanViews) return b.humanViews - a.humanViews;
    if (b.views !== a.views) return b.views - a.views;
    return String(b.lastViewedAt || '').localeCompare(String(a.lastViewedAt || ''));
  });

  const otherOpenedReports = [];
  for (const [shareId, v] of viewsMap.entries()) {
    if (!OUTREACH_BY_SHARE_ID.has(shareId)) {
      otherOpenedReports.push({
        shareId,
        domain: v.domain || shareId,
        views: Number(v.views || 0),
        humanViews: Number(v.humanViews || 0),
        lastViewedAt: v.lastHumanViewedAt || v.lastViewedAt || null,
        lastCountry: v.lastCountry || '',
        overallScore: v.overallScore ?? null,
        grade: v.grade || ''
      });
    }
  }

  const rawOrders = intentsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  // Check Firebase Auth registration status for order emails (up to 25 unique emails)
  const uniqueEmails = [...new Set(rawOrders.map((o) => String(o.email || '').trim().toLowerCase()).filter(Boolean))].slice(0, 25);
  const authStatusByEmail = new Map();
  await Promise.all(
    uniqueEmails.map(async (em) => {
      try {
        const u = await adminAuth.getUserByEmail(em);
        authStatusByEmail.set(em, { registered: true, emailVerified: Boolean(u.emailVerified), uid: u.uid });
      } catch {
        authStatusByEmail.set(em, { registered: false, emailVerified: false, uid: null });
      }
    })
  );

  const ordersAndLeads = rawOrders.map((o) => {
    const em = String(o.email || '').trim().toLowerCase();
    const authInfo = authStatusByEmail.get(em) || { registered: false, emailVerified: false };
    return {
      intentId: o.intentId || o.id,
      email: o.email || '',
      companyDomain: o.companyDomain || '',
      planId: o.planId || '',
      planName: o.planName || o.planId || '',
      billingCycle: o.billingCycle || '',
      quotedAmountUsd: Number(o.quotedAmountUsd || 0),
      preferredGateway: o.preferredGateway || '',
      status: o.status || '',
      createdAt: o.createdAt || '',
      expiresAt: o.expiresAt || null,
      accountRegistered: authInfo.registered,
      emailVerified: authInfo.emailVerified
    };
  });

  const subscriptions = subsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const recentAudits = recentAuditsSnap.docs.map((d) => {
    const data = d.data();
    return {
      shareId: d.id,
      domain: data.domain || '',
      overallScore: data.overallScore ?? 0,
      grade: data.grade || '',
      scannedAt: data.scannedAt || data.createdAt || ''
    };
  });

  const todayKey = getUtcDayKey();
  const todayRow = dailyStats.find((r) => r.day === todayKey) || {};
  const totals14d = dailyStats.reduce(
    (acc, r) => {
      acc.pageViews += Number(r.pageViews || 0);
      acc.scans += Number(r.scans || 0);
      acc.reportOpens += Number(r.reportOpens || 0);
      acc.checkouts += Number(r.checkouts || 0);
      acc.leads += Number(r.leads || 0);
      return acc;
    },
    { pageViews: 0, scans: 0, reportOpens: 0, checkouts: 0, leads: 0 }
  );

  const openedOutreachCount = outreachReports.filter((r) => r.humanViews > 0 || r.views > 0).length;
  const paidOrders = ordersAndLeads.filter((o) => o.status === 'paid');
  const checkoutOrders = ordersAndLeads.filter((o) => o.status === 'paypal_checkout_initiated' || o.status === 'paid');
  const todayCheckouts = checkoutOrders.filter((o) => String(o.createdAt || '').startsWith(todayKey)).length;

  return {
    ownerEmail: ownerUser?.email || '',
    generatedAt: new Date().toISOString(),
    kpis: {
      todayPageViews: Number(todayRow.pageViews || 0),
      todayScans: Number(todayRow.scans || 0),
      todayReportOpens: Number(todayRow.reportOpens || 0),
      todayCheckouts,
      total14dPageViews: totals14d.pageViews,
      total14dScans: totals14d.scans,
      total14dReportOpens: totals14d.reportOpens,
      outreachTotalCount: OUTREACH_AGENCIES.length,
      outreachGmailDraftsCount: OUTREACH_AGENCIES.filter((a) => a.channel === 'gmail_draft').length,
      outreachOpenedCount: openedOutreachCount,
      checkoutIntentsCount: checkoutOrders.length,
      paidSubscriptionsCount: paidOrders.length,
      paidRevenueUsd: paidOrders.reduce((s, o) => s + (o.quotedAmountUsd || 0), 0)
    },
    dailyStats,
    outreachReports,
    otherOpenedReports,
    ordersAndLeads,
    subscriptions,
    recentAudits
  };
}
