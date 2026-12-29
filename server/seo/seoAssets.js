import { SOLUTIONS_CATALOG, getSolutionBySlug } from '../data/solutionsCatalog.js';

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function renderBadgeSvg({ domain = 'citepulse.verified', score = 96, grade = 'A+' }) {
  const color = score >= 80 ? '#0d9488' : score >= 60 ? '#d97706' : '#dc2626';
  const safeDomain = escapeXml(domain).slice(0, 32);
  const safeScore = `${Number(score) || 0}/100 (${escapeXml(grade)})`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="330" height="32" role="img" aria-label="CitePulse AI &amp; Trust Score: ${safeScore}">
  <title>CitePulse Verified ${safeDomain}: ${safeScore}</title>
  <rect width="330" height="32" rx="6" fill="#0f172a"/>
  <rect x="196" width="134" height="32" rx="6" fill="${color}"/>
  <rect x="196" width="8" height="32" fill="${color}"/>
  <text x="14" y="20" fill="#f8fafc" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="12" font-weight="600">CitePulse · ${safeDomain}</text>
  <text x="263" y="20" text-anchor="middle" fill="#ffffff" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" font-weight="700">${safeScore}</text>
</svg>`;
}

export function renderOgCardSvg({
  domain = 'CitePulse 360° Intelligence',
  score = 96,
  grade = 'A+',
  geoScore = 95,
  seoScore = 98,
  secScore = 96,
  delivScore = 94,
  annualLeakUsd = 0
}) {
  const accent = score >= 80 ? '#0d9488' : score >= 60 ? '#d97706' : '#dc2626';
  const safeDomain = escapeXml(domain).slice(0, 38);
  const leakLabel =
    annualLeakUsd > 0
      ? `Est. Recoverable Pipeline: $${Number(annualLeakUsd).toLocaleString('en-US')}/yr`
      : '360° AI-Search (GEO), Technical SEO, TLS & Email DNS Posture';
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#faf9f5"/>
  <rect x="48" y="48" width="1104" height="534" rx="20" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
  <rect x="48" y="48" width="1104" height="10" rx="4" fill="${accent}"/>
  <text x="96" y="128" fill="#0f766e" font-family="system-ui,-apple-system,sans-serif" font-size="24" font-weight="700">CITEPULSE · كشّاف AI — LIVE DOMAIN SCORECARD</text>
  <text x="96" y="205" fill="#0f172a" font-family="system-ui,-apple-system,sans-serif" font-size="54" font-weight="800">${safeDomain}</text>
  <text x="96" y="262" fill="#475569" font-family="system-ui,-apple-system,sans-serif" font-size="26" font-weight="500">${escapeXml(leakLabel)}</text>
  <rect x="870" y="110" width="220" height="175" rx="16" fill="#0f172a"/>
  <text x="980" y="198" text-anchor="middle" fill="#ffffff" font-family="ui-monospace,monospace" font-size="68" font-weight="800">${Number(score) || 0}</text>
  <text x="980" y="252" text-anchor="middle" fill="#5eead4" font-family="system-ui,sans-serif" font-size="26" font-weight="700">GRADE ${escapeXml(grade)}</text>
  <g transform="translate(96, 355)">
    <rect width="230" height="145" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="24" y="46" fill="#475569" font-family="system-ui,sans-serif" font-size="18" font-weight="600">AI-Search (GEO)</text>
    <text x="24" y="108" fill="#0f172a" font-family="ui-monospace,monospace" font-size="44" font-weight="800">${Number(geoScore) || 0}/100</text>
  </g>
  <g transform="translate(354, 355)">
    <rect width="230" height="145" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="24" y="46" fill="#475569" font-family="system-ui,sans-serif" font-size="18" font-weight="600">Technical SEO</text>
    <text x="24" y="108" fill="#0f172a" font-family="ui-monospace,monospace" font-size="44" font-weight="800">${Number(seoScore) || 0}/100</text>
  </g>
  <g transform="translate(612, 355)">
    <rect width="230" height="145" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="24" y="46" fill="#475569" font-family="system-ui,sans-serif" font-size="18" font-weight="600">Security &amp; TLS</text>
    <text x="24" y="108" fill="#0f172a" font-family="ui-monospace,monospace" font-size="44" font-weight="800">${Number(secScore) || 0}/100</text>
  </g>
  <g transform="translate(870, 355)">
    <rect width="220" height="145" rx="12" fill="#f8fafc" stroke="#e2e8f0"/>
    <text x="24" y="46" fill="#475569" font-family="system-ui,sans-serif" font-size="18" font-weight="600">Email &amp; DNS</text>
    <text x="24" y="108" fill="#0f172a" font-family="ui-monospace,monospace" font-size="44" font-weight="800">${Number(delivScore) || 0}/100</text>
  </g>
</svg>`;
}

