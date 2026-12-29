import React, { useState } from 'react';
import { auth } from '../firebase.js';

const PLANS = [
  {
    id: 'free',
    btnId: 'checkout-btn-free',
    nameEn: 'Starter Audit',
    nameAr: 'الفحص المجاني',
    monthly: 0,
    annualMonthly: 0,
    descEn: 'Instant zero-login 52-signal audits and public shareable scorecards.',
    descAr: 'فحص فوري لـ 52 مؤشراً بدون تسجيل دخول مع روابط تقارير عامة للمشاركة.',
    featuresEn: [
      'Unlimited live 4-pillar domain audits',
      '12-bot AI Crawler Matrix & llms.txt preview',
      'Shareable /r/:shareId scorecard & SVG trust shield',
      'Head-to-head Competitor Battlecard'
    ],
    featuresAr: [
      'فحص حي للنطاق عبر الركائز الأربع (52 مؤشراً)',
      'فحص 12 زاحف ذكاء اصطناعي ومعاينة llms.txt',
      'رابط تقرير عام قابل للمشاركة وشارة موثوقية SVG',
      'مقارنة تنافسية مباشرة بين نطاقين'
    ]
  },
  {
    id: 'pro',
    btnId: 'checkout-btn-pro',
    nameEn: 'Pro Growth',
    nameAr: 'باقة النمو Pro',
    monthly: 49,
    annualMonthly: 39,
    descEn: 'For SaaS founders & marketing teams shipping AI-Search & DNS fixes fast.',
    descAr: 'لرواد الأعمال وفرق التسويق الراغبين بإغلاق فجوات الظهور والبريد بسرعة.',
    featuresEn: [
      '5 monitored domains in Workspace watchlist',
      'Full 1-Click Fix Pack downloads (llms.txt, JSON-LD, Headers, DNS)',
      'Custom DKIM selector & recursive SPF lookup diagnostics',
      'Weekly score regression tracking'
    ],
    featuresAr: [
      'مراقبة 5 نطاقات في مساحة العمل',
      'تحميل حزمة الإصلاح الكاملة (llms.txt، JSON-LD، الأمان، DNS)',
      'فحص معرفات DKIM المخصصة وتتبع استعلامات SPF',
      'تنبيهات تراجع الدرجة الأسبوعية'
    ]
  },
  {
    id: 'agency',
    btnId: 'checkout-btn-agency',
    featured: true,
    nameEn: 'Growth & Agency',
    nameAr: 'باقة الوكالات والاستشاريين',
    monthly: 199,
    annualMonthly: 165,
    descEn: 'Close $3k–$10k/mo retainers with White-Label Agency Pitch Scorecards.',
    descAr: 'أغلق عقود استشارات عالية القيمة عبر تقارير العلامة البيضاء المخصصة لوكالتك.',
    featuresEn: [
      '50 monitored client & prospect domains',
      'Unlimited White-Label Agency Pitch Links with your booking CTA',
      'Executive Print / PDF client board reports (EN + Arabic RTL)',
      'Competitor Battlecard sales prospecting workflows'
    ],
    featuresAr: [
      'مراقبة 50 نطاقاً للعملاء والفرص البيعية',
      'روابط عروض بالعلامة البيضاء تحمل اسم وكالتك وزر حجز اجتماعك',
      'تقارير تنفيذية للطباعة وPDF بالعربية RTL والإنجليزية',
      'سير عمل متكامل لإقناع العملاء بالمقارنة مع منافسيهم'
    ]
  },
  {
    id: 'enterprise',
    btnId: 'checkout-btn-enterprise',
    nameEn: 'Scale / Enterprise',
    nameAr: 'باقة الشركات الكبرى',
    monthly: 499,
    annualMonthly: 415,
    descEn: 'Multi-brand governance across GEO, TLS certificates, and email posture.',
    descAr: 'حوكمة شاملة للمجموعات التجارية متعددة النطاقات وفرق أمن المعلومات.',
    featuresEn: [
      '250+ monitored domains & bulk portfolio tracking',
      'Daily TLS X.509 expiry, DMARC & AI-crawler drift checks',
      'Bilingual MENA + global enterprise support & SLA',
      'Dedicated onboarding & custom webhook integrations'
    ],
    featuresAr: [
      'أكثر من 250 نطاقاً ومراقبة مستمرة للمحفظة الرقمية',
      'فحص يومي لانتهاء شهادات TLS وتغيرات DMARC وزواحف الذكاء الاصطناعي',
      'دعم مؤسسي ثنائي اللغة واتفاقية مستوى خدمة SLA',
      'تهيئة مخصصة وربط Webhooks مع أنظمة الشركة'
    ]
  }
];

