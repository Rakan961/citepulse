import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb, requireAuth, verifyBearerToken } from './server/firebaseAdmin.js';
import { recordPayment } from './server/billing/manualPayPal.mjs';
import {
  buildOwnerSummary,
  isLikelyAutomatedBot,
  requireOwner,
  trackDailyStat,
  trackReportOpen
} from './server/ownerTelemetry.js';
import { SOLUTIONS_CATALOG, getSolutionBySlug } from './server/data/solutionsCatalog.js';
import { renderLaunchKitForOrigin } from './server/data/gtmCatalog.js';
import { TargetValidationError, createIpRateLimiter } from './server/security/ssrfGuard.js';
import { calculateRevenueImpact, compareTwoDomains, runLiveDomainScan } from './server/scanners/domainScanner.js';
import {
  generateSelfLlmsFullTxt,
  generateSelfLlmsTxt,
  generateSelfRobotsTxt,
  generateSelfSecurityTxt,
  generateSitemapXml,
  injectSeoIntoHtmlTemplate,
  renderBadgeSvg,
  renderOgCardSvg,
  resolveRouteSeoMeta
} from './server/seo/seoAssets.js';
import { createBillingApiRouter, createWebhookRouter, getBillingModeInfo } from './server/billing/billingRouter.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, 'dist');
const distIndexPath = path.join(distDir, 'index.html');
const devIndexPath = path.resolve(__dirname, 'index.html');

const recentMemoryReports = new Map();