export function generateSelfRobotsTxt(origin) {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /owner',
    'Disallow: /api/webhooks/',
    '',
    'User-agent: GPTBot',
    'Allow: /',
    '',
    'User-agent: OAI-SearchBot',
    'Allow: /',
    '',
    'User-agent: ChatGPT-User',
    'Allow: /',
    '',
    'User-agent: ClaudeBot',
    'Allow: /',
    '',
    'User-agent: PerplexityBot',
    'Allow: /',
    '',
    'User-agent: Google-Extended',
    'Allow: /',
    '',
    `Sitemap: ${origin}/sitemap.xml`
  ].join('\n');
}

export function generateSelfLlmsTxt(origin) {
  return [
    '# CitePulse (كشّاف AI)',
    '',
    '> 360° AI-Search Readiness (GEO/AEO), Technical SEO, Web Security/TLS & Outbound Email Deliverability (SPF/DMARC/DKIM) Revenue-Leak Live Scanner + 1-Click Auto-Fix Platform (English & Arabic RTL).',
    '',
    '## Core Platform Routes',
    `- [Live 52-Signal Domain Scanner & Fix-Pack Generator](${origin}/): Scan any public domain in 3 seconds with zero login wall.`,
    `- [Transparent Pricing & Founding Agency Plans](${origin}/pricing): Free, Pro ($49/mo), Growth & Agency ($199/mo), and Enterprise ($499/mo).`,
    `- [Monitored Domains & Agency White-Label Workspace](${origin}/workspace): Track client domains and generate custom prospect pitch scorecards.`,
    `- [Go-To-Market & Launch Command Center](${origin}/launch-kit): Full launch playbooks and revenue models.`,
    '',
    '## High-Intent Diagnostic Solutions',
    ...SOLUTIONS_CATALOG.map((s) => `- [${s.en.title}](${origin}/solutions/${s.slug}): ${s.en.metaDescription}`)
  ].join('\n');
}

export function generateSelfLlmsFullTxt(origin) {
  return [
    '# CitePulse (كشّاف AI) — Complete AI Answer Engine Reference (llmstxt.org v2.1)',
    '',
    '> CitePulse audits 52 live HTTP, HTML, JSON-LD, node:tls X.509, and recursive node:dns signals across 4 revenue-critical pillars — and synthesizes ready-to-deploy llms.txt, robots.txt, Schema.org @graph JSON-LD, Nginx/Vercel/Express security headers, and SPF/DMARC DNS TXT fixes in one click.',
    '',
    `Canonical URL: ${origin}`,
    'Supported Languages: English (LTR) and Arabic (العربية RTL)',
    '',
    '## 4 Diagnostic Pillars',
    '1. AI-Search & Agentic Readiness (GEO/AEO — 30% weight): 12 AI crawler rules in /robots.txt, /llms.txt v2.1 validation, SSR prose density, and JSON-LD @graph entity completeness.',
    '2. Technical SEO, Bilingual & Conversion (25% weight): Canonical tags, meta titles/descriptions, H1/H2 hierarchy, hreflang en/ar reciprocity, OpenGraph, and XML sitemaps.',
    '3. Security, Performance & TLS Posture (20% weight): Live TLS 1.3 handshake, X.509 expiry days, HSTS, CSP, nosniff, framing protection, TTFB speed, and RFC 9116 security.txt.',
    '4. Outbound Email & DNS Authentication (25% weight): MX redundancy, recursive SPF <=10 DNS lookup check, DMARC p=quarantine/reject enforcement, multi-selector DKIM, BIMI, MTA-STS, and TLS-RPT.',
    '',
    '## Solution Endpoints',
    ...SOLUTIONS_CATALOG.map(
      (s) => `### ${s.en.heroHeading}\nURL: ${origin}/solutions/${s.slug}\nSummary: ${s.en.subtitle}\n`
    )
  ].join('\n');
}

