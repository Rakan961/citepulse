import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import {
  auth,
  getStandaloneSignInUrl,
  signInWithGooglePopup,
  signOutUser
} from '../firebase.js';

function formatRelativeTime(iso, isAr) {
  if (!iso) return isAr ? 'لم يُفتح بعد' : 'Not opened yet';
  const diffMs = Date.now() - Date.parse(iso);
  if (!Number.isFinite(diffMs) || diffMs < 0) return new Date(iso).toLocaleString();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return isAr ? 'الآن للتو 🔥' : 'Just now 🔥';
  if (mins < 60) return isAr ? `منذ ${mins} دقيقة` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return isAr ? `منذ ${hrs} ساعة` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return isAr ? `منذ ${days} يوم` : `${days}d ago`;
}

export default function OwnerDashboard({ lang }) {
  const isAr = lang === 'ar';
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isEmbeddedIframe, setIsEmbeddedIframe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [forbidden, setForbidden] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [summary, setSummary] = useState(null);

  const [outreachFilter, setOutreachFilter] = useState('all'); // 'all' | 'opened' | 'gmail'
  const [searchTerm, setSearchTerm] = useState('');

  // Manual PayPal Confirmation Modal
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [paypalTxId, setPaypalTxId] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [confirmMsg, setConfirmMsg] = useState('');

  useEffect(() => {
    try {
      setIsEmbeddedIframe(window.self !== window.top);
    } catch {
      setIsEmbeddedIframe(true);
    }
  }, []);

  const loadSummary = useCallback(async (currentUser) => {
    const activeUser = currentUser ?? auth.currentUser;
    if (!activeUser) return;
    setLoading(true);
    setErrorMsg('');
    setForbidden(false);
    try {
      const token = await activeUser.getIdToken();
      const res = await fetch('/api/owner/summary', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 403) {
        setForbidden(true);
        setSummary(null);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to load owner dashboard.');
      }
      setSummary(data);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) {
        loadSummary(u);
      } else {
        setSummary(null);
        setForbidden(false);
      }
    });
    return () => unsub();
  }, [loadSummary]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGooglePopup();
    } catch (err) {
      setAuthError(err?.code || err?.message || 'Sign-in popup blocked.');
    }
  };

  const handleConfirmPayPal = async (e) => {
    e.preventDefault();
    if (!confirmTarget || !auth.currentUser) return;
    setConfirming(true);
    setConfirmMsg('');
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/owner/confirm-paypal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          order: confirmTarget.intentId,
          transaction: paypalTxId.trim().toUpperCase(),
          amount: Number(confirmTarget.quotedAmountUsd),
          currency: 'USD',
          confirmed: 'RECEIVED_IN_MERCHANT_ACCOUNT'
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Confirmation failed');
      }
      setConfirmMsg(
        isAr
          ? `تم تفعيل الاشتراك بنجاح حتى ${new Date(data.expiresAt).toLocaleDateString()}!`
          : `Subscription activated until ${new Date(data.expiresAt).toLocaleDateString()}!`
      );
      setPaypalTxId('');
      await loadSummary(auth.currentUser);
    } catch (err) {
      setConfirmMsg(err.message);
    } finally {
      setConfirming(false);
    }
  };

  if (!authReady) {
    return (
      <div className="section-block">
        <div className="surface-panel">{isAr ? 'جاري التحقق من جلسة المالك…' : 'Checking owner session…'}</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="section-block">
        <div className="surface-panel" style={{ maxWidth: '640px' }}>
          <div className="hero-kicker">{isAr ? 'منطقة خاصة بالمالك فقط' : 'PRIVATE OWNER COMMAND CENTER'}</div>
          <h1 style={{ marginTop: '0.35rem', fontSize: '1.8rem' }}>
            {isAr ? 'لوحة متابعة الزوار والوكالات وطلبات PayPal' : 'Owner Telemetry, Outreach Opens & PayPal Orders'}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', fontSize: '0.95rem' }}>
            {isAr
              ? 'هذه الصفحة سرية ولا تفتح إلا لحساب المالك الموثّق عبر Google. سجّل الدخول بحساب Google الخاص بك لعرض الوكالات التي فتحت تقاريرها وطلبات الشراء لحظة بلحظة.'
              : 'This private dashboard only unlocks for the verified site owner Google account. Sign in to view live outreach report opens, daily scans, and PayPal upgrade orders.'}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
            <button id="owner-signin-btn" type="button" className="btn btn-primary" onClick={handleGoogleSignIn}>
              {isAr ? 'تسجيل دخول المالك عبر Google' : 'Sign in with Owner Google Account'}
            </button>
            {(isEmbeddedIframe || authError) && (
              <a
                href={getStandaloneSignInUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                {isAr ? 'فتح في نافذة متصفح كاملة ↗' : 'Open in Full Browser Tab ↗'}
              </a>
            )}
          </div>
          {authError && (
            <div className="alert-banner" style={{ marginTop: '1rem' }}>
              {authError}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="section-block">
        <div className="surface-panel" style={{ maxWidth: '640px' }} role="alert">
          <h2 style={{ marginTop: 0, color: 'hsl(347, 77%, 45%)' }}>
            {isAr ? 'غير مصرح بالدخول لهذا الحساب' : 'Access Restricted — Owner Only'}
          </h2>
          <p style={{ color: 'var(--ink-secondary)' }}>
            {isAr
              ? `الحساب الحالي (${user.email}) ليس ضمن حسابات مالك المنصة المصرّح لها. يرجى الخروج وتسجيل الدخول بحساب المالك الأساسي.`
              : `Signed-in account (${user.email}) is not authorized to view owner telemetry.`}
          </p>
          <button type="button" className="btn btn-outline" onClick={signOutUser}>
            {isAr ? 'تسجيل الخروج وتبديل الحساب' : 'Sign Out & Switch Account'}
          </button>
        </div>
      </div>
    );
  }

  const kpis = summary?.kpis || {};
  const outreachList = (summary?.outreachReports || []).filter((item) => {
    if (outreachFilter === 'opened' && item.humanViews === 0 && item.views === 0) return false;
    if (outreachFilter === 'gmail' && item.channel !== 'gmail_draft') return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        item.domain.toLowerCase().includes(q) ||
        item.agencyName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const orders = summary?.ordersAndLeads || [];
  const daily = summary?.dailyStats || [];
  const maxDailyMetric = Math.max(
    1,
    ...daily.map((d) => Math.max(Number(d.pageViews || 0), Number(d.scans || 0), Number(d.reportOpens || 0)))
  );

  return (
    <div className="section-block">
      <div
        className="surface-panel"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}
      >
        <div>
          <div className="hero-kicker" style={{ marginBottom: '0.2rem' }}>
            {isAr ? 'لوحة المالك السرية · تحديث مباشر' : 'OWNER COMMAND DASHBOARD · LIVE TELEMETRY'}
          </div>
          <h1 style={{ margin: 0, fontSize: '1.75rem' }}>
            {isAr ? 'غرفة متابعة العملاء والوكالات والمبيعات' : 'Live Outreach Opens, Visits & PayPal Orders'}
          </h1>
          <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
            {user.email} ·{' '}
            {summary?.generatedAt
              ? isAr
                ? `آخر تحديث: ${new Date(summary.generatedAt).toLocaleTimeString()}`
                : `Updated: ${new Date(summary.generatedAt).toLocaleTimeString()}`
              : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary btn-sm" disabled={loading} onClick={() => loadSummary(user)}>
            {loading ? (isAr ? 'جاري التحديث…' : 'Refreshing…') : isAr ? '↻ تحديث الأرقام الآن' : '↻ Refresh Now'}
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={signOutUser}>
            {isAr ? 'تسجيل الخروج' : 'Sign Out'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="alert-banner" role="alert" style={{ marginBottom: '1.25rem' }}>
          {errorMsg}
        </div>
      )}

      {/* Top KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}
      >
        <div className="surface-panel">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {isAr ? 'وكالات فتحت تقاريرها' : 'Outreach Agencies Opened'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--accent-teal)' }}>
            {kpis.outreachOpenedCount ?? 0} / {kpis.outreachTotalCount ?? 68}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
            {isAr
              ? `منها ${kpis.outreachGmailDraftsCount ?? 48} مسودة جاهزة في Gmail`
              : `${kpis.outreachGmailDraftsCount ?? 48} saved in Gmail Drafts`}
          </div>
        </div>

        <div className="surface-panel">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {isAr ? 'زيارات وفحوصات اليوم' : 'Today Visits & Live Scans'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
            {kpis.todayPageViews ?? 0}{' '}
            <span style={{ fontSize: '1rem', color: 'var(--ink-muted)' }}>
              / {kpis.todayScans ?? 0} {isAr ? 'فحص' : 'scans'}
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
            {isAr
              ? `آخر 14 يوماً: ${kpis.total14dPageViews ?? 0} زيارة · ${kpis.total14dScans ?? 0} فحص`
              : `14d total: ${kpis.total14dPageViews ?? 0} views · ${kpis.total14dScans ?? 0} scans`}
          </div>
        </div>

        <div className="surface-panel">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {isAr ? 'مرات فتح التقارير اليوم' : 'Report Link Opens Today'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
            {kpis.todayReportOpens ?? 0}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
            {isAr
              ? `إجمالي فتح التقارير (14 يوماً): ${kpis.total14dReportOpens ?? 0}`
              : `14d report opens: ${kpis.total14dReportOpens ?? 0}`}
          </div>
        </div>

        <div className="surface-panel">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
            {isAr ? 'طلبات الباقات والدفع (PayPal)' : 'Upgrade Orders & Paid'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
            {kpis.checkoutIntentsCount ?? 0}{' '}
            <span style={{ fontSize: '1rem', color: 'var(--accent-teal)' }}>
              ({kpis.paidSubscriptionsCount ?? 0} {isAr ? 'مؤكّد' : 'paid'})
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
            {isAr
              ? `إجمالي المؤكّد: $${Number(kpis.paidRevenueUsd || 0).toLocaleString('en-US')} USD`
              : `Confirmed revenue: $${Number(kpis.paidRevenueUsd || 0).toLocaleString('en-US')} USD`}
          </div>
        </div>
      </div>

      {/* Section 1: Upgrade Intents & PayPal Orders */}
      <section className="surface-panel" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, marginBottom: '0.35rem', fontSize: '1.3rem' }}>
          {isAr ? '1. طلبات شراء الباقات وإيميلات العملاء (PayPal)' : '1. Customer Upgrade Orders & Leads'}
        </h2>
        <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
          {isAr
            ? 'يظهر هنا كل عميل أدخل إيميله وضغط زر الدفع عبر PayPal. بعد وصول المبلغ لحسابك في PayPal وتوثيق العميل لحسابه في الموقع، اضغط "تأكيد استلام الدفعة" وأدخل رقم معاملة PayPal (17 خانة) لتفعيل اشتراكه فوراً.'
            : 'Every customer who initiates PayPal checkout appears below. Once funds arrive in your PayPal account and the user signs in with that email, click Confirm Receipt with the 17-char PayPal Transaction ID.'}
        </p>

        {orders.length === 0 ? (
          <div
            style={{
              padding: '1.1rem',
              borderRadius: '8px',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border-hairline)',
              color: 'var(--ink-secondary)',
              fontSize: '0.9rem'
            }}
          >
            {isAr
              ? 'لا توجد طلبات دفع مسجّلة حتى اللحظة. ابدأ بإرسال 10 مسودات يومياً من مسودات Gmail، وفور ضغط أي وكالة على زر الباقات سيظهر إيميلها ورقم طلبها هنا مباشرة.'
              : 'No upgrade orders recorded yet. As prospects click Choose Plan (PayPal), their email and order ID appear here immediately.'}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="audit-table">
              <thead>
                <tr>
                  <th>{isAr ? 'رقم الطلب' : 'Order ID'}</th>
                  <th>{isAr ? 'إيميل العميل والنطاق' : 'Customer Email & Domain'}</th>
                  <th>{isAr ? 'الباقة والمبلغ' : 'Plan & Amount'}</th>
                  <th>{isAr ? 'حساب الموقع' : 'Auth Account'}</th>
                  <th>{isAr ? 'الحالة والتاريخ' : 'Status & Date'}</th>
                  <th>{isAr ? 'إجراء المالك' : 'Action'}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.intentId}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>{ord.intentId}</td>
                    <td>
                      <strong>{ord.email}</strong>
                      {ord.companyDomain && (
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                          {ord.companyDomain}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>{ord.planName}</strong>
                      {ord.quotedAmountUsd > 0 && (
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
                          ${ord.quotedAmountUsd} USD ({ord.billingCycle})
                        </div>
                      )}
                    </td>
                    <td>
                      {ord.accountRegistered && ord.emailVerified ? (
                        <span className="status-tag status-pass">{isAr ? 'مسجّل وموثّق ✓' : 'Verified ✓'}</span>
                      ) : (
                        <span className="status-tag status-warn">
                          {isAr ? 'بانتظار دخوله الموقع' : 'Not signed in yet'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`status-tag ${
                          ord.status === 'paid'
                            ? 'status-pass'
                            : ord.status === 'paypal_checkout_initiated'
                              ? 'status-warn'
                              : 'status-fail'
                        }`}
                      >
                        {ord.status === 'paid'
                          ? isAr
                            ? 'مدفوع ومفعّل'
                            : 'PAID'
                          : ord.status === 'paypal_checkout_initiated'
                            ? isAr
                              ? 'فتح صفحة PayPal'
                              : 'PAYPAL INITIATED'
                            : ord.status}
                      </span>
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: '0.25rem' }}>
                        {ord.createdAt ? new Date(ord.createdAt).toLocaleString() : ''}
                      </div>
                    </td>
                    <td>
                      {ord.status === 'paypal_checkout_initiated' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            setConfirmTarget(ord);
                            setPaypalTxId('');
                            setConfirmMsg('');
                          }}
                        >
                          {isAr ? 'تأكيد استلام الدفعة' : 'Confirm PayPal'}
                        </button>
                      )}
                      {ord.status === 'paid' && ord.expiresAt && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                          {isAr ? 'سارٍ حتى ' : 'Until '}
                          {new Date(ord.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Section 2: Outreach Agency Report Opens Tracker */}
      <section className="surface-panel" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem'
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
              {isAr
                ? '2. رادار فتح تقارير الوكالات (اعرف من فتح تقريره الآن لتتابعه فوراً)'
                : '2. Agency Outreach Report-Open Radar'}
            </h2>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              {isAr
                ? 'مرتّبة تلقائياً بحيث تظهر الوكالات التي فتحت رابط تقريرها في الأعلى. زر "معاينة كمالك" يفتح التقرير دون احتساب زيارتك الشخصية في العدّاد!'
                : 'Automatically sorted with agencies that opened their scorecard at the top. Owner Preview opens the link without inflating the counter.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="input-field"
              style={{ width: '200px', padding: '0.4rem 0.65rem', fontSize: '0.85rem' }}
              placeholder={isAr ? 'ابحث باسم وكالة أو نطاق…' : 'Search agency or domain…'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {[
              ['all', isAr ? `الكل (${summary?.outreachReports?.length ?? 68})` : 'All'],
              ['gmail', isAr ? 'مسودات Gmail (48)' : 'Gmail Drafts (48)'],
              ['opened', isAr ? `الذين فتحوا فقط (${kpis.outreachOpenedCount ?? 0})` : 'Opened Only']
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`btn btn-sm ${outreachFilter === val ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => setOutreachFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-scroll">
          <table className="audit-table">
            <thead>
              <tr>
                <th>{isAr ? 'الوكالة والنطاق' : 'Agency & Domain'}</th>
                <th>{isAr ? 'الدولة / القناة' : 'Region / Channel'}</th>
                <th>{isAr ? 'فتح بشري حقيقي' : 'Human Opens'}</th>
                <th>{isAr ? 'آخر فتح' : 'Last Opened'}</th>
                <th>{isAr ? 'معاينة (دون زيادة العداد)' : 'Owner Preview'}</th>
              </tr>
            </thead>
            <tbody>
              {outreachList.map((ag) => {
                const opened = ag.humanViews > 0 || ag.views > 0;
                const previewHref = `/r/${ag.shareId}?preview=owner${ag.lang === 'ar' ? '&lang=ar' : ''}`;
                return (
                  <tr key={ag.shareId}>
                    <td>
                      <strong>{ag.agencyName}</strong>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                        {ag.domain} {ag.email ? `· ${ag.email}` : ''}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>
                      <div>{ag.region}</div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                        {ag.channel === 'gmail_draft'
                          ? isAr
                            ? '✉️ مسودة في Gmail'
                            : '✉️ Gmail Draft'
                          : isAr
                            ? '📋 نموذج تواصل'
                            : '📋 Contact Page'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-tag ${ag.humanViews > 0 ? 'status-pass' : opened ? 'status-warn' : ''}`}>
                        {ag.humanViews} {isAr ? 'زيارة' : 'opens'}
                      </span>
                      {ag.botViews > 0 && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)', marginTop: '0.2rem' }}>
                          +{ag.botViews} {isAr ? 'فحص بريد/بوت' : 'bot/scanner'}
                        </div>
                      )}
                    </td>
                    <td style={{ fontSize: '0.83rem' }}>
                      <strong>{formatRelativeTime(ag.lastViewedAt, isAr)}</strong>
                      {ag.lastCountry && (
                        <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
                          {isAr ? `الدولة: ${ag.lastCountry}` : `Country: ${ag.lastCountry}`}
                        </div>
                      )}
                    </td>
                    <td>
                      <a
                        href={previewHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        {isAr ? 'معاينة كمالك ↗' : 'Preview ↗'}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Other Organic Shared Reports Opened + 14-Day Daily Activity */}
      <div className="cards-grid-2">
        <section className="surface-panel">
          <h3 style={{ marginTop: 0 }}>
            {isAr ? '3. نشاط المنصة اليومي (آخر 14 يوماً)' : '3. Daily Platform Activity (Last 14 Days)'}
          </h3>
          {daily.length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
              {isAr ? 'سيبدأ تسجيل الإحصائيات اليومية مع أول زيارة اليوم.' : 'Daily stats will populate starting today.'}
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {daily.map((d) => {
                const pv = Number(d.pageViews || 0);
                const sc = Number(d.scans || 0);
                const ro = Number(d.reportOpens || 0);
                const pct = Math.min(100, Math.round((Math.max(pv, sc, ro) / maxDailyMetric) * 100));
                return (
                  <div key={d.day}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.2rem' }}>
                      <strong style={{ fontFamily: 'var(--font-mono)' }}>{d.day}</strong>
                      <span>
                        {isAr
                          ? `${pv} زيارة · ${sc} فحص · ${ro} فتح تقرير`
                          : `${pv} views · ${sc} scans · ${ro} report opens`}
                      </span>
                    </div>
                    <div className="meter-track">
                      <div
                        className="meter-fill"
                        style={{ width: `${Math.max(4, pct)}%`, backgroundColor: 'var(--accent-teal)' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="surface-panel">
          <h3 style={{ marginTop: 0 }}>
            {isAr ? '4. أحدث الفحوصات والتقارير الأخرى المفتوحة' : '4. Recent Live Scans & Organic Report Opens'}
          </h3>
          {(summary?.recentAudits || []).length === 0 ? (
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.88rem' }}>
              {isAr ? 'لا توجد فحوصات حديثة.' : 'No recent audits yet.'}
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '0.5rem', maxHeight: '340px', overflowY: 'auto' }}>
              {(summary?.recentAudits || []).slice(0, 12).map((aud) => (
                <div
                  key={aud.shareId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.55rem 0.75rem',
                    borderRadius: '6px',
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-hairline)'
                  }}
                >
                  <div>
                    <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem' }}>{aud.domain}</strong>
                    <div style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {aud.scannedAt ? new Date(aud.scannedAt).toLocaleString() : ''}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                    <span className="status-tag status-pass">
                      {aud.overallScore}/100 ({aud.grade})
                    </span>
                    <a
                      href={`/r/${aud.shareId}?preview=owner`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      ↗
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal for Confirming Manual PayPal Receipt */}
      {confirmTarget && (
        <div className="modal-backdrop" onClick={() => setConfirmTarget(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>
              {isAr ? 'تأكيد استلام دفعة PayPal وتفعيل الباقة' : 'Verify PayPal Receipt & Activate Subscription'}
            </h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              {isAr
                ? `تأكد أولاً من وصول مبلغ $${confirmTarget.quotedAmountUsd} USD فعلياً إلى حسابك في PayPal للطلب ${confirmTarget.intentId} (${confirmTarget.email})، ثم أدخل رقم معاملة PayPal المكون من 17 حرفاً/رقماً:`
                : `Verify in your PayPal merchant dashboard that $${confirmTarget.quotedAmountUsd} USD arrived for ${confirmTarget.intentId} (${confirmTarget.email}), then enter the 17-character PayPal Transaction ID:`}
            </p>
            <form onSubmit={handleConfirmPayPal}>
              <input
                type="text"
                required
                pattern="[A-Za-z0-9]{17}"
                className="input-field domain-input"
                placeholder="1AB23456CD789012E"
                value={paypalTxId}
                onChange={(e) => setPaypalTxId(e.target.value)}
                style={{ marginBottom: '0.85rem' }}
              />
              {confirmMsg && (
                <div className="alert-banner" style={{ marginBottom: '0.85rem' }}>
                  {confirmMsg}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setConfirmTarget(null)}>
                  {isAr ? 'إغلاق' : 'Close'}
                </button>
                <button type="submit" className="btn btn-primary" disabled={confirming}>
                  {confirming
                    ? isAr
                      ? 'جاري التفعيل…'
                      : 'Activating…'
                    : isAr
                      ? 'تأكيد وتفعيل الاشتراك'
                      : 'Confirm & Activate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