function getPublicOrigin(req) {
  const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').toString().split(',')[0].trim();
  const host = req.get('host') || 'localhost:8080';
  return `${proto}://${host}`;
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  // Hardened security headers so CitePulse scores A+ on its own live scanner
  app.use((req, res, next) => {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self' https:; script-src 'self' 'unsafe-inline' https://apis.google.com https://*.firebaseapp.com https://*.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com wss://*.firebaseio.com; frame-src 'self' https://*.firebaseapp.com https://accounts.google.com; frame-ancestors 'self';"
    );
    next();
  });

  app.use(compression());

  // Mount raw-body HMAC webhook endpoints BEFORE express.json()
  app.use('/api/webhooks', createWebhookRouter());

  app.use(express.json({ limit: '256kb' }));

  // Health Check
  app.get('/api/health', (_req, res) => {
    const billing = getBillingModeInfo();
    return res.status(200).json({
      status: 'ok',
      service: 'citepulse',
      version: '1.0.0',
      region: 'us-west2',
      billingMode: billing.activeGateway,
      timestamp: new Date().toISOString()
    });
  });

  // Self-dogfooded GEO, SEO & RFC 9116 endpoints
  app.get('/robots.txt', (req, res) => {
    res.type('text/plain; charset=utf-8').send(generateSelfRobotsTxt(getPublicOrigin(req)));
  });

  app.get('/llms.txt', (req, res) => {
    res.type('text/plain; charset=utf-8').send(generateSelfLlmsTxt(getPublicOrigin(req)));
  });

  app.get('/llms-full.txt', (req, res) => {
    res.type('text/plain; charset=utf-8').send(generateSelfLlmsFullTxt(getPublicOrigin(req)));
  });

  app.get('/.well-known/security.txt', (req, res) => {
    res.type('text/plain; charset=utf-8').send(generateSelfSecurityTxt(getPublicOrigin(req)));
  });

  app.get('/sitemap.xml', async (req, res) => {
    let shareIds = [...recentMemoryReports.keys()];
    try {
      const snap = await adminDb.collection('audits').orderBy('createdAt', 'desc').limit(15).get();
      snap.forEach((doc) => {
        if (!shareIds.includes(doc.id)) shareIds.push(doc.id);
      });
    } catch {
      // fallback to in-memory ids
    }
    res.type('application/xml; charset=utf-8').send(generateSitemapXml(getPublicOrigin(req), shareIds));
  });

  // Live Domain Scan & Competitor Battlecard APIs
  const scanLimiter = createIpRateLimiter();

  app.post('/api/scan', scanLimiter, async (req, res) => {
    try {
      const user = await verifyBearerToken(req);
      const report = await runLiveDomainScan(req.body || {});
      const persisted = {
        ...report,
        ownerId: user?.uid || null,
        isPublic: true,
        createdAt: report.scannedAt
      };
      recentMemoryReports.set(report.shareId, persisted);
      if (recentMemoryReports.size > 100) {
        recentMemoryReports.delete(recentMemoryReports.keys().next().value);
      }
      await adminDb.collection('audits').doc(report.shareId).set(persisted).catch((err) => {
        console.warn('Firestore audit save warning:', err.message);
      });
      trackDailyStat('scans', 1);
      return res.status(200).json(persisted);
    } catch (err) {
      if (err instanceof TargetValidationError || err?.status) {
        return res.status(err.status || 400).json({
          error: err.code || 'SCAN_ERROR',
          message: err.message
        });
      }
      return res.status(502).json({
        error: 'UPSTREAM_SCAN_FAILED',
        message: err?.message || 'Unable to complete live network scan for target domain.'
      });
    }
  });

  app.post('/api/compare', scanLimiter, async (req, res) => {
    try {
      const { urlA, urlB, ...opts } = req.body || {};
      const user = await verifyBearerToken(req);
      const comparison = await compareTwoDomains(urlA, urlB, opts);
      for (const rep of [comparison.reportA, comparison.reportB]) {
        const doc = { ...rep, ownerId: user?.uid || null, isPublic: true, createdAt: rep.scannedAt };
        recentMemoryReports.set(rep.shareId, doc);
        adminDb.collection('audits').doc(rep.shareId).set(doc).catch(() => {});
      }
      trackDailyStat('scans', 2);
      return res.status(200).json(comparison);
    } catch (err) {
      if (err instanceof TargetValidationError || err?.status) {
        return res.status(err.status || 400).json({
          error: err.code || 'COMPARE_ERROR',
          message: err.message
        });
      }
      return res.status(502).json({
        error: 'COMPARE_FAILED',
        message: err?.message || 'Unable to compare target domains.'
      });
    }
  });

  // Public Reports & Viral PLG Assets
  function hasLegacyIncompleteHttpCheck(report) {
    if (!report || !report.pillars) return false;
    return Object.values(report.pillars).some((p) =>
      (p.checks || []).some((c) => /HTTP (0|Unreachable)\b/.test(String(c.value || '')))
    );
  }

  async function loadReportByShareId(shareId) {
    if (!shareId || typeof shareId !== 'string') return null;
    let existing = recentMemoryReports.get(shareId) || null;
    if (!existing) {
      try {
        const snap = await adminDb.collection('audits').doc(shareId).get();
        if (snap.exists) {
          existing = snap.data();
          recentMemoryReports.set(shareId, existing);
        }
      } catch {
        // ignore
      }
    }
    if (existing && hasLegacyIncompleteHttpCheck(existing) && existing.domain) {
      try {
        const fresh = await runLiveDomainScan({ url: existing.domain });
        const upgraded = {
          ...fresh,
          shareId,
          sharePath: `/r/${shareId}`,
          ownerId: existing.ownerId || null,
          isPublic: existing.isPublic !== false,
          createdAt: existing.createdAt || fresh.scannedAt,
          rescannedAt: fresh.scannedAt
        };
        recentMemoryReports.set(shareId, upgraded);
        await adminDb.collection('audits').doc(shareId).set(upgraded).catch(() => {});
        return upgraded;
      } catch {
        // If target homepage itself is currently unreachable, return existing so ScorecardView alerts accurately
      }
    }
    return existing;
  }

  app.get('/api/reports', async (_req, res) => {
    const items = [];
    try {
      const snap = await adminDb.collection('audits').orderBy('createdAt', 'desc').limit(16).get();
      snap.forEach((doc) => {
        const d = doc.data();
        if (d.isPublic !== false) {
          items.push({
            shareId: d.shareId,
            domain: d.domain,
            overallScore: d.overallScore,
            grade: d.grade,
            scannedAt: d.scannedAt || d.createdAt,
            annualRecoverableArrUsd: d.revenueImpact?.annualRecoverableArrUsd || 0
          });
        }
      });
    } catch {
      for (const d of recentMemoryReports.values()) {
        items.push({
          shareId: d.shareId,
          domain: d.domain,
          overallScore: d.overallScore,
          grade: d.grade,
          scannedAt: d.scannedAt,
          annualRecoverableArrUsd: d.revenueImpact?.annualRecoverableArrUsd || 0
        });
      }
    }
    return res.json({ reports: items.slice(0, 16) });
  });

  app.get('/api/reports/:shareId', async (req, res) => {
    const report = await loadReportByShareId(req.params.shareId);
    if (!report) {
      return res.status(404).json({ error: 'REPORT_NOT_FOUND', message: 'Scorecard not found.' });
    }
    let agencyPitch = null;
    const pitchId = req.query.pitch ? String(req.query.pitch) : '';
    trackReportOpen({
      shareId: report.shareId || req.params.shareId,
      domain: report.domain || '',
      overallScore: report.overallScore,
      grade: report.grade || '',
      pitchId,
      req
    });
    if (pitchId) {
      try {
        const pitchSnap = await adminDb.collection('pitch_links').doc(pitchId).get();
        if (pitchSnap.exists) {
          const p = pitchSnap.data();
          agencyPitch = {
            agencyName: p.agencyName,
            ctaLabel: p.ctaLabel,
            ctaUrl: p.ctaUrl,
            customNote: p.customNote || ''
          };
        }
      } catch {
        // ignore pitch lookup failure
      }
    }
    return res.json({ ...report, agencyPitch });
  });

  app.post('/api/roi/calculate', (req, res) => {
    const result = calculateRevenueImpact(req.body || {});
    return res.json(result);
  });

  app.get('/api/badge/:shareIdSvg', async (req, res) => {
    const shareId = req.params.shareIdSvg.replace(/\.svg$/i, '');
    const report = shareId === 'demo' ? null : await loadReportByShareId(shareId);
    const svg = renderBadgeSvg(
      report
        ? { domain: report.domain, score: report.overallScore, grade: report.grade }
        : { domain: 'CitePulse Verified', score: 96, grade: 'A+' }
    );
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.type('image/svg+xml; charset=utf-8').send(svg);
  });

  app.get('/api/og/:shareIdSvg', async (req, res) => {
    const shareId = req.params.shareIdSvg.replace(/\.svg$/i, '');
    const report = shareId === 'demo' ? null : await loadReportByShareId(shareId);
    const svg = renderOgCardSvg(
      report
        ? {
            domain: report.domain,
            score: report.overallScore,
            grade: report.grade,
            geoScore: report.pillars?.geo?.score,
            seoScore: report.pillars?.seo?.score,
            secScore: report.pillars?.security?.score,
            delivScore: report.pillars?.deliverability?.score,
            annualLeakUsd: report.revenueImpact?.annualRecoverableArrUsd || 0
          }
        : {}
    );
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.type('image/svg+xml; charset=utf-8').send(svg);
  });

  // Programmatic Solutions & Launch Kit APIs
  app.get('/api/solutions', (_req, res) => {
    return res.json({ solutions: SOLUTIONS_CATALOG });
  });

  app.get('/api/solutions/:slug', (req, res) => {
    const sol = getSolutionBySlug(req.params.slug);
    if (!sol) {
      return res.status(404).json({ error: 'SOLUTION_NOT_FOUND' });
    }
    return res.json(sol);
  });

  app.get('/api/launch-kit', (req, res) => {
    return res.json(renderLaunchKitForOrigin(getPublicOrigin(req)));
  });

  // Billing & Leads APIs
  app.use('/api', createBillingApiRouter());

  // Authenticated Workspace APIs (Verified via Firebase Admin ID Token)
  app.get('/api/workspace/summary', requireAuth, async (req, res) => {
    const uid = req.user.uid;
    const [domainsSnap, pitchesSnap, auditsSnap, intentsSnap] = await Promise.all([
      adminDb.collection('monitored_domains').where('ownerId', '==', uid).limit(50).get(),
      adminDb.collection('pitch_links').where('ownerId', '==', uid).limit(50).get(),
      adminDb.collection('audits').where('ownerId', '==', uid).limit(20).get(),
      adminDb.collection('upgrade_intents').where('ownerId', '==', uid).limit(10).get()
    ]);

    return res.json({
      uid,
      email: req.user.email || '',
      monitoredDomains: domainsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      pitchLinks: pitchesSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
      recentAudits: auditsSnap.docs.map((d) => ({
        shareId: d.id,
        domain: d.data().domain,
        overallScore: d.data().overallScore,
        grade: d.data().grade,
        scannedAt: d.data().scannedAt
      })),
      upgradeIntents: intentsSnap.docs.map((d) => ({ id: d.id, ...d.data() }))
    });
  });

  app.post('/api/workspace/domains', requireAuth, async (req, res) => {
    const uid = req.user.uid;
    const { domain, targetCompetitor = '', alertFrequency = 'weekly', notes = '' } = req.body || {};
    if (!domain || typeof domain !== 'string') {
      return res.status(400).json({ error: 'INVALID_DOMAIN', message: 'Domain is required.' });
    }
    const report = await runLiveDomainScan({ url: domain });
    const persistedAudit = { ...report, ownerId: uid, isPublic: true, createdAt: report.scannedAt };
    await adminDb.collection('audits').doc(report.shareId).set(persistedAudit);

    const docRef = adminDb.collection('monitored_domains').doc();
    const record = {
      ownerId: uid,
      domain: report.domain,
      targetCompetitor: String(targetCompetitor || '').trim().toLowerCase().slice(0, 253),
      alertFrequency: alertFrequency === 'daily' ? 'daily' : 'weekly',
      latestScore: report.overallScore,
      latestGrade: report.grade,
      latestShareId: report.shareId,
      notes: String(notes || '').slice(0, 500),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    };
    await docRef.set(record);
    return res.status(201).json({ id: docRef.id, ...record, report });
  });

  app.post('/api/workspace/pitch-links', requireAuth, async (req, res) => {
    const uid = req.user.uid;
    const { shareId, prospectDomain, agencyName, ctaLabel, ctaUrl, customNote = '' } = req.body || {};
    if (!shareId || !prospectDomain || !agencyName || !ctaLabel || !/^https:\/\/.+/.test(String(ctaUrl || ''))) {
      return res.status(400).json({
        error: 'INVALID_PITCH_LINK',
        message: 'Provide shareId, prospectDomain, agencyName, ctaLabel, and a valid https:// ctaUrl.'
      });
    }
    const docRef = adminDb.collection('pitch_links').doc();
    const payload = {
      ownerId: uid,
      shareId: String(shareId).slice(0, 64),
      prospectDomain: String(prospectDomain).slice(0, 253),
      agencyName: String(agencyName).slice(0, 100),
      ctaLabel: String(ctaLabel).slice(0, 80),
      ctaUrl: String(ctaUrl).slice(0, 300),
      customNote: String(customNote || '').slice(0, 500),
      createdAt: FieldValue.serverTimestamp()
    };
    await docRef.set(payload);
    return res.status(201).json({
      id: docRef.id,
      pitchUrl: `/r/${encodeURIComponent(payload.shareId)}?pitch=${encodeURIComponent(docRef.id)}`,
      ...payload
    });
  });

  // Private Owner Command Center APIs (Restricted to verified owner Firebase ID token)
  app.get('/api/owner/summary', requireOwner, async (req, res) => {
    try {
      const summary = await buildOwnerSummary(req.user);
      return res.status(200).json(summary);
    } catch (err) {
      return res.status(500).json({
        error: 'OWNER_SUMMARY_FAILED',
        message: err?.message || 'Unable to load owner telemetry summary.'
      });
    }
  });

  app.post('/api/owner/confirm-paypal', requireOwner, async (req, res) => {
    try {
      const { order, transaction, amount, currency = 'USD', confirmed = '' } = req.body || {};
      const expiresAt = await recordPayment(adminDb, adminAuth, {
        order: String(order || '').trim(),
        transaction: String(transaction || '').trim().toUpperCase(),
        amount: Number(amount),
        currency: String(currency || 'USD').trim().toUpperCase(),
        confirmed: String(confirmed || '').trim()
      });
      return res.status(200).json({ activated: true, order, expiresAt });
    } catch (err) {
      return res.status(400).json({
        error: 'PAYPAL_CONFIRMATION_FAILED',
        message: err?.message || 'Could not confirm PayPal receipt.'
      });
    }
  });

  // Static compiled assets from Vite dist/
  if (fs.existsSync(distDir)) {
    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '7d', immutable: true }));
    app.use(express.static(distDir, { index: false }));
  }

  // SSR Meta-Injected HTML Handler for all SPA Routes
  app.get('*', async (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ error: 'API_ROUTE_NOT_FOUND' });
    }
    const templatePath = fs.existsSync(distIndexPath) ? distIndexPath : devIndexPath;
    if (!fs.existsSync(templatePath)) {
      return res.status(503).send('Frontend build not initialized yet.');
    }
    const templateHtml = fs.readFileSync(templatePath, 'utf8');
    const origin = getPublicOrigin(req);
    const lang = req.query.lang === 'ar' ? 'ar' : 'en';

    if (req.path === '/owner') {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    } else if (!isLikelyAutomatedBot(req) && !/\.[a-z0-9]{2,5}$/i.test(req.path)) {
      trackDailyStat('pageViews', 1);
    }

    let auditReport = null;
    if (req.path.startsWith('/r/')) {
      const shareId = req.path.slice('/r/'.length).split('/')[0];
      auditReport = await loadReportByShareId(shareId);
    }

    const seoMeta = resolveRouteSeoMeta({
      pathname: req.path,
      lang,
      origin,
      auditReport
    });

    const rendered = injectSeoIntoHtmlTemplate(templateHtml, seoMeta, origin);
    return res.status(seoMeta.status).type('text/html; charset=utf-8').send(rendered);
  });

  return app;
}

const isDirectEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isDirectEntry) {
  const PORT = Number(process.env.PORT) || 8080;
  const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
  const app = createApp();
  app.listen(PORT, HOST, () => {
    console.log(`Server listening at http://localhost:${PORT}`);
  });
}
