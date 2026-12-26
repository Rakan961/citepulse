import React, { useEffect, useMemo, useState } from 'react';

function scoreBarColor(score) {
  if (score >= 80) return 'hsl(161, 84%, 28%)';
  if (score >= 60) return 'hsl(32, 92%, 38%)';
  return 'hsl(347, 77%, 45%)';
}

export default function ScorecardView({ report, t, lang, onSaveWatchlist, savingWatchlist }) {
  const [activeFixTab, setActiveFixTab] = useState('llmsTxt');
  const [headerServerTarget, setHeaderServerTarget] = useState('nginx');
  const [copiedState, setCopiedState] = useState('');
  const [checkFilter, setCheckFilter] = useState('all');
  const [showBadgeModal, setShowBadgeModal] = useState(false);

  const [visitors, setVisitors] = useState(report?.revenueImpact?.monthlyVisitors || 25000);
  const [dealValue, setDealValue] = useState(report?.revenueImpact?.avgDealValue || 2400);
  const [cvr, setCvr] = useState(report?.revenueImpact?.conversionRatePct || 1.4);

  useEffect(() => {
    if (report?.revenueImpact) {
      setVisitors(report.revenueImpact.monthlyVisitors || 25000);
      setDealValue(report.revenueImpact.avgDealValue || 2400);
      setCvr(report.revenueImpact.conversionRatePct || 1.4);
    }
  }, [report?.shareId]);

  const liveRoi = useMemo(() => {
    const geoScore = report?.pillars?.geo?.score ?? 70;
    const delivScore = report?.pillars?.deliverability?.score ?? 70;
    const geoDeficit = Math.max(0, (95 - Math.min(95, geoScore)) / 100);
    const delivDeficit = Math.max(0, (95 - Math.min(95, delivScore)) / 100);

    const inboundMonthly = Math.round(visitors * (cvr / 100) * dealValue * 0.24 * geoDeficit * 0.42);
    const outboundMonthly = Math.round(visitors * 0.5 * 0.0018 * dealValue * delivDeficit * 0.48);
    const monthlyLost = Math.max(0, inboundMonthly + outboundMonthly);
    const annualRecoverable = monthlyLost * 12;
    const roiMultiple = Number((monthlyLost / 199).toFixed(1));
    return {
      monthlyLost,
      annualRecoverable,
      inboundAnnual: inboundMonthly * 12,
      outboundAnnual: outboundMonthly * 12,
      roiMultiple
    };
  }, [report, visitors, dealValue, cvr]);

  if (!report) return null;
  if (Object.values(report.pillars || {}).some(p => p.checks.some(c => /HTTP (0|Unreachable)\b/.test(c.value)))) {
    return <p role="alert">{lang === 'ar' ? 'فحص سابق غير مكتمل. أعد الفحص قبل استخدام الدرجة.' : 'Incomplete historical report. Scan again before using this score.'}</p>;
  }

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareFullUrl = `${origin}/r/${report.shareId}${lang === 'ar' ? '?lang=ar' : ''}`;
  const badgeFullUrl = `${origin}/api/badge/${report.shareId}.svg`;

  const getFixPackContent = () => {
    const fp = report.fixPack || {};
    if (activeFixTab === 'llmsTxt') {
      return {
        filename: 'llms.txt',
        text: `${fp.llmsTxt || ''}\n\n# --- Companion /llms-full.txt ---\n\n${fp.llmsFullTxt || ''}`
      };
    }
    if (activeFixTab === 'robotsTxt') {
      return { filename: 'robots.txt', text: fp.robotsTxt || '' };
    }
    if (activeFixTab === 'jsonLd') {
      return {
        filename: 'schema-graph.jsonld.html',
        text: `<script type="application/ld+json">\n${fp.jsonLd || '{}'}\n</script>`
      };
    }
    if (activeFixTab === 'securityHeaders') {
      const sec = fp.securityHeaders || {};
      const mapName = { nginx: 'nginx-security.conf', vercelJson: 'vercel.json', express: 'securityHeaders.js' };
      return {
        filename: mapName[headerServerTarget] || 'security-headers.conf',
        text: sec[headerServerTarget] || sec.nginx || ''
      };
    }
    const dnsLines = (fp.dnsRecords || [])
      .map((r) => `; ${r.purpose}\n${r.host}\t3600\tIN\t${r.type}\t"${r.value}"`)
      .join('\n\n');
    return { filename: `${report.domain}-dns-fixes.txt`, text: dnsLines };
  };

  const currentFix = getFixPackContent();

  const copyToClipboard = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(key);
      setTimeout(() => setCopiedState(''), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const downloadTextFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allChecksWithPillar = Object.entries(report.pillars || {}).flatMap(([pKey, pObj]) =>
    (pObj.checks || []).map((c) => ({
      ...c,
      pillarKey: pKey,
      pillarLabel: lang === 'ar' ? pObj.labelAr || pObj.label : pObj.label
    }))
  );

  const filteredChecks = allChecksWithPillar.filter((c) => {
    if (checkFilter === 'all') return true;
    return c.status === checkFilter;
  });

  return (
    <div className="section-block">
      {report.agencyPitch && (
        <div className="agency-pitch-banner">
          <div>
            <div style={{ fontSize: '0.78rem', color: '#5eead4', fontWeight: 700, textTransform: 'uppercase' }}>
              Prepared Exclusively by {report.agencyPitch.agencyName}
            </div>
            <div style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: '0.2rem' }}>
              {report.agencyPitch.customNote ||
                `We audited ${report.domain} across 52 live AI-Search, SEO & Email Deliverability signals.`}
            </div>
          </div>
          <a
            href={report.agencyPitch.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            {report.agencyPitch.ctaLabel} →
          </a>
        </div>
      )}

      {/* Executive Scorecard Header */}
      <section className="surface-panel" aria-labelledby="scorecard-domain-heading">
        <div className="scorecard-top">
          <div className="score-dial">
            <div id="scorecard-overall-score" className="score-number">
              {report.overallScore}
            </div>
            <div id="scorecard-grade" className="score-grade">
              GRADE {report.grade}
            </div>
          </div>

          <div>
            <h2 id="scorecard-domain-heading" style={{ margin: '0 0 0.25rem', fontSize: '1.55rem' }}>
              {report.domain}
            </h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--ink-muted)' }}>
              {report.normalizedUrl} · {report.totalChecks - (report.unknownChecks || 0)} signals assessed in {report.durationMs}ms
            </div>
            {!!report.unknownChecks && <p role="status">{lang === 'ar' ? 'درجة جزئية. عدد الفحوص المستبعدة لغياب الرد' : 'Partial score. No response, checks excluded'} ({report.unknownChecks})</p>}
            <div className="stat-badges">
              <span className="status-tag status-pass">
                ✓ {report.passedChecks} {t.checksPassed}
              </span>
              <span className="status-tag status-warn">
                ! {report.warningChecks} {t.checksWarn}
              </span>
              <span className="status-tag status-fail">
                ✕ {report.failedChecks} {t.checksFail}
              </span>
            </div>
          </div>

          <div className="no-print" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              id="share-report-btn"
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => copyToClipboard(shareFullUrl, 'share')}
            >
              {copiedState === 'share' ? t.copied : t.shareReport}
            </button>
            <button
              id="embed-badge-btn"
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowBadgeModal(true)}
            >
              {t.embedBadge}
            </button>
            <button
              id="print-report-btn"
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => window.print()}
            >
              {t.printReport}
            </button>
            {onSaveWatchlist && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={savingWatchlist}
                onClick={() => onSaveWatchlist(report)}
              >
                {savingWatchlist ? '…' : t.saveToWorkspace}
              </button>
            )}
          </div>
        </div>

        {/* 4 Pillar Cards */}
        <div className="pillar-grid">
          {Object.entries(report.pillars || {}).map(([key, pillar]) => (
            <div key={key} className="pillar-box">
              <div className="pillar-header">
                <span style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                  {lang === 'ar' ? pillar.labelAr || pillar.label : pillar.label}
                </span>
                <span className="pillar-score">{pillar.score}</span>
              </div>
              <div className="meter-track">
                <div
                  className="meter-fill"
                  style={{ width: `${pillar.score}%`, backgroundColor: scoreBarColor(pillar.score) }}
                />
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: '0.45rem' }}>
                {pillar.checks.filter((c) => c.status === 'pass').length}/{pillar.checks.filter(c => c.status !== 'unknown').length} {t.checksPassed}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Priorities */}
      {report.topPriorities && report.topPriorities.length > 0 && (
        <section className="surface-panel" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>{t.topPrioritiesTitle}</h3>
          <div className="cards-grid-2">
            {report.topPriorities.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-hairline)',
                  background: 'var(--bg-canvas)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.94rem' }}>{item.title}</strong>
                  <span className={`status-tag ${item.severity === 'high' ? 'status-fail' : 'status-warn'}`}>
                    {item.severity.toUpperCase()}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--ink-muted)',
                    margin: '0.35rem 0'
                  }}
                >
                  {item.currentValue}
                </div>
                <p style={{ margin: '0.35rem 0 0.65rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                  {item.impact}
                </p>
                <button
                  type="button"
                  className="btn btn-outline btn-sm no-print"
                  onClick={() => {
                    setActiveFixTab(item.fixTab || 'llmsTxt');
                    document.getElementById('fixpack-section')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  View Ready-to-Deploy Fix →
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 1-Click Auto-Generated Fix Pack */}
      <section id="fixpack-section" className="surface-panel" style={{ marginTop: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1rem'
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 0.25rem' }}>{t.fixPackTitle}</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>{t.fixPackSub}</p>
          </div>
          <div className="no-print" style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              id="fixpack-copy-btn"
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => copyToClipboard(currentFix.text, 'fix')}
            >
              {copiedState === 'fix' ? t.copied : t.copyCode}
            </button>
            <button
              id="fixpack-download-btn"
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => downloadTextFile(currentFix.filename, currentFix.text)}
            >
              {t.downloadFile} ({currentFix.filename})
            </button>
          </div>
        </div>

        <div className="tabs-bar no-print">
          <button
            id="fixpack-tab-llms"
            type="button"
            className={`tab-btn ${activeFixTab === 'llmsTxt' ? 'active' : ''}`}
            onClick={() => setActiveFixTab('llmsTxt')}
          >
            {t.tabLlms}
          </button>
          <button
            id="fixpack-tab-robots"
            type="button"
            className={`tab-btn ${activeFixTab === 'robotsTxt' ? 'active' : ''}`}
            onClick={() => setActiveFixTab('robotsTxt')}
          >
            {t.tabRobots}
          </button>
          <button
            id="fixpack-tab-jsonld"
            type="button"
            className={`tab-btn ${activeFixTab === 'jsonLd' ? 'active' : ''}`}
            onClick={() => setActiveFixTab('jsonLd')}
          >
            {t.tabJsonLd}
          </button>
          <button
            id="fixpack-tab-security"
            type="button"
            className={`tab-btn ${activeFixTab === 'securityHeaders' ? 'active' : ''}`}
            onClick={() => setActiveFixTab('securityHeaders')}
          >
            {t.tabSecurity}
          </button>
          <button
            id="fixpack-tab-dns"
            type="button"
            className={`tab-btn ${activeFixTab === 'dnsRecords' ? 'active' : ''}`}
            onClick={() => setActiveFixTab('dnsRecords')}
          >
            {t.tabDns}
          </button>
        </div>

        {activeFixTab === 'securityHeaders' && (
          <div className="no-print" style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' }}>
            {['nginx', 'vercelJson', 'express'].map((srv) => (
              <button
                key={srv}
                type="button"
                className={`btn btn-sm ${headerServerTarget === srv ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => setHeaderServerTarget(srv)}
              >
                {srv === 'nginx' ? 'Nginx' : srv === 'vercelJson' ? 'Vercel (vercel.json)' : 'Node / Express'}
              </button>
            ))}
          </div>
        )}

        <pre className="code-panel">
          <code>{currentFix.text}</code>
        </pre>
      </section>

      {/* Interactive Dollar Revenue-Leak & ROI Calculator */}
      <section className="surface-panel" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ margin: '0 0 0.3rem' }}>{lang === 'ar' ? 'محاكاة مالية افتراضية' : 'Hypothetical revenue scenario'}</h3>
        <p style={{ margin: '0 0 1.4rem', fontSize: '0.92rem', color: 'var(--ink-secondary)' }}>{lang === 'ar' ? 'قيم البداية أمثلة، ولا نقرأ حساباتك. النتائج ليست خسائر مقاسة أو وعداً باسترداد إيرادات.' : 'Starting values are examples. We do not read your accounts. Results are neither measured losses nor promised returns.'}</p>

        <div className="roi-grid">
          <div>
            <div className="slider-group">
              <div className="slider-label-row">
                <label htmlFor="roi-visitors-slider">{t.monthlyVisitors}</label>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{Number(visitors).toLocaleString('en-US')}</span>
              </div>
              <input
                id="roi-visitors-slider"
                type="range"
                className="range-slider"
                min="1000"
                max="250000"
                step="1000"
                value={visitors}
                onChange={(e) => setVisitors(Number(e.target.value))}
              />
            </div>

            <div className="slider-group">
              <div className="slider-label-row">
                <label htmlFor="roi-deal-slider">{t.avgDealSize}</label>
                <span style={{ fontFamily: 'var(--font-mono)' }}>${Number(dealValue).toLocaleString('en-US')}</span>
              </div>
              <input
                id="roi-deal-slider"
                type="range"
                className="range-slider"
                min="100"
                max="25000"
                step="100"
                value={dealValue}
                onChange={(e) => setDealValue(Number(e.target.value))}
              />
            </div>

            <div className="slider-group">
              <div className="slider-label-row">
                <label htmlFor="roi-cvr-slider">{t.conversionRate}</label>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{cvr}%</span>
              </div>
              <input
                id="roi-cvr-slider"
                type="range"
                className="range-slider"
                min="0.2"
                max="8"
                step="0.1"
                value={cvr}
                onChange={(e) => setCvr(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="roi-readout">
            <div style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.8 }}>
              {lang === 'ar' ? 'سيناريو سنوي افتراضي' : 'Illustrative annual scenario'}
            </div>
            <div id="roi-annual-recoverable-output" className="roi-big-figure">
              ${liveRoi.annualRecoverable.toLocaleString('en-US')}/yr
            </div>
            <div style={{ fontSize: '0.92rem', marginBottom: '1rem' }}>
              {lang === 'ar' ? 'مثال شهري' : 'Monthly example'}: <strong>${liveRoi.monthlyLost.toLocaleString('en-US')}/mo</strong>
            </div>
            <div className="roi-split-row">
              <div>
                <div style={{ opacity: 0.75 }}>{t.inboundAiSplit}</div>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem' }}>
                  ${liveRoi.inboundAnnual.toLocaleString('en-US')}
                </strong>
              </div>
              <div>
                <div style={{ opacity: 0.75 }}>{t.outboundEmailSplit}</div>
                <strong style={{ fontFamily: 'var(--font-mono)', fontSize: '1.05rem' }}>
                  ${liveRoi.outboundAnnual.toLocaleString('en-US')}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 12-Bot AI Crawler Matrix */}
      <section className="surface-panel" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>{t.aiMatrixTitle}</h3>
        <div className="cards-grid-3">
          {(report.aiCrawlerMatrix || []).map((bot) => (
            <div
              key={bot.bot}
              style={{
                padding: '0.75rem 0.95rem',
                borderRadius: '8px',
                border: '1px solid var(--border-hairline)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: 'var(--bg-canvas)'
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.86rem' }}>{bot.bot}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>
                  {bot.vendor} · {bot.rule}
                </div>
              </div>
              <span className={`status-tag ${bot.allowed ? 'status-pass' : 'status-fail'}`}>
                {bot.allowed ? 'ALLOWED' : 'BLOCKED'}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Complete 52-Signal Table */}
      <section className="surface-panel" style={{ marginTop: '1.5rem' }}>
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
          <h3 style={{ margin: 0 }}>{t.allChecksTitle}</h3>
          <div className="no-print" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {[
              ['all', t.filterAll],
              ['fail', t.filterFail],
              ['warn', t.filterWarn],
              ['pass', t.filterPass]
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={`btn btn-sm ${checkFilter === val ? 'btn-dark' : 'btn-outline'}`}
                onClick={() => setCheckFilter(val)}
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
                <th>Status</th>
                <th>Pillar</th>
                <th>Diagnostic Signal</th>
                <th>Live Telemetry</th>
                <th>Actionable Remediation</th>
              </tr>
            </thead>
            <tbody>
              {filteredChecks.map((chk) => (
                <tr key={chk.id}>
                  <td>
                    <span
                      className={`status-tag ${
                        chk.status === 'pass' ? 'status-pass' : chk.status !== 'fail' ? 'status-warn' : 'status-fail'
                      }`}
                    >
                      {chk.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', fontWeight: 600 }}>{chk.pillarLabel}</td>
                  <td style={{ fontWeight: 600 }}>{chk.title}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{chk.value}</td>
                  <td style={{ color: 'var(--ink-secondary)', fontSize: '0.84rem' }}>{chk.recommendation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* High-Converting Inline Agency & Pro Upgrade Callout on Every Public Scorecard */}
      <section
        className="surface-panel no-print"
        style={{
          marginTop: '1.5rem',
          background: 'var(--ink-primary)',
          color: '#ffffff',
          border: '2px solid var(--accent-teal)'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.25rem'
          }}
        >
          <div style={{ maxWidth: '680px' }}>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5eead4', letterSpacing: '0.06em' }}>
              {lang === 'ar'
                ? 'عرض الباقات للوكالات والشركات · الدفع متاح عبر PAYPAL'
                : 'AGENCY WHITE-LABEL & PRO MONITORING · PAYPAL · MANUAL CONFIRMATION'}
            </div>
            <h3 style={{ margin: '0.35rem 0 0.45rem', fontSize: '1.32rem', color: '#ffffff' }}>
              {lang === 'ar'
                ? 'هل تدير وكالة تسويق أو شركة؟ أرسل تقارير فحص كهذا التقرير باسم وكالتك وزر حجز اجتماعك'
                : 'Run an SEO or Growth Agency? Send Live 52-Point Scorecards Branded With Your Agency CTA'}
            </h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'rgba(255,255,255,0.82)' }}>
              {lang === 'ar'
                ? 'ابدأ بمراقبة 5 نطاقات بـ $49 شهرياً، أو احجز العضوية السنوية التأسيسية للوكالات (50 نطاقاً + روابط عروض عملاء بالعلامة البيضاء غير محدودة) بـ $499 للسنة كاملة بدلاً من $2,388.'
                : 'Start monitoring 5 domains on Pro ($49/mo), or lock in the Founding Agency Annual Pass (50 client domains + unlimited White-Label Prospect Pitch Links) for $499/yr flat instead of $2,388.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <a
              href={lang === 'ar' ? '/pricing?lang=ar' : '/pricing'}
              className="btn btn-primary"
            >
              {lang === 'ar' ? 'عرض باقة الوكالات أو Pro عبر PayPal ←' : 'View Pro ($49) or Agency Pass →'}
            </a>
            <a
              href={lang === 'ar' ? '/workspace?lang=ar' : '/workspace'}
              className="btn btn-outline"
              style={{ background: 'transparent', color: '#ffffff', borderColor: 'rgba(255,255,255,0.35)' }}
            >
              {lang === 'ar' ? 'تجربة مساحة الوكالات' : 'Try Agency Workspace'}
            </a>
          </div>
        </div>
      </section>

      {/* SVG Trust Badge Modal */}
      {showBadgeModal && (
        <div className="modal-backdrop" onClick={() => setShowBadgeModal(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>{t.embedBadge}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)' }}>
              Embed your verified live CitePulse AI-Search &amp; Trust Shield in your website footer or GitHub README:
            </p>
            <div style={{ margin: '1rem 0' }}>
              <img src={`/api/badge/${report.shareId}.svg`} alt={`CitePulse score badge for ${report.domain}`} />
            </div>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
              HTML Snippet
            </label>
            <pre className="code-panel" style={{ maxHeight: '110px', marginBottom: '0.85rem' }}>
              <code>{`<a href="${shareFullUrl}" target="_blank" rel="noopener"><img src="${badgeFullUrl}" alt="CitePulse Verified ${report.domain}" /></a>`}</code>
            </pre>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, display: 'block', marginBottom: '0.3rem' }}>
              Markdown Snippet
            </label>
            <pre className="code-panel" style={{ maxHeight: '90px', marginBottom: '1.1rem' }}>
              <code>{`[![CitePulse Verified](${badgeFullUrl})](${shareFullUrl})`}</code>
            </pre>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  copyToClipboard(
                    `<a href="${shareFullUrl}" target="_blank" rel="noopener"><img src="${badgeFullUrl}" alt="CitePulse Verified ${report.domain}" /></a>`,
                    'badge'
                  )
                }
              >
                {copiedState === 'badge' ? t.copied : 'Copy HTML'}
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setShowBadgeModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
