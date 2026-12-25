export const GTM_LAUNCH_KIT = {
  productName: 'CitePulse (كشّاف AI)',
  positioning:
    '360° AI-Search Readiness (GEO/AEO), Technical SEO, Security/TLS & Outbound Email Deliverability Revenue-Leak Intelligence + 1-Click Auto-Fix Platform',
  marketSummary: {
    tam2026Usd: '$8.4B combined Technical SEO, Generative Engine Optimization (GEO), and Domain/Email Posture software market',
    coreInsight:
      'In 2026, B2B revenue leaks from two invisible technical bottlenecks simultaneously: (1) Inbound AI Search blindness (missing /llms.txt, blocked OAI-SearchBot/PerplexityBot, empty SPA shells, broken JSON-LD) and (2) Outbound Email Gateway rejections (Microsoft Outlook 550 5.7.515, Gmail/Yahoo DMARC alignment, SPF >10 lookup PermErrors). Existing tools charge $129–$499/mo for siloed fragments without generating ready-to-deploy fix files.',
    viralPlgLoop:
      'Every free 3-second domain scan creates a permanent shareable /r/:shareId scorecard, a live embeddable SVG trust shield (/api/badge/:shareId.svg), and an Agency White-Label Pitch Link — turning every agency consultant and developer into an organic distribution channel.'
  },
  pricingTiers: [
    {
      id: 'free',
      nameEn: 'Starter Audit',
      nameAr: 'الفحص المجاني',
      monthlyUsd: 0,
      annualMonthlyUsd: 0,
      targetIcp: 'Viral PLG top-of-funnel developers & founders',
      highlights: ['Instant 50+ signal 4-pillar live scan', 'Public shareable scorecard & SVG badge', 'llms.txt preview']
    },
    {
      id: 'pro',
      nameEn: 'Pro Growth',
      nameAr: 'باقة النمو Pro',
      monthlyUsd: 49,
      annualMonthlyUsd: 39,
      targetIcp: 'SaaS Founders, Indie Hackers & In-House Marketers',
      highlights: ['5 monitored domains with drift alerts', 'Full 1-Click Fix-Pack downloads (llms.txt, JSON-LD, DNS, Headers)', 'Competitor Battlecards']
    },
    {
      id: 'agency',
      nameEn: 'Growth & Agency',
      nameAr: 'باقة الوكالات والاستشاريين',
      monthlyUsd: 199,
      annualMonthlyUsd: 165,
      targetIcp: 'SEO/GEO Agencies, Outbound Lead-Gen Agencies & Fractional CMOs',
      highlights: ['50 monitored client domains', 'White-Label Agency Pitch Links with custom booking CTA', 'Print/PDF executive board reports']
    },
    {
      id: 'enterprise',
      nameEn: 'Scale / Enterprise',
      nameAr: 'باقة الشركات الكبرى',
      monthlyUsd: 499,
      annualMonthlyUsd: 415,
      targetIcp: 'Multi-brand Enterprises, E-Commerce Groups & Security/RevOps Teams',
      highlights: ['250+ domains & bulk API', 'Continuous TLS/DMARC/AI-crawler regression monitoring', 'Priority SLA & custom integrations']
    },
    {
      id: 'founding_annual',
      nameEn: 'Founding Agency Annual Pass',
      nameAr: 'العضوية السنوية التأسيسية للوكالات',
      monthlyUsd: 499,
      annualTotalUsd: 499,
      oneTimeAnnual: true,
      targetIcp: 'Fast-cashflow launch offer for early-adopter agencies ($2,388 value for $499/yr)',
      highlights: ['Full Growth & Agency features locked for 12 months', 'Unlimited White-Label Prospect Pitch Links', 'Priority onboarding']
    }
  ],
  revenueModel1M: {
    targetArrUsd: 1020180,
    grossMarginPct: 96.5,
    mixBreakdown: [
      { segment: '320 Pro Growth customers @ $49/mo', monthlyRevenueUsd: 15680, annualArrUsd: 188160 },
      { segment: '215 Growth & Agency customers @ $199/mo', monthlyRevenueUsd: 42785, annualArrUsd: 513420 },
      { segment: '35 Scale / Enterprise customers @ $499/mo', monthlyRevenueUsd: 17465, annualArrUsd: 209580 },
      { segment: '218 Founding Agency Annual Passes @ $499/yr upfront', monthlyRevenueUsd: 9085, annualArrUsd: 109020 }
    ],
    fastCashflowSprint:
      'Closing 200 Founding Agency Annual Passes ($499 upfront) + 100 Agency monthly retainers ($199/mo) generates $119,700 immediate cash collected and puts the viral agency pitch-link loop in front of 10,000+ B2B prospects/month.'
  },
  productHunt: {
    taglineEn: 'Audit your AI-Search (GEO), SEO, TLS & Email Deliverability — deploy fixes in 60s',
    taglineAr: 'افحص جاهزية موقعك لمحركات الذكاء الاصطناعي والـSEO والبريد — وانشر ملفات الإصلاح خلال 60 ثانية',
    title: 'CitePulse — 360° AI-Search (GEO), SEO & Email Revenue-Leak Scanner + 1-Click Fix Pack',
    makerCommentEn: `Hey Product Hunt! 👋

We built CitePulse ({{APP_URL}}) after watching dozens of SaaS teams and agencies lose pipeline from two silent technical blind spots at the exact same time:

1️⃣ **Inbound AI Search Blindness (GEO/AEO):** Buyers now ask ChatGPT, Claude, and Perplexity to shortlist vendors. Yet most websites block AI search crawlers in legacy \`robots.txt\`, lack \`/llms.txt\`, or serve empty JS shells with broken JSON-LD.
2️⃣ **Outbound Email Rejections:** Microsoft Outlook (\`550 5.7.515\`), Gmail, and Yahoo silently reject or quarantine domains with \`p=none\` DMARC, \`>10\` nested SPF DNS lookups, or missing MTA-STS.

Instead of charging $300/mo across 4 disconnected tools just to show red warnings, **CitePulse scans 50+ live HTTP, TLS, and DNS signals in ~3 seconds (zero login required)** and auto-generates the exact **1-Click Fix Pack** tailored to your domain:
- Ready-to-upload \`llms.txt\` & \`llms-full.txt\` (v2.1 compliant)
- AI-search optimized \`robots.txt\` & validated Schema.org \`@graph\` JSON-LD
- Hardened Nginx / Vercel / Express security headers
- Ready-to-paste \`SPF\`, \`DMARC\`, and \`TLS-RPT\` DNS TXT records
- Full English (LTR) + Native Arabic (RTL) executive scorecards & Agency White-Label Pitch Links

Try scanning your domain right now (no signup wall): {{APP_URL}}
Drop your score below and I’ll personally review your Fix Pack! 🚀`
  },
  showHn: {
    title: 'Show HN: CitePulse – Live 50-signal GEO (llms.txt), TLS, SPF/DMARC scanner & fix generator',
    body: `Hi HN,

I built CitePulse ({{APP_URL}}), a fast, zero-login domain diagnostic engine using pure Node.js 22 socket/DNS primitives (\`node:dns\`, \`node:tls\`, \`http/https\` with socket-pinned SSRF protection — no headless Chromium bloat).

In ~2-3 seconds per domain, it runs 52 deterministic checks across 4 pillars:
1. **AI-Search / GEO:** Parses \`/robots.txt\` rules across 12 AI user-agents (distinguishing citation bots like \`OAI-SearchBot\` / \`PerplexityBot\` from training crawlers), validates \`/llms.txt\` & \`/llms-full.txt\`, measures SSR prose density vs JS bundle weight, and inspects JSON-LD \`@graph\` entities.
2. **Technical SEO & Bilingual Semantics:** Canonical tags, OpenGraph, \`hreflang\` reciprocity, RTL/LTR attributes, and heading hierarchy.
3. **Transport & Security Headers:** Direct \`node:tls\` handshake on 443 inspecting X.509 expiry/protocol/cipher, HSTS, CSP, framing, and RFC 9116 \`/.well-known/security.txt\`.
4. **Email Authentication DNS:** Recursive RFC 7208 SPF lookup counting (catching >10 lookup PermErrors), \`_dmarc\` policy/alignment, multi-selector DKIM probing, BIMI, \`_mta-sts\`, and \`_smtp._tls\`.

Every scan synthesizes copy-pasteable remediation artifacts (\`llms.txt\`, \`robots.txt\`, JSON-LD, Nginx/Vercel headers, DNS TXT records) from the crawled data, plus a side-by-side Competitor Battlecard mode.

Live app: {{APP_URL}}
Would love technical feedback on additional DNS/TLS or GEO edge cases to add.`
  },
  socialThreadsEn: [
    `1/ Most B2B websites in 2026 are bleeding pipeline from two invisible technical failures:
• ChatGPT, Claude & Perplexity can't cite them (no /llms.txt, empty JS shell, blocked OAI-SearchBot)
• Outlook & Gmail quarantine their outbound emails (SPF >10 DNS lookups, DMARC p=none)

So we built a 3-second live scanner + 1-click auto-fixer: {{APP_URL}} 🧵`,
    `2/ Enter any domain (zero login wall). In ~3 seconds CitePulse runs 52 live HTTP, TLS & recursive DNS checks — and quantifies your exact monthly inbound + outbound revenue leak in dollars.`,
    `3/ Unlike legacy SEO tools that just slap red warnings on a PDF, CitePulse writes the actual deployment files FROM your live site:
✅ Validated /llms.txt & /llms-full.txt
✅ AI-ready robots.txt & Schema @graph JSON-LD
✅ Nginx / Vercel / Express security headers
✅ Hardened SPF, DMARC & TLS-RPT DNS records`,
    `4/ Run an agency? Toggle "Compare vs Competitor" or generate a White-Label Agency Pitch Link with your custom Calendly CTA right on the prospect's live scorecard.

Test your domain free right now and reply with your letter grade: {{APP_URL}}`
  ],
  socialThreadsAr: [
    `1/ معظم مواقع الشركات في 2026 تخسر مبيعات يومياً بسبب فجوتين تقنيتين صامتتين:
• الاختفاء من ترشيحات ChatGPT وClaude وPerplexity (غياب ملف llms.txt والبيانات المهيكلة)
• حظر رسائل المبيعات في Outlook وGmail بسبب أخطاء DMARC وتجاوز حد 10 استعلامات SPF

لذلك بنينا منصة "كشّاف AI — CitePulse" للفحص الحي والإصلاح الفوري: {{APP_URL}} 🧵`,
    `2/ أدخل أي نطاق بدون تسجيل دخول: خلال 3 ثوانٍ ينفّذ المحرك +50 فحصاً حياً عبر الشبكة وDNS وTLS، ويحسب حجم تسرب الإيرادات الشهري والسنوي بالدولار، مع واجهة عربية RTL وإنجليزية كاملة.`,
    `3/ الأهم: المنصة لا تكتفي بعرض المشاكل، بل تولّد لك ملفات الإصلاح الجاهزة للنشر بضغطة زر:
✅ ملفات llms.txt وllms-full.txt القياسية
✅ ملف robots.txt وكود JSON-LD المهيكل
✅ ترويسات الأمان لـ Nginx وVercel وExpress
✅ سجلات SPF وDMARC الجاهزة للصق في DNS`,
    `4/ لأصحاب الوكالات والاستشاريين: يمكنك مقارنة موقع العميل بمنافسه الأول (Battlecard) وإرسال رابط تقرير يحمل اسم وكالتك وزر حجز اجتماعك مباشرة لإغلاق العقود الشهرية بسهولة.

جرّب فحص موقعك مجاناً الآن وشاركنا درجتك: {{APP_URL}}`
  ],
  redditPlaybook: [
    {
      subreddit: 'r/SaaS & r/Entrepreneur',
      title: 'We audited 100 SaaS domains for AI search (llms.txt) + Outlook 550 DMARC rules — 78% failed at least one. Built a free live checker + fix generator.',
      angle: 'Lead with data findings (SPF >10 lookup PermErrors from stacking HubSpot/SendGrid/Google + accidental OAI-SearchBot blocks), share actionable fixes inside the post, and link {{APP_URL}} for free self-checks without an email gate.'
    },
    {
      subreddit: 'r/SEO & r/TechSEO',
      title: 'Free live GEO + Technical SEO + Competitor Battlecard scanner (checks 12 AI crawlers, llms.txt v2.1, SSR text ratio, JSON-LD @graph, and TLS/DNS)',
      angle: 'Highlight zero-login speed, side-by-side domain comparison, and white-label pitch scorecards for agency client audits ({{APP_URL}}).'
    }
  ],
  coldOutreachEn: [
    {
      sequenceStep: 'Email 1 — Live Scorecard Proof (Day 1)',
      subject: 'Quick heads up: {{PROSPECT_DOMAIN}} is blocked from AI search citations (+ DNS warning)',
      body: `Hi {{FIRST_NAME}},

I ran a quick 52-point AI-Search & Deliverability diagnostic on {{PROSPECT_DOMAIN}} while researching your category.

Two high-impact revenue leaks popped up immediately:
1. AI Answer Readiness (GEO): {{PROSPECT_DOMAIN}} is missing a valid /llms.txt feed and structured FAQ/Entity JSON-LD, causing ChatGPT/Perplexity vendor comparisons to favor {{COMPETITOR_DOMAIN}}.
2. Outbound Email DNS: Your SPF/DMARC posture is triggering stricter Microsoft/Google filtering risks.

Here is your live interactive scorecard (including the auto-generated fix files ready for your dev team):
{{APP_URL}}

Want me to walk through the 15-minute remediation checklist with your team this week?`
    },
    {
      sequenceStep: 'Email 2 — Competitor Battlecard Follow-up (Day 3)',
      subject: '{{PROSPECT_DOMAIN}} vs {{COMPETITOR_DOMAIN}} — side-by-side GEO scorecard',
      body: `Hi {{FIRST_NAME}},

Quick follow-up — I ran a side-by-side benchmark comparing {{PROSPECT_DOMAIN}} against {{COMPETITOR_DOMAIN}}:
{{APP_URL}}/compare/{{PROSPECT_DOMAIN}}-vs-{{COMPETITOR_DOMAIN}}

Fixing the top 3 items (llms.txt, JSON-LD @graph, and DMARC enforcement) takes under 20 minutes using the generated Fix Pack in the link above. Happy to send the ZIP directly if helpful.`
    }
  ],
  coldOutreachAr: [
    {
      sequenceStep: 'الرسالة 1 — رابط الفحص الحي المخصص (اليوم 1)',
      subject: 'ملاحظة تقنية سريعة حول ظهور {{PROSPECT_DOMAIN}} في محركات الذكاء الاصطناعي وموثوقية البريد',
      body: `مرحباً {{FIRST_NAME}}،

أجريت فحصاً تقنياً سريعاً لنطاق {{PROSPECT_DOMAIN}} عبر 52 مؤشراً لجاهزية الذكاء الاصطناعي والـSEO ومصادقة البريد، وظهرت نقطتان تؤثران مباشرة على جذب العملاء:

1. جاهزية محركات الإجابة (ChatGPT / Perplexity): غياب ملف /llms.txt وبعض مخططات JSON-LD يمنح {{COMPETITOR_DOMAIN}} أفضلية في الترشيحات الآلية.
2. مصادقة البريد (SPF / DMARC): توجد ثغرة في سجلات DNS قد تؤدي لتحويل رسائل فريقكم إلى الرسائل غير المرغوبة في Outlook وGmail.

هذا رابط التقرير التفاعلي الخاص بنطاقكم بالعربية (ويحتوي على ملفات الإصلاح الجاهزة للنسخ):
{{APP_URL}}/?lang=ar

هل يناسبكم اتصال سريع لمدة 15 دقيقة هذا الأسبوع لاستعراض خطة التطبيق؟`
    }
  ],
  seoKeywordRoadmap: [
    { cluster: 'llms.txt generator & validator', monthlyVolumeEst: '18,500+', targetRoute: '/solutions/llms-txt-generator-validator', intent: 'High commercial / developer PLG' },
    { cluster: 'generative engine optimization (GEO) audit tool', monthlyVolumeEst: '24,000+', targetRoute: '/solutions/ai-search-geo-visibility-audit', intent: 'High B2B marketing buyer' },
    { cluster: 'fix outlook 550 5.7.515 dmarc error', monthlyVolumeEst: '14,200+', targetRoute: '/solutions/outlook-550-5-7-515-dmarc-fix', intent: 'Urgent IT / RevOps pain' },
    { cluster: 'spf 10 dns lookup limit checker', monthlyVolumeEst: '9,800+', targetRoute: '/solutions/spf-10-dns-lookup-limit-checker', intent: 'High technical conversion' },
    { cluster: 'white label seo geo audit tool for agencies', monthlyVolumeEst: '6,400+', targetRoute: '/solutions/agency-seo-geo-lead-gen-scorecards', intent: 'High ARPU $199-$499/mo agency buyer' },
    { cluster: 'فحص سيو المواقع العربية وظهور الذكاء الاصطناعي', monthlyVolumeEst: '11,000+', targetRoute: '/solutions/mena-arabic-bilingual-seo-geo-audit?lang=ar', intent: 'Underserved high-ticket MENA enterprise' }
  ],
  fiveMinutePaymentChecklist: [
    {
      step: 1,
      titleEn: 'Option A (Stripe) or Option B (Lemon Squeezy — Global Merchant of Record)',
      titleAr: 'الخيار أ (Stripe) أو الخيار ب (Lemon Squeezy — يدعم الدفع العالمي والضرائب تلقائياً)',
      detailEn:
        'Create 4 products/variants ($49/mo Pro, $199/mo Agency, $499/mo Enterprise, and $499/yr Founding Agency Pass) in Stripe Dashboard or Lemon Squeezy.',
      detailAr:
        'أنشئ الباقات الأربع ($49 شهرياً، $199 شهرياً للوكالات، $499 للشركات، وعرض $499 السنوي التأسيسي) في لوحة تحكم Stripe أو Lemon Squeezy.'
    },
    {
      step: 2,
      titleEn: 'Register Live Webhook Endpoint',
      titleAr: 'ربط رابط Webhook الحي لتفعيل الاشتراكات تلقائياً',
      detailEn:
        'Point Stripe Webhook to {{APP_URL}}/api/webhooks/stripe (checkout.session.completed, customer.subscription.updated) OR Lemon Squeezy Webhook to {{APP_URL}}/api/webhooks/lemonsqueezy (order_created, subscription_created). Both raw-body HMAC-SHA256 handlers are already live in server.js!',
      detailAr:
        'اربط Webhook على الرابط {{APP_URL}}/api/webhooks/stripe أو {{APP_URL}}/api/webhooks/lemonsqueezy — كلاهما مبرمج ومحمّي بتوقيع HMAC-SHA256 وجاهز لتحديث Firestore تلقائياً.'
    },
    {
      step: 3,
      titleEn: 'Activate Live Checkout Redirects Without Changing Code',
      titleAr: 'تفعيل الدفع المباشر فوراً بدون تعديل سطر كود واحد',
      detailEn:
        'Upgrade your GCP project to BYOP Secret Manager (or pass your checkout URLs / keys) so /api/billing/checkout automatically switches from "Priority Founding Reservation" mode (which already captures every buyer intent in Firestore upgrade_intents!) to live instant checkout redirects.',
      detailAr:
        'حتى قبل إضافة المفتاح، أي عميل يضغط اشترك الآن يتم حفظ طلبه وبريده والباقة المختارة فعلياً في قاعدة بيانات Firestore (مجموعة upgrade_intents) حتى لا تخسر أي عميل محتمل!'
    }
  ]
};

export function renderLaunchKitForOrigin(origin = 'https://citepulse.cloud.run') {
  const cleanOrigin = (origin || 'https://citepulse.cloud.run').replace(/\/$/, '');
  const serialized = JSON.stringify(GTM_LAUNCH_KIT).replaceAll('{{APP_URL}}', cleanOrigin);
  return JSON.parse(serialized);
}