export default function PricingPage({ t, lang, onNavigate }) {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [email, setEmail] = useState('');
  const [companyDomain, setCompanyDomain] = useState('');
  const [gateway, setGateway] = useState('paypal');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const isAr = lang === 'ar';

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setSubmitting(true);
    setErrorMsg('');
    setCheckoutResult(null);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (auth.currentUser) {
        const token = await auth.currentUser.getIdToken();
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planId: selectedPlan.id,
          billingCycle,
          email,
          companyDomain,
          preferredGateway: gateway
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Checkout validation failed.');
      }
      if (data.mode === 'live_redirect' && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setCheckoutResult(data);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="section-block">
      <div style={{ maxWidth: '760px', marginBottom: '2rem' }}>
        <div className="hero-kicker">PAYPAL · MANUAL CONFIRMATION · TRANSPARENT SAAS &amp; AGENCY TIERS</div>
        <h1 className="hero-heading" style={{ fontSize: '2.35rem' }}>
          {t.pricingHeading}
        </h1>
        <p className="hero-subtitle" style={{ marginBottom: '1.25rem' }}>
          {t.pricingSub}
        </p>

        <button
          id="billing-cycle-toggle"
          type="button"
          className="btn btn-outline"
          onClick={() => setBillingCycle((prev) => (prev === 'annual' ? 'monthly' : 'annual'))}
        >
          {billingCycle === 'annual' ? `✓ ${t.annualBilling}` : `✓ ${t.monthlyBilling}`} —{' '}
          <span style={{ color: 'var(--accent-teal)' }}>
            {billingCycle === 'annual' ? t.monthlyBilling : t.annualBilling}
          </span>
        </button>
      </div>

      <div className="cards-grid-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(255px, 1fr))' }}>
        {PLANS.map((plan) => {
          const price = billingCycle === 'annual' ? plan.annualMonthly : plan.monthly;
          return (
            <div key={plan.id} className={`plan-card ${plan.featured ? 'featured' : ''}`}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{ margin: 0, fontSize: '1.2rem' }}>{isAr ? plan.nameAr : plan.nameEn}</h2>
                  {plan.featured && <span className="status-tag status-pass">MOST POPULAR</span>}
                </div>
                <div className="plan-price">
                  ${price}
                  <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--ink-muted)' }}>/mo</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', margin: '0 0 0.8rem' }}>
                  {isAr ? plan.descAr : plan.descEn}
                </p>
                <ul className="clean-list">
                  {(isAr ? plan.featuresAr : plan.featuresEn).map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
              </div>

              {plan.id === 'free' ? (
                <button
                  id={plan.btnId}
                  type="button"
                  className="btn btn-outline"
                  onClick={() => onNavigate('/')}
                >
                  {t.startFree}
                </button>
              ) : (
                <button
                  id={plan.btnId}
                  type="button"
                  className={`btn ${plan.featured ? 'btn-primary' : 'btn-dark'}`}
                  onClick={() => {
                    setSelectedPlan(plan);
                    setGateway('paypal');
                    setCheckoutResult(null);
                    setErrorMsg('');
                    if (auth.currentUser?.email && !email) {
                      setEmail(auth.currentUser.email);
                    }
                  }}
                >
                  {t.choosePlan} (PayPal) →
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Founding Agency Fast-Cashflow Annual Offer */}
      <section className="surface-panel" style={{ marginTop: '2rem', border: '2px solid var(--accent-teal)' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          <div>
            <div className="hero-kicker" style={{ marginBottom: '0.25rem' }}>
              LAUNCH SPECIAL · FOUNDING AGENCY ANNUAL PASS
            </div>
            <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.35rem' }}>
              {isAr
                ? 'العضوية السنوية التأسيسية للوكالات — $499/سنة كاملة عبر PayPal (بدلاً من $2,388)'
                : 'Founding Agency Annual Pass — $499/yr Flat via PayPal (Save $1,889 off Monthly Rate)'}
            </h3>
            <p style={{ margin: 0, color: 'var(--ink-secondary)', fontSize: '0.92rem' }}>
              {isAr
                ? 'احصل على كامل مزايا باقة الوكالات وعروض العلامة البيضاء غير المحدودة لمدة 12 شهراً بدفعة سنوية واحدة.'
                : 'Lock in full Growth & Agency features (50 domains + unlimited White-Label Prospect Pitch Links) for 12 months.'}
            </p>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setSelectedPlan({
                id: 'founding_annual',
                nameEn: 'Founding Agency Annual Pass ($499/yr)',
                nameAr: 'العضوية السنوية التأسيسية للوكالات ($499/سنة)'
              });
              setGateway('paypal');
              setCheckoutResult(null);
              setErrorMsg('');
            }}
          >
            Pay $499/yr via PayPal →
          </button>
        </div>
      </section>

      {/* Checkout Modal */}
      {selectedPlan && (
        <div className="modal-backdrop" onClick={() => setSelectedPlan(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>
              {isAr ? selectedPlan.nameAr : selectedPlan.nameEn}
            </h3>
            {checkoutResult ? (
              <div>
                <div className="alert-banner alert-success" style={{ marginTop: 0 }}>
                  {checkoutResult.message}
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: '0.85rem' }}>
                  Order Reference: <code>{checkoutResult.intentId}</code> · Amount Due:{' '}
                  <strong>${checkoutResult.quotedAmountUsd} USD</strong>
                  <br />
                  <span style={{ fontSize: '0.8rem' }}>
                    {isAr
                      ? 'ضع رقم الطلب في ملاحظة الدفع، وتأكد من تسجيل الدخول في "مساحة العمل" بنفس هذا البريد الإلكتروني ليتم تفعيل باقتك فور مراجعة التحصيل يدوياً.'
                      : 'Include the order ID in the PayPal note, and sign in to Workspace with this same email so your subscription activates upon manual verification.'}
                  </span>
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                  {checkoutResult.checkoutUrl && (
                    <a
                      id="paypal-pay-now-link"
                      href={checkoutResult.checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-primary"
                    >
                      {isAr
                        ? `إتمام دفع $${checkoutResult.quotedAmountUsd} USD عبر PayPal ↗`
                        : `Pay $${checkoutResult.quotedAmountUsd} USD on PayPal Now ↗`}
                    </a>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setSelectedPlan(null);
                      onNavigate('/workspace');
                    }}
                  >
                    {isAr ? 'فتح مساحة العمل' : 'Open Workspace'}
                  </button>
                  <button type="button" className="btn btn-outline" onClick={() => setSelectedPlan(null)}>
                    {isAr ? 'إغلاق' : 'Close'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit}>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', marginTop: 0 }}>
                  {isAr
                    ? 'أدخل بريدك الإلكتروني ونطاق شركتك لتسجيل اشتراكك والانتقال لصفحة الدفع الفوري عبر PayPal:'
                    : 'Enter your work email and primary domain to register your account order and pay instantly via PayPal:'}
                </p>
                <div style={{ marginBottom: '0.85rem' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    {isAr ? 'البريد الإلكتروني للعمل *' : 'Work Email *'}
                  </label>
                  <input
                    id="upgrade-intent-email-input"
                    type="email"
                    required
                    className="input-field"
                    placeholder="founder@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '0.85rem' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    {isAr ? 'نطاق الشركة أو الوكالة' : 'Primary Company or Agency Domain'}
                  </label>
                  <input
                    type="text"
                    className="input-field domain-input"
                    placeholder="company.com"
                    value={companyDomain}
                    onChange={(e) => setCompanyDomain(e.target.value)}
                  />
                </div>
                <div style={{ marginBottom: '1.1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                    {isAr ? 'وسيلة الدفع' : 'Payment Method'}
                  </label>
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    {[
                      ['paypal', 'PayPal'],
                      ['stripe', 'Card / Invoice Request']
                    ].map(([gw, label]) => (
                      <button
                        key={gw}
                        type="button"
                        className={`btn btn-sm ${gateway === gw ? 'btn-dark' : 'btn-outline'}`}
                        onClick={() => setGateway(gw)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {errorMsg && <div className="alert-banner" style={{ marginBottom: '0.85rem' }}>{errorMsg}</div>}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button type="button" className="btn btn-outline" onClick={() => setSelectedPlan(null)}>
                    {isAr ? 'إلغاء' : 'Cancel'}
                  </button>
                  <button
                    id="upgrade-intent-submit-btn"
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting
                      ? 'Processing…'
                      : isAr
                        ? 'متابعة للدفع عبر PayPal ←'
                        : 'Continue to PayPal Checkout →'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