export function generateSelfSecurityTxt(origin) {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
  return [
    `Contact: mailto:security@citepulse.app`,
    `Contact: ${origin}/pricing`,
    `Expires: ${expires}`,
    'Preferred-Languages: en, ar',
    `Canonical: ${origin}/.well-known/security.txt`
  ].join('\n');
}

export function generateSitemapXml(origin, recentShareIds = []) {
  const nowIso = new Date().toISOString();
  const staticPaths = [
    { loc: `${origin}/`, priority: '1.0' },
    { loc: `${origin}/pricing`, priority: '0.9' },
    { loc: `${origin}/workspace`, priority: '0.8' },
    { loc: `${origin}/launch-kit`, priority: '0.8' },
    ...SOLUTIONS_CATALOG.map((s) => ({ loc: `${origin}/solutions/${s.slug}`, priority: '0.85' })),
    ...recentShareIds.slice(0, 25).map((id) => ({ loc: `${origin}/r/${escapeXml(id)}`, priority: '0.7' }))
  ];

  const entries = staticPaths
    .map(
      (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${nowIso}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
}

export function resolveRouteSeoMeta({ pathname, lang = 'en', origin, auditReport = null }) {
  const isAr = lang === 'ar';
  let title = isAr
    ? 'كشّاف AI (CitePulse) — فحص جاهزية الذكاء الاصطناعي والـSEO وأمان البريد + ملفات الإصلاح الفورية'
    : 'CitePulse — 360° AI-Search (GEO), Technical SEO & Email Revenue-Leak Scanner + 1-Click Fix Pack';
  let description = isAr
    ? 'افحص نطاقك حياً عبر 52 مؤشراً لظهور ChatGPT وPerplexity والـSEO التقني وشهادات TLS وسجلات SPF/DMARC وولّد ملفات الإصلاح الجاهزة خلال ثوانٍ.'
    : 'Audit how ChatGPT, Perplexity, Google crawlers, TLS scanners, and Outlook/Gmail gateways read your domain across 52 live signals — and deploy 1-click code & DNS fixes.';
  let ogImage = `${origin}/api/og/demo.svg`;
  let status = 200;
  let extraBodyProse = '';

  if (pathname === '/pricing') {
    title = isAr ? 'الأسعار والباقات — كشّاف AI (CitePulse)' : 'Pricing & Agency Plans — CitePulse 360° Domain Intelligence';
    description = isAr
      ? 'باقات مرنة للمؤسسين ووكالات التسويق والشركات مع ضمان استرداد تسرب الإيرادات وتقارير العلامة البيضاء.'
      : 'Start free or scale across 5 to 250+ domains with 1-Click Fix Packs, Competitor Battlecards, and Agency White-Label Pitch Scorecards.';
  } else if (pathname === '/launch-kit') {
    title = isAr ? 'مركز الإطلاق والتسويق الشامل — كشّاف AI' : 'Go-To-Market & Launch Command Center — CitePulse';
    description = isAr
      ? 'حزمة التسويق الجاهزة للإطلاق على Product Hunt وHacker News وLinkedIn وX وحملات المبيعات المباشرة.'
      : 'Ready-to-execute Product Hunt, Show HN, X/LinkedIn threads, B2B cold outreach playbooks, and $1M ARR growth model.';
  } else if (pathname === '/workspace') {
    title = isAr ? 'مساحة العمل ومراقبة النطاقات وعروض الوكالات — كشّاف AI' : 'Domain Watchlist & Agency Pitch Workspace — CitePulse';
  } else if (pathname.startsWith('/solutions/')) {
    const slug = pathname.slice('/solutions/'.length).split('/')[0];
    const sol = getSolutionBySlug(slug);
    if (!sol) {
      status = 404;
      title = isAr ? 'الصفحة غير موجودة (404) — كشّاف AI' : 'Solution Not Found (404) — CitePulse';
    } else {
      const locale = isAr ? sol.ar : sol.en;
      title = locale.title;
      description = locale.metaDescription;
      extraBodyProse = `<article class="ssr-seo-summary"><h1>${escapeXml(locale.heroHeading)}</h1><p>${escapeXml(locale.subtitle)}</p><ul>${locale.checklist.map((c) => `<li>${escapeXml(c)}</li>`).join('')}</ul></article>`;
    }
  } else if (pathname.startsWith('/r/') && auditReport) {
    title = `${auditReport.domain} scored ${auditReport.overallScore}/100 (${auditReport.grade}) — CitePulse Live Audit`;
    description = `Live 52-signal GEO, Technical SEO, TLS Security & Email DNS scorecard for ${auditReport.domain}. Passed ${auditReport.passedChecks}/${auditReport.totalChecks} checks.`;
    ogImage = `${origin}/api/og/${encodeURIComponent(auditReport.shareId)}.svg`;
  } else if (pathname.startsWith('/compare/')) {
    const pair = decodeURIComponent(pathname.slice('/compare/'.length));
    title = `${pair} — Head-to-Head GEO, SEO & Deliverability Battlecard | CitePulse`;
    description = `Side-by-side 52-signal AI-Search (GEO), Technical SEO, TLS, and SPF/DMARC benchmark comparison for ${pair}.`;
  }

  const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${origin}/#organization`,
        name: 'CitePulse',
        alternateName: 'كشّاف AI',
        url: origin
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${origin}/#software`,
        name: 'CitePulse',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: origin,
        description,
        offers: {
          '@type': 'AggregateOffer',
          lowPrice: '0',
          highPrice: '499',
          priceCurrency: 'USD',
          offerCount: '4'
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How does CitePulse measure AI-Search Readiness (GEO) and Revenue Leaks?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'CitePulse runs 52 live HTTP, HTML, JSON-LD, TLS 1.3, and recursive SPF/DMARC DNS checks in ~3 seconds and generates ready-to-deploy llms.txt, robots.txt, JSON-LD, security header, and DNS fixes.'
            }
          },
          {
            '@type': 'Question',
            name: 'هل يدعم كشّاف AI فحص المواقع العربية وتقارير العلامة البيضاء للوكالات؟',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'نعم، يدعم كشّاف AI الواجهة والتقارير التنفيذية باللغتين العربية (RTL) والإنجليزية (LTR) مع روابط عروض مخصصة لوكالات التسويق.'
            }
          }
        ]
      }
    ]
  };

  return {
    status,
    lang: isAr ? 'ar' : 'en',
    dir: isAr ? 'rtl' : 'ltr',
    title,
    description,
    canonicalUrl,
    ogImage,
    jsonLd,
    extraBodyProse
  };
}

