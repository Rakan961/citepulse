import React, { useEffect, useState } from 'react';

export function SolutionsDirectoryPage({ solutions, lang, t, onNavigate }) {
  const isAr = lang === 'ar';
  return (
    <div className="section-block">
      <div className="hero-kicker">PROGRAMMATIC DIAGNOSTIC SOLUTIONS</div>
      <h1 className="hero-heading" style={{ fontSize: '2.25rem' }}>
        {t.solutionsHeading}
      </h1>
      <div className="cards-grid-2" style={{ marginTop: '1.5rem' }}>
        {solutions.map((sol) => {
          const copy = isAr ? sol.ar : sol.en;
          return (
            <article key={sol.slug} className="surface-panel">
              <div className="hero-kicker" style={{ marginBottom: '0.3rem' }}>
                {sol.category}
              </div>
              <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem' }}>{copy.heroHeading}</h2>
              <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', margin: '0 0 1rem' }}>{copy.subtitle}</p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onNavigate(`/solutions/${sol.slug}`)}
              >
                {isAr ? 'استعراض الحل والفحص الفوري ←' : 'Explore Diagnostic Playbook →'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function SolutionDetailPage({ slug, solutions, lang, t, onRunPresetScan, onNavigate }) {
  const sol = solutions.find((s) => s.slug === slug);
  const isAr = lang === 'ar';

  if (!sol) {
    return (
      <div className="section-block">
        <div className="surface-panel">
          <h1>404 — Diagnostic Solution Not Found</h1>
          <p>The requested solution playbook does not exist.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('/solutions')}>
            Browse All Solutions
          </button>
        </div>
      </div>
    );
  }

  const copy = isAr ? sol.ar : sol.en;

  return (
    <div className="section-block">
      <article className="surface-panel">
        <div className="hero-kicker">{sol.category}</div>
        <h1 className="hero-heading" style={{ fontSize: '2.15rem' }}>
          {copy.heroHeading}
        </h1>
        <p className="hero-subtitle">{copy.subtitle}</p>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onNavigate('/');
              onRunPresetScan(sol.sampleDomain);
            }}
          >
            {t.scanNow} ({sol.sampleDomain}) →
          </button>
          <button type="button" className="btn btn-outline" onClick={() => onNavigate('/pricing')}>
            {t.navPricing}
          </button>
        </div>

        <div className="cards-grid-2">
          <div style={{ background: 'var(--bg-canvas)', padding: '1.25rem', borderRadius: '10px' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>
              {isAr ? 'نقاط تسرب الإيرادات الشائعة' : 'Why Revenue Leaks Here'}
            </h2>
            <ul className="clean-list" style={{ marginBottom: 0 }}>
              {copy.painPoints.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
          <div style={{ background: 'var(--bg-canvas)', padding: '1.25rem', borderRadius: '10px' }}>
            <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>
              {isAr ? 'ما يفحصه ويصلحه المحرك آلياً' : 'What CitePulse Verifies & Auto-Fixes'}
            </h2>
            <ul className="clean-list" style={{ marginBottom: 0 }}>
              {copy.checklist.map((ck) => (
                <li key={ck}>{ck}</li>
              ))}
            </ul>
          </div>
        </div>

        {copy.faqs && copy.faqs.length > 0 && (
          <section style={{ marginTop: '2rem' }}>
            <h2 style={{ fontSize: '1.25rem' }}>{isAr ? 'أسئلة شائعة' : 'Frequently Asked Questions'}</h2>
            {copy.faqs.map((f) => (
              <div key={f.q} style={{ padding: '0.85rem 0', borderBottom: '1px solid var(--border-hairline)' }}>
                <strong>{f.q}</strong>
                <p style={{ margin: '0.35rem 0 0', color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{f.a}</p>
              </div>
            ))}
          </section>
        )}
      </article>
    </div>
  );
}

export function LaunchKitPage({ lang, t }) {
  const [kit, setKit] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');
  const isAr = lang === 'ar';

  useEffect(() => {
    fetch('/api/launch-kit')
      .then((r) => r.json())
      .then(setKit)
      .catch(() => {});
  }, []);

  const copyBlock = async (text, key) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  if (!kit) {
    return (
      <div className="section-block">
        <div className="surface-panel">Loading Go-To-Market Command Center…</div>
      </div>
    );
  }

  return (
    <div className="section-block">
      <div style={{ maxWidth: '860px', marginBottom: '1.75rem' }}>
        <div className="hero-kicker">READY-TO-EXECUTE GTM ENGINE &amp; $1.02M ARR PLAYBOOK</div>
        <h1 className="hero-heading" style={{ fontSize: '2.2rem' }}>
          {t.launchKitHeading}
        </h1>
        <p className="hero-subtitle">{t.launchKitSub}</p>
      </div>

      {/* $1.02M ARR Model Breakdown */}
      <section className="surface-panel" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.3rem' }}>
          Mathematical Path to ${kit.revenueModel1M.targetArrUsd.toLocaleString('en-US')} ARR ({kit.revenueModel1M.grossMarginPct}% Gross Margin)
        </h2>
        <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>{kit.marketSummary.coreInsight}</p>
        <div className="table-scroll">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Customer Segment &amp; Pricing Mix</th>
                <th>Monthly Run-Rate (MRR)</th>
                <th>Annualized Revenue (ARR)</th>
              </tr>
            </thead>
            <tbody>
              {kit.revenueModel1M.mixBreakdown.map((row) => (
                <tr key={row.segment}>
                  <td style={{ fontWeight: 600 }}>{row.segment}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>${row.monthlyRevenueUsd.toLocaleString('en-US')}/mo</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    ${row.annualArrUsd.toLocaleString('en-US')}/yr
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: '0.9rem', marginBottom: 0, fontSize: '0.88rem', fontWeight: 600, color: 'var(--accent-teal)' }}>
          Fast-Cashflow Launch Sprint: {kit.revenueModel1M.fastCashflowSprint}
        </p>
      </section>

      {/* 5-Minute Live Payment Activation */}
      <section className="surface-panel" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.3rem' }}>
          {isAr ? 'دليل تفعيل بوابة الدفع الحية خلال 5 دقائق' : '5-Minute Stripe / Lemon Squeezy Live Payment Activation'}
        </h2>
        <div className="cards-grid-3">
          {kit.fiveMinutePaymentChecklist.map((step) => (
            <div key={step.step} style={{ background: 'var(--bg-canvas)', padding: '1.1rem', borderRadius: '10px' }}>
              <div className="hero-kicker">STEP {step.step}</div>
              <strong style={{ display: 'block', marginBottom: '0.4rem' }}>
                {isAr ? step.titleAr : step.titleEn}
              </strong>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
                {isAr ? step.detailAr : step.detailEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Product Hunt & Show HN Copy */}
      <div className="cards-grid-2" style={{ marginBottom: '1.5rem' }}>
        <section className="surface-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>Product Hunt Launch &amp; Maker Comment</h3>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => copyBlock(kit.productHunt.makerCommentEn, 'ph')}
            >
              {copiedKey === 'ph' ? t.copied : 'Copy PH Post'}
            </button>
          </div>
          <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>{kit.productHunt.title}</p>
          <pre className="code-panel" style={{ maxHeight: '260px' }}>
            <code>{kit.productHunt.makerCommentEn}</code>
          </pre>
        </section>

        <section className="surface-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>Hacker News (Show HN) Technical Post</h3>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() => copyBlock(`${kit.showHn.title}\n\n${kit.showHn.body}`, 'hn')}
            >
              {copiedKey === 'hn' ? t.copied : 'Copy Show HN'}
            </button>
          </div>
          <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>{kit.showHn.title}</p>
          <pre className="code-panel" style={{ maxHeight: '260px' }}>
            <code>{kit.showHn.body}</code>
          </pre>
        </section>
      </div>

      {/* Bilingual X / LinkedIn Viral Threads */}
      <div className="cards-grid-2" style={{ marginBottom: '1.5rem' }}>
        <section className="surface-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>X / LinkedIn Launch Thread (English)</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => copyBlock(kit.socialThreadsEn.join('\n\n---\n\n'), 'x_en')}
            >
              {copiedKey === 'x_en' ? t.copied : 'Copy Thread'}
            </button>
          </div>
          <pre className="code-panel" style={{ maxHeight: '260px' }}>
            <code>{kit.socialThreadsEn.join('\n\n')}</code>
          </pre>
        </section>

        <section className="surface-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0 }}>سلسلة الإطلاق على X وLinkedIn (بالعربية)</h3>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => copyBlock(kit.socialThreadsAr.join('\n\n---\n\n'), 'x_ar')}
            >
              {copiedKey === 'x_ar' ? t.copied : 'نسخ السلسلة'}
            </button>
          </div>
          <pre className="code-panel" style={{ maxHeight: '260px', direction: 'rtl', textAlign: 'right' }}>
            <code>{kit.socialThreadsAr.join('\n\n')}</code>
          </pre>
        </section>
      </div>

      {/* B2B Cold Outreach Sequences */}
      <section className="surface-panel">
        <h3 style={{ marginTop: 0 }}>High-Ticket B2B Agency &amp; Enterprise Cold Outreach Sequences (EN + AR)</h3>
        <div className="cards-grid-2">
          {kit.coldOutreachEn.map((item, idx) => (
            <div key={item.sequenceStep} style={{ background: 'var(--bg-canvas)', padding: '1rem', borderRadius: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                <strong>{item.sequenceStep}</strong>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => copyBlock(`Subject: ${item.subject}\n\n${item.body}`, `cold_en_${idx}`)}
                >
                  {copiedKey === `cold_en_${idx}` ? t.copied : 'Copy'}
                </button>
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.45rem' }}>Subject: {item.subject}</div>
              <pre className="code-panel" style={{ maxHeight: '210px' }}>
                <code>{item.body}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