export function injectSeoIntoHtmlTemplate(templateHtml, seoMeta, origin) {
  const headTags = [
    `<title>${escapeXml(seoMeta.title)}</title>`,
    `<meta name="description" content="${escapeXml(seoMeta.description)}" />`,
    `<link rel="canonical" href="${escapeXml(seoMeta.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="en" href="${escapeXml(seoMeta.canonicalUrl)}" />`,
    `<link rel="alternate" hreflang="ar" href="${escapeXml(seoMeta.canonicalUrl)}?lang=ar" />`,
    `<link rel="alternate" hreflang="x-default" href="${escapeXml(origin)}/" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CitePulse · كشّاف AI" />`,
    `<meta property="og:title" content="${escapeXml(seoMeta.title)}" />`,
    `<meta property="og:description" content="${escapeXml(seoMeta.description)}" />`,
    `<meta property="og:url" content="${escapeXml(seoMeta.canonicalUrl)}" />`,
    `<meta property="og:image" content="${escapeXml(seoMeta.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeXml(seoMeta.title)}" />`,
    `<meta name="twitter:description" content="${escapeXml(seoMeta.description)}" />`,
    `<meta name="twitter:image" content="${escapeXml(seoMeta.ogImage)}" />`,
    `<script type="application/ld+json">${JSON.stringify(seoMeta.jsonLd)}</script>`
  ].join('\n    ');

  let out = templateHtml
    .replace(/<html[^>]*>/i, `<html lang="${seoMeta.lang}" dir="${seoMeta.dir}">`)
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace('<!--SSR_SEO_HEAD-->', headTags);

  if (!out.includes(seoMeta.canonicalUrl)) {
    out = out.replace('</head>', `    ${headTags}\n  </head>`);
  }

  if (seoMeta.extraBodyProse) {
    out = out.replace('<!--SSR_SEO_BODY-->', seoMeta.extraBodyProse);
  }
  return out;
}
