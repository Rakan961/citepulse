# Project: CitePulse (كشّاف AI — CitePulse)

**Product Positioning**: **360° AI-Search Readiness (GEO/AEO), Technical SEO, Web Security/TLS & Outbound Domain/Email (`DMARC`/`SPF`/`DKIM`/`BIMI`) Revenue-Leak Live Intelligence + 1-Click Auto-Fix Deployment Platform** (Bilingual English LTR + Arabic RTL).
- **English Tagline**: *"See how AI Answer Engines, Search Crawlers, Email Gateways, and Enterprise Buyers actually read your domain — and deploy the exact code & DNS fixes to stop revenue leaks in 60 seconds."*
- **Arabic Tagline**: *"اكتشف كيف تقرأ محركات الذكاء الاصطناعي ومحركات البحث وبوابات البريد ومشترو الشركات نطاقك فعلياً — وانشر ملفات الإصلاح البرمجية وإعدادات DNS الجاهزة لإيقاف نزيف المبيعات خلال 60 ثانية."*

---

## Architecture

### 1. System Topology & Runtime Contract (Google Cloud Starter Tier)
- **Single-Service Node.js 22 Full-Stack Application** (`/home/antigravity/server.js`, Express 4/5 on Node `v22.23.5`, **NO `Dockerfile`**, **NO `project.toml`**):
  - `"scripts": { "start": "node server.js", "build": "vite build", "test": "node --test tests/unit/*.test.mjs" }`
  - Listens on `const PORT = Number(process.env.PORT) || 8080;`
  - Binds `const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';` and logs `Server listening at http://localhost:${PORT}`.
- **Google Cloud Starter Tier Target**:
  - `PROJECT_ID`: `numeric-being-l3zd3` (`projectNumber: 208339461845`)
  - `ACCOUNT`: `rakan_loves@yahoo.com`
  - `CANONICAL REGION`: `us-west2`
  - `FIREBASE WEB APP ID` (reuse existing): `1:208339461845:web:eef47957da9e894841a45c`
  - `FIRESTORE DATABASE ID` (named Enterprise DB in `us-west2` with `--free-tier-limited`): `citepulse-db`
  - `CLOUD RUN SERVICE NAME`: `citepulse` (`--region=us-west2 --no-build --base-image=nodejs22 --run-upload --allow-unauthenticated --max=1 --no-cpu-boost --labels=managed-by=antigravity`)
  - `RECOMMENDED FREE .cloud.run DOMAINS` (for final user report ONLY — **NEVER** run `domain-mappings create`, `--domain`, or `--dry-run`): `citepulse.cloud.run` and `kashaaf-ai.cloud.run`.
- **Mandatory `gcloud` & PreToolUse Hook Invariants (Overnight Autonomous Safety)**:
  1. Never use `firebase` CLI; use `gcloud` / `gcloud alpha` exclusively.
  2. Always pass `--project="numeric-being-l3zd3" --billing-project="numeric-being-l3zd3" --quiet` on project-scoped `gcloud` commands (omit `--billing-project` ONLY on `gcloud projects`, `gcloud alpha express`, `gcloud resource-manager tags bindings list`, `gcloud services`, `gcloud organizations`, `gcloud billing`, `gcloud config`).
  3. **NEVER** run `gcloud services enable`, `gcloud services disable`, `gcloud ... delete`, `set-iam-policy`, `add-iam-policy-binding`, `services api-keys create`, `gcloud secrets ...`, or Starter Tier ToS prompts (triggers `PERMISSION_DENIED` or blocking `PreToolUse` `force_ask` hooks).
  4. **Firestore Rules Autonomous Hook Invariant (`firebase_rules_deploy_guard.py`)**: NEVER write literal `if true`, pure time gates (`request.time < ...`), or `request.auth == null` writes in `firestore.rules` (any of those drops the hook score `< 4` and triggers a blocking `force_ask` prompt!). Route all unauthenticated public scan/report reads & writes and pre-login lead/upgrade-intent submissions through Express `server.js` (`firebase-admin/firestore` with keyless Cloud Run ADC), and keep client `./firestore.rules` 100% authenticated (`request.auth != null`) with strict ownership, `isValidX` schema validation, `.size()` bounds on every string/list/map, immutability checks, zero ternaries (`? :`), and zero `\.`/`\-` regex escapes.
  5. **Independent Rules Audit Gate**: The builder authoring `firestore.rules` MUST NOT read `firebase_score_rules/SKILL.md`. A separate read-only subagent MUST score `./firestore.rules` `>= 4/5` (target `5/5`) using `/opt/antigravity/plugins/google-cloud-agy-remote-beta/skills/firebase_score_rules/SKILL.md` before `gcloud alpha firebase security-rules release "cloud.firestore/citepulse-db"`.
- **UI/UX Design & Copy Invariants**:
  1. **Vanilla CSS ONLY** (`src/styles/` CSS custom properties, tactile elevation, `Plus Jakarta Sans` + `IBM Plex Sans Arabic` + `JetBrains Mono` typography; **NO TailwindCSS**).
  2. **Zero Forbidden AI Clichés**: No purple-on-dark, no biscuit pills above `<h1>`, no CSS gradient headline words, no glowing neon colored borders, no grid-line backgrounds, no icon-stuffed bento grids, no 3+ nested cards, no untracked huge headings.
  3. **Zero Tech-Stack Callouts**: NEVER display "Powered by Firestore / Cloud Run / Firebase / Node.js" in user-facing UI copy (keep only standard functional `"Sign in with Google"` button text).
  4. **No Login Wall**: Render the full interactive URL scanner, Competitor Battlecard, Fix-Pack preview, and Revenue-Leak ROI Calculator immediately on `/`; trigger `signInWithPopup(auth, new GoogleAuthProvider())` only when saving to `/workspace`, claiming monitored domains, or configuring custom Agency Pitch banners.

### 2. Data Flow & Firestore Collections (`citepulse-db`)
1. `audits/{shareId}` (Server-written via `firebase-admin/firestore`, owner-readable via client SDK if `ownerId == request.auth.uid`, publicly served via `GET /api/reports/:shareId` and SSR `/r/:shareId`): stores full 4-pillar scan telemetry, 50+ signal checks, generated Fix-Pack artifacts, revenue-leak estimates, optional agency pitch metadata, `isPublic`, `ownerId`, `createdAt`.
2. `monitored_domains/{domainDocId}` (Client SDK authenticated CRUD inside `onAuthStateChanged` + server API `/api/workspace/domains`): stores user's saved domains (`ownerId == request.auth.uid`), `domain`, `targetCompetitor`, `alertFrequency` (`'daily' | 'weekly'`), `latestScore`, `latestGrade`, `latestShareId`, `agencyName`, `agencyCtaUrl`, `notes`, `createdAt`, `updatedAt`.
3. `pitch_links/{pitchId}` (Client SDK authenticated CRUD + server public lookup on `/r/:shareId?pitch=:pitchId`): stores agency white-label pitch metadata (`ownerId`, `shareId`, `prospectDomain`, `agencyName`, `agencyWebsite`, `ctaLabel`, `ctaUrl`, `customNote`, `createdAt`).
4. `upgrade_intents/{intentId}` (Server-written via `POST /api/billing/checkout` & `POST /api/leads`; `allow write: if false;` in `firestore.rules`, owner-readable when `ownerId == request.auth.uid`): records truthful buyer upgrade intents, waitlist/lead requests, selected tier (`pro`, `agency`, `enterprise`, `founding_annual`), billing cycle, email, company domain, preferred gateway (`stripe` | `lemonsqueezy`), and status (`pending_gateway_activation` | `checkout_session_created` | `lead_captured`) — never fabricating settled revenue!
5. `subscriptions/{subId}` (Server-written exclusively by cryptographically verified `/api/webhooks/stripe` and `/api/webhooks/lemonsqueezy`; `allow write: if false;`, owner-readable when `ownerId == request.auth.uid`).

---

## Feature Inventory

Every Survey & Mandate requirement is assigned to a specific Milestone (0 unassigned features).

| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| F1 | Deep Market Research, Competitor Gap Matrix, ICP & $1M ARR Model | Verified 2026 market sizing, competitor pricing/feature matrix, 3 ICP segments, $0/$49/$199/$499 pricing tiers, unit economics (~96.5% GM) & mathematical path-to-$1.02M ARR documented in `marketing/01-MARKET-RESEARCH-AND-1M-ARR-MODEL.md` | M2 | `ORIGINAL_REQUEST` §1, Survey 1 & 3 |
| F2 | Firebase Provisioning, Named Enterprise Firestore DB & Audited Security Rules | Reuse Web App `1:208339461845:web:eef47957da9e894841a45c` (`firebase-applet-config.json`), create named Enterprise DB `citepulse-db` in `us-west2` (`--free-tier-limited`), enable Google Auth (`http://localhost`), author `firebase-blueprint.json` & `firestore.rules`, score `>= 4/5` via separate read-only subagent, and release rules | M1 | `ORIGINAL_REQUEST` §3, Spec Miner 2 |
| F3 | Socket-Pinned SSRF & DNS-Rebinding Guard + Rate Limiter | Block loopback, RFC1918 private IPv4, CGNAT, link-local & GCP metadata (`169.254.0.0/16`, `metadata.google.internal`), IPv6 local/mapped ranges (`::1`, `fc00::/7`, `fe80::/10`, `::ffff:...`), non-80/443 ports, non-HTTP(S) schemes, unsafe redirects, >1.5MB streams, and enforce 4.5s timeouts + IP rate limits | M3 | Survey 1 & 3 |
| F4 | 4-Pillar 50+ Signal Deterministic Live Domain Scanner (`POST /api/scan`) | Parallel live telemetry (`<4s` + 10-min LRU cache + Firestore `audits/{shareId}` persistence): Pillar 1 GEO/AI Search (12 AI crawlers in `/robots.txt`, `/llms.txt` & `/llms-full.txt` v2.1, SSR prose density / SPA shell blindness, FAQ & JSON-LD `@graph`); Pillar 2 Technical SEO, Bilingual (`hreflang`/`dir`) & CRO; Pillar 3 Performance, `node:tls` X.509 & HTTP Security Headers; Pillar 4 Live `node:dns` Email Deliverability (`MX`, `SPF` <=10 recursive lookups, `DMARC` policy/alignment, 12 `DKIM` selectors + custom selector, `BIMI`, `MTA-STS`, `TLS-RPT`) | M3 | `ORIGINAL_REQUEST` §2, Survey 1 & 3 |
| F5 | Head-to-Head Competitor Battlecard API (`POST /api/compare`) | Parallel dual-domain live audit (`domainA` vs `domainB`) computing pillar-by-pillar winner deltas, critical vulnerability gaps, relative AI citation readiness, and shareable battle record persisted in Firestore | M3 | Survey 1 & 3 |
| F6 | 1-Click Auto-Generated Deployable Fix-Pack Engine | Synthesize domain-specific `llms.txt`, `llms-full.txt`, AI-optimized `robots.txt`, validated `<script type="application/ld+json">` `@graph`, Nginx/Vercel/Cloudflare/Express security header configs, and ready-to-paste DNS `SPF`/`DMARC`/`MTA-STS`/`TLS-RPT` TXT records from real crawled domain data | M3 | Survey 1 & 3 |
| F7 | Viral PLG Public Scorecards, Dynamic SVG Trust Badges & OG Cards | Public report API (`GET /api/reports/:shareId`, `GET /api/reports/recent`), embeddable dynamic SVG shield (`GET /api/badge/:shareId.svg`), dynamic social OG image (`GET /api/og/:shareId.svg`), and agency pitch overlay support | M3 | `ORIGINAL_REQUEST` §2, Survey 1 & 3 |
| F8 | Technical SEO, Dynamic SSR Meta/JSON-LD Injector & Self-Dogfooding Endpoints | Server-side route-specific `<title>`, `<meta name="description">`, `<link rel="canonical">`, `hreflang`, OpenGraph, Twitter Cards & JSON-LD injection on `/`, `/r/:shareId`, `/compare/:pair`, `/solutions/:slug`, `/pricing`, `/launch-kit`; plus `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/.well-known/security.txt`, `/sitemap.xml`, and security headers so CitePulse scores `90+/100 (A/A+)` on its own scanner | M3 | `ORIGINAL_REQUEST` §2, Survey 3 |
| F9 | Plug-and-Play Stripe + Lemon Squeezy Billing, Raw-Body HMAC Webhooks & Lead Capture | `GET /api/billing/status`, `POST /api/billing/checkout` (live Stripe/LemonSqueezy session redirect when env keys set; truthful Firestore `upgrade_intents` reservation when keys unset), raw-body HMAC-SHA256 verified `POST /api/webhooks/stripe` & `POST /api/webhooks/lemonsqueezy` updating `subscriptions`, and `POST /api/leads` waitlist/contact capture | M3 | `ORIGINAL_REQUEST` §2, Survey 3 |
| F10 | Flagship Bilingual (EN LTR + AR RTL) Zero-Login Vanilla CSS UI & Scorecard Experience | Responsive editorial Vanilla CSS interface (`?lang=ar` & instant header toggle switching `<html lang dir>`), zero-login hero scanner + 1-click presets + competitor mode, 4-pillar executive scorecard, 50+ check filterable table, Fix-Pack copy/download tabs, badge embed modal, and print-ready executive report (`@media print`) with zero tech-stack badges | M4 | `ORIGINAL_REQUEST` §2, Spec Miner 2 |
| F11 | Interactive Inbound AI + Outbound Email Dollar ($) Revenue-Leak & ROI Calculator | Interactive sliders (Monthly Visitors, Monthly Outbound Emails/Leads, Average Deal Size $, Visitor-to-Lead CVR %) pre-bound to the scanned domain's real GEO & Deliverability score deficits, computing Monthly Lost Pipeline ($), Annual Recoverable ARR ($), and Plan ROI Multiple | M4 | `ORIGINAL_REQUEST` §2, Survey 1 & 3 |
| F12 | Authenticated Workspace Dashboard, Watchlist & Agency Pitch Mode (`/workspace`) | Deferred Google Sign-In (`signInWithPopup` with `127.0.0.1 -> localhost` guard & `"Open in Browser to Sign In"` fallback), real-time Firestore `monitored_domains` watchlist (`onAuthStateChanged` + `where('ownerId', '==', uid)` + `handleFirestoreError`), historical scan comparisons, and custom Agency White-Label Pitch link generator (`pitch_links`) | M4 | `ORIGINAL_REQUEST` §2 & §3, Spec Miner 2 |
| F13 | Programmatic High-Intent SEO Landing Pages (`/solutions/:slug`) | 8+ bilingual B2B solution/use-case pages (e.g., `llms-txt-generator-validator`, `ai-search-geo-visibility-audit`, `outlook-550-5-7-515-dmarc-fix`, `spf-10-dns-lookup-limit-checker`, `agency-seo-geo-lead-gen-scorecards`, `mena-arabic-bilingual-seo-geo-audit`, `saas-security-headers-tls-audit`, `competitor-seo-geo-battlecard`) with tailored copy, FAQs, JSON-LD, and instant embedded scanner | M4 | `ORIGINAL_REQUEST` §2, Survey 3 |
| F14 | Complete Go-To-Market (GTM) & Sales Launch Markdown Suite (`marketing/`) | Actionable playbooks in `marketing/02..07.md`: Product Hunt & Maker comment, Show HN technical post, English & Arabic viral X/Twitter & LinkedIn threads, Reddit value-first posts, B2B cold email/DM sequences (EN + AR), 90-day SEO/GEO keyword roadmap, and 5-minute morning Stripe/LemonSqueezy activation checklist + structured `server/data/gtmCatalog.js` & `solutionsCatalog.js` | M2 | `ORIGINAL_REQUEST` §5, Survey 3 |
| F15 | Interactive Live `/launch-kit` Command Center & Pricing/Activation Flow (`/pricing`) | Live `/launch-kit` hub rendering all GTM campaigns with 1-click copy & automatic live-URL interpolation + 5-minute payment activation checklist; `/pricing` tier cards (`$0 / $49 / $199 / $499`) with Monthly/Annual toggle and live checkout / Founding Member Priority Upgrade Intent reservation modal | M4 | `ORIGINAL_REQUEST` §2 & §5 |
| F16 | Live Cloud Run Deployment (`us-west2`), Firebase Auth Domains, Browser Visual Audit & GitHub Repo (`Rakan961/citepulse`) | Deploy `--no-build --base-image=nodejs22` to Cloud Run (`citepulse` in `us-west2`), verify `Ready: True`, authorize all `.run.app` service URLs + `http://localhost` in Firebase Auth, visually verify live Cloud Run app via `browser` subagent (`Model: "flash"`, `Workspace: "inherit"`), push clean documented repo (excluding `node_modules/`, `.env*`, `.agents/`) to `Rakan961/citepulse`, and prepare 2 `.cloud.run` domain recommendations | M5 | `ORIGINAL_REQUEST` §3 & §4, Spec Miner 2 |

---

## Milestones

| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Cloud & Firebase Foundation, Package Scaffolding & Audited Firestore Rules | Initialize `package.json` (`"start": "node server.js"`, no `Dockerfile`), `.gitignore`, `.gcloudignore`, `vite.config.js`, `eslint.config.js`; provision `citepulse-db` (`us-west2`, `--free-tier-limited`), `firebase-applet-config.json` (`1:208339461845:web:eef47957da9e894841a45c`), Google Auth (`http://localhost`); author `firebase-blueprint.json` & `firestore.rules`; pass independent read-only subagent rules audit (`>= 4/5`) and release rules; write `server/firebaseAdmin.js` & `src/firebase.js`. | none | IN_PROGRESS (`4811a6bd4b281657f781d527583506c4`) |
| M2 | Market Research, $1M ARR Model & Complete Bilingual GTM Catalog (`marketing/` + `server/data/`) | Author Deliverable 1 & Deliverable 5 documentation suite in `marketing/01..07.md` + structured data catalogs `server/data/solutionsCatalog.js` (8+ bilingual programmatic SEO pages) and `server/data/gtmCatalog.js` (structured EN/AR GTM assets & 5-minute activation checklist). | none | IN_PROGRESS (`1919933b15c4f2ae8ee6f6f121037751`) |
| M3 | 360° Deterministic Audit Backend, SSRF Guard, Auto-Fix Engine, SSR SEO & Billing/Webhooks | Build `server.js`, `server/security/ssrfGuard.js`, `server/scanners/*` (4 pillars, 50+ live checks, Competitor Battlecard, Fix-Pack generator, Revenue-Leak math, LRU cache + Firestore `audits` persistence), `server/seo/*` (SSR meta/OG/JSON-LD injector, `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`, `/.well-known/security.txt`, SVG badges/OG cards), `server/billing/*` (Stripe + LemonSqueezy checkout & raw-body HMAC webhooks + Firestore `upgrade_intents` & `leads`), `/api/workspace/*`, and backend unit tests (`tests/unit/*.test.mjs`). | M1, M2 | PLANNED |
| M4 | Flagship Bilingual (EN/AR RTL) Vanilla CSS Frontend, Viral PLG Views, Workspace & `/launch-kit` | Build `index.html`, `src/**` (Vanilla CSS design system, EN/AR RTL i18n, zero-login scanner hero, 4-pillar scorecard, Fix-Pack tabs, print report, `/r/:shareId` viral scorecard + agency pitch banner, `/compare/:pair`, interactive Dollar ROI Calculator, `/solutions/:slug` pages, `/workspace` Firebase Google Sign-In + Firestore `monitored_domains` & `pitch_links`, `/pricing` checkout/reservation modal, `/launch-kit` command center), `public/**`, and `README.md`; verify `npm run build` + full-stack integration. | M1, M2, M3 | PLANNED |
| M5 | Live Cloud Run Production Deployment (`us-west2`), Auth Domains, Live Browser Audit & GitHub Push (`Rakan961`) | Verify `.gcloudignore` & build artifacts, deploy `citepulse` to Cloud Run (`us-west2`, `--no-build --base-image=nodejs22 --run-upload --allow-unauthenticated --max=1 --no-cpu-boost`), verify `Ready: True`, authorize all deployed `.run.app` URLs + `http://localhost` in Firebase Auth, inspect live Cloud Run URL via `browser` subagent (`Model: "flash"`, `Workspace: "inherit"`), push clean public repo `Rakan961/citepulse`, and write `DEPLOYMENT_VERIFICATION.md`. | M4 | PLANNED |
| M6 | Final Milestone: 100% E2E Suite Pass (Tiers 1–4) & Tier 5 Adversarial Coverage Hardening + Production Sync | Phase 1: Run & pass 100% of `TEST_READY.md` E2E tests sequentially across Tiers 1 → 2 → 3 → 4. Phase 2: Tier-5 white-box Challenger → Worker → Reviewer adversarial coverage hardening loop until zero gaps remain, re-deploying to Cloud Run & pushing to GitHub if any app files changed. | M5, `TEST_READY.md` | PLANNED |

*(Parallel Track)* **E2E Testing Track (`de8058402037d3aee0f76e4008230a60`)** — Status: `IN_PROGRESS`: Requirement-driven opaque-box test suite in `e2e/**` + `TEST_INFRA.md` + `TEST_READY.md` (Tiers 1–4, `>= 188` automated test cases using pure Node 22 built-ins, zero mutation of `package.json` or app code).

---

## Interface Contracts

Both the Implementation Track (`M1`–`M5`) and the opaque-box E2E Testing Track MUST conform strictly to these contracts:

### 1. Server Lifecycle, Module Format & Environment Contract
- **Unified Module Format**: `package.json` MUST declare `"type": "module"`. Every `.js` / `.mjs` / `.jsx` file across `server.js`, `server/**/*.js`, `src/**/*.{js,jsx}`, `vite.config.js`, and `tests/unit/*.test.mjs` MUST use standard ES Modules (`import` / `export`, never CommonJS `require` / `module.exports`).
- **Standard Dependencies (`package.json`)**:
  - `"dependencies"`: `"express"` (`^4.21.2`), `"compression"` (`^1.7.5`), `"cheerio"` (`^1.0.0`), `"firebase-admin"` (`^13.0.0`), `"firebase"` (`^11.1.0`), `"react"` (`^18.3.1`), `"react-dom"` (`^18.3.1`). (No headless browsers / Puppeteer / Playwright; no TailwindCSS).
  - `"devDependencies"`: `"vite"` (`^5.4.11` or `^6.0.0`), `"@vitejs/plugin-react"` (`^4.3.4`), plus optional `@firebase/eslint-plugin-security-rules` toolchain per `firebase_write_rules/SKILL.md`.
- **Start Command**: `PORT=<port> node server.js` (defaults to `8080`; binds `127.0.0.1` when `K_SERVICE` is unset, `0.0.0.0` when `K_SERVICE` is set; logs `Server listening at http://localhost:${PORT}`).
- **Health Endpoint**: `GET /api/health` → `200 OK` JSON:
  ```json
  {
    "status": "ok",
    "service": "citepulse",
    "version": "1.0.0",
    "region": "us-west2",
    "billingMode": "live_stripe" | "live_lemonsqueezy" | "priority_reservation",
    "timestamp": "2026-12-25T..."
  }
  ```
- **Optional Test/Offline Override Env Vars** (for deterministic hermetic E2E edge-case testing without mocking production logic — production logic always executes real sockets/DNS):
  - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_ANNUAL`, `STRIPE_PRICE_AGENCY_MONTHLY`, `STRIPE_PRICE_AGENCY_ANNUAL`, `STRIPE_PRICE_ENTERPRISE_MONTHLY`, `STRIPE_PRICE_FOUNDING_ANNUAL`
  - `LEMONSQUEEZY_API_KEY`, `LEMONSQUEEZY_STORE_ID`, `LEMONSQUEEZY_WEBHOOK_SECRET`, `LEMONSQUEEZY_VARIANT_PRO`, `LEMONSQUEEZY_VARIANT_AGENCY`, `LEMONSQUEEZY_VARIANT_ENTERPRISE`, `LEMONSQUEEZY_VARIANT_FOUNDING`
  - `RATE_LIMIT_MAX_PER_MIN` (optional integer override, default `30` per IP on `/api/scan` and `/api/compare`).

### 2. Core Domain Audit & Viral PLG REST API Contracts

#### `POST /api/scan`
- **Request JSON**:
  ```json
  {
    "url": "example.com",
    "dkimSelector": "google",
    "lang": "en",
    "monthlyVisitors": 25000,
    "avgDealValue": 2400,
    "conversionRatePct": 1.4
  }
  ```
  (`url` required string — accepts bare domain `example.com` or `https://example.com/path`; other fields optional with sensible defaults).
- **SSRF / Validation Error Responses**:
  - Missing/malformed domain → `400 Bad Request` `{ "error": "INVALID_TARGET", "message": "..." }`
  - Private/loopback/link-local/metadata IP or reserved internal host (`localhost`, `127.0.0.1`, `10.x.x.x`, `192.168.x.x`, `172.16-31.x.x`, `169.254.169.254`, `metadata.google.internal`, `::1`, `::ffff:169.254.169.254`, non-80/443 port, `file://`/`ftp://`) → `403 Forbidden` `{ "error": "SSRF_BLOCKED", "message": "..." }`
- **Success Response (`200 OK` JSON)**:
  ```json
  {
    "shareId": "cp_...",
    "shareUrl": "/r/cp_...",
    "badgeUrl": "/api/badge/cp_....svg",
    "domain": "example.com",
    "normalizedUrl": "https://example.com/",
    "scannedAt": "2026-12-25T...",
    "durationMs": 842,
    "cached": false,
    "overallScore": 78,
    "grade": "B+",
    "pillars": {
      "geo": { "score": 72, "weight": 0.30, "label": "AI-Search & Agentic Readiness (GEO/AEO)", "checks": [ /* >= 12 checks */ ] },
      "seo": { "score": 84, "weight": 0.25, "label": "Technical SEO, Bilingual & Conversion", "checks": [ /* >= 14 checks */ ] },
      "security": { "score": 81, "weight": 0.20, "label": "Security, Performance & TLS Posture", "checks": [ /* >= 12 checks */ ] },
      "deliverability": { "score": 76, "weight": 0.25, "label": "Outbound Email & DNS Authentication", "checks": [ /* >= 12 checks */ ] }
    },
    "totalChecks": 52,
    "passedChecks": 38,
    "warningChecks": 8,
    "failedChecks": 6,
    "aiCrawlerMatrix": [
      { "bot": "GPTBot", "vendor": "OpenAI", "purpose": "training", "allowed": true, "rule": "Implicit Allow" }
    ],
    "revenueImpact": {
      "monthlyVisitors": 25000,
      "avgDealValue": 2400,
      "conversionRatePct": 1.4,
      "monthlyLostPipelineUsd": 14200,
      "annualRecoverableArrUsd": 170400,
      "inboundAiLeakUsd": 108000,
      "outboundDeliverabilityLeakUsd": 62400
    },
    "fixPack": {
      "llmsTxt": "# Example Domain\n> ...",
      "llmsFullTxt": "# Example Domain — Full AI Context\n> ...",
      "robotsTxt": "User-agent: OAI-SearchBot\nAllow: /\n...",
      "jsonLd": "{\n  \"@context\": \"https://schema.org\",\n  \"@graph\": [...]\n}",
      "securityHeaders": {
        "nginx": "add_header Strict-Transport-Security ...",
        "vercelJson": "{\n  \"headers\": [...]\n}",
        "express": "res.setHeader('Strict-Transport-Security', ...)"
      },
      "dnsRecords": [
        { "type": "TXT", "host": "@", "value": "v=spf1 ...", "purpose": "SPF" },
        { "type": "TXT", "host": "_dmarc", "value": "v=DMARC1; p=quarantine; ...", "purpose": "DMARC" },
        { "type": "TXT", "host": "_smtp._tls", "value": "v=TLSRPTv1; ...", "purpose": "TLS-RPT" }
      ]
    },
    "topPriorities": [
      { "id": "missing_llms_txt", "pillar": "geo", "severity": "high", "title": "...", "impact": "...", "fixTab": "llmsTxt" }
    ]
  }
  ```
  - Every check item in `pillars.<key>.checks` has `{ "id": string, "title": string, "status": "pass" | "warn" | "fail", "value": string, "recommendation": string, "points": number, "maxPoints": number }`. Total checks across the 4 pillars MUST be `>= 50`.

#### `POST /api/compare`
- **Request JSON**: `{ "urlA": "example.com", "urlB": "iana.org" }` (validates both through `ssrfGuard`; rejects identical empty/invalid or SSRF targets with `400` / `403`).
- **Response (`200 OK` JSON)**:
  ```json
  {
    "pairSlug": "example.com-vs-iana.org",
    "compareUrl": "/compare/example.com-vs-iana.org",
    "winner": "example.com" | "iana.org" | "tie",
    "scoreDelta": 11,
    "reportA": { /* full scan object */ },
    "reportB": { /* full scan object */ },
    "pillarWinners": { "geo": "...", "seo": "...", "security": "...", "deliverability": "..." },
    "keyAdvantagesA": [ ... ],
    "keyAdvantagesB": [ ... ]
  }
  ```

#### `GET /api/reports/:shareId` & `GET /api/reports`
- `GET /api/reports/:shareId` → `200 OK` returning persisted scan report JSON from Firestore `audits/{shareId}` (with optional `?pitch=<pitchId>` attaching `agencyPitch` metadata if present), or `404 Not Found` `{ "error": "REPORT_NOT_FOUND" }`.
- `GET /api/reports` → `200 OK` `{ "reports": [ /* up to 20 recent public summaries */ ] }`.

#### `POST /api/roi/calculate` (Stateless & Deterministic Server-Verified ROI Endpoint + Client Real-Time Sync)
- **Request JSON**: `{ "overallScore": 62, "geoScore": 55, "deliverabilityScore": 60, "monthlyVisitors": 30000, "monthlyOutboundEmails": 15000, "avgDealValue": 3000, "conversionRatePct": 1.5, "planPriceMonthly": 199 }`
- **Response (`200 OK` JSON)**: `{ "monthlyLostPipelineUsd": number, "annualRecoverableArrUsd": number, "inboundAiLeakUsd": number, "outboundDeliverabilityLeakUsd": number, "roiMultiple": number, "paybackDays": number }`.

#### `GET /api/badge/:shareId.svg` & `GET /api/og/:shareId.svg`
- Returns `200 OK` with `Content-Type: image/svg+xml; charset=utf-8` and `Cache-Control: public, max-age=300`, containing valid `<svg ...>` markup displaying the audited domain, numeric score, and letter grade (or safe fallback `"CitePulse Verified"` badge if `shareId == "demo"` or domain slug).

### 3. Technical SEO, Programmatic Content & GTM API Contracts
- `GET /robots.txt` → `200 OK` (`text/plain`) containing `User-agent: *`, explicit `Allow: /` rules for `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `Disallow: /api/webhooks/`, and `Sitemap: <origin>/sitemap.xml`.
- `GET /llms.txt` & `GET /llms-full.txt` → `200 OK` (`text/plain; charset=utf-8`) following `llmstxt.org` v2.1 (`# CitePulse ...`, `> ...`, `## ...` markdown links).
- `GET /.well-known/security.txt` → `200 OK` (`text/plain`) RFC 9116 compliant `Contact:` & `Expires:`.
- `GET /sitemap.xml` → `200 OK` (`application/xml`) valid `<urlset>` containing `/`, `/pricing`, `/launch-kit`, all `/solutions/:slug` URLs, and recent public `/r/:shareId` URLs.
- `GET /api/solutions` & `GET /api/solutions/:slug` → returns all 8+ bilingual programmatic SEO solution entries (`404` on unknown `:slug`).
- `GET /api/launch-kit` → returns structured bilingual GTM launch kit sections (Product Hunt, Show HN, X/LinkedIn EN & AR threads, Reddit posts, B2B cold outreach sequences, 90-day SEO keyword roadmap, 5-minute Stripe/LemonSqueezy activation checklist).
- **SSR HTML Route Meta Injection**: `GET /`, `GET /pricing`, `GET /launch-kit`, `GET /solutions/:slug` (`200` for valid slug, `404` status with clean branded 404 HTML for invalid slug), `GET /r/:shareId`, `GET /compare/:pair`, and `GET /workspace` MUST return HTML containing server-rendered `<title>`, `<meta name="description">`, `<link rel="canonical">`, `<meta property="og:title">`, `<meta property="og:description">`, `<meta property="og:image">`, `<meta name="twitter:card">`, and `<script type="application/ld+json">`.

### 4. Plug-and-Play Billing, Webhooks, Leads & Authenticated Workspace Contracts
- `GET /api/billing/status` → `200 OK`:
  ```json
  {
    "stripeConfigured": false,
    "lemonSqueezyConfigured": false,
    "activeGateway": "priority_reservation",
    "plans": [
      { "id": "free", "name": "Free", "monthlyUsd": 0, "annualMonthlyUsd": 0 },
      { "id": "pro", "name": "Pro", "monthlyUsd": 49, "annualMonthlyUsd": 39 },
      { "id": "agency", "name": "Growth & Agency", "monthlyUsd": 199, "annualMonthlyUsd": 165 },
      { "id": "enterprise", "name": "Scale / Enterprise", "monthlyUsd": 499, "annualMonthlyUsd": 415 },
      { "id": "founding_annual", "name": "Founding Agency Annual Pass", "monthlyUsd": 499, "annualTotalUsd": 499, "oneTimeAnnual": true }
    ]
  }
  ```
- `POST /api/billing/checkout` → validates `{ "planId": "pro"|"agency"|"enterprise"|"founding_annual", "billingCycle": "monthly"|"annual", "email": "...", "companyDomain": "...", "preferredGateway": "stripe"|"lemonsqueezy" }` (`400` on invalid email or unknown `planId`):
  - When live gateway env vars are configured: creates live Stripe Checkout Session or Lemon Squeezy Checkout and returns `200 OK` `{ "mode": "live_redirect", "gateway": "stripe"|"lemonsqueezy", "checkoutUrl": "https://..." }`.
  - When keys are not yet configured: persists truthful upgrade intent in Firestore `upgrade_intents/{intentId}` and returns `200 OK` `{ "mode": "priority_reservation_recorded", "intentId": "...", "planId": "...", "billingCycle": "...", "quotedAmountUsd": ..., "message": "..." }`.
- `POST /api/webhooks/stripe` (mounted with `express.raw({ type: 'application/json' })` BEFORE `express.json()`):
  - Returns `503` `{ "error": "STRIPE_WEBHOOK_NOT_CONFIGURED" }` if `STRIPE_WEBHOOK_SECRET` is unset.
  - Returns `400` `{ "error": "INVALID_STRIPE_SIGNATURE" }` if `stripe-signature` header is missing, expired (`>300s` tolerance), or HMAC-SHA256 `t=...,v1=...` verification over raw request bytes fails.
  - Returns `200` `{ "received": true, "eventId": "...", "type": "..." }` and upserts `subscriptions/{subId}` in Firestore when signature is valid.
- `POST /api/webhooks/lemonsqueezy` (mounted with `express.raw({ type: 'application/json' })` BEFORE `express.json()`):
  - Returns `503` `{ "error": "LEMONSQUEEZY_WEBHOOK_NOT_CONFIGURED" }` if `LEMONSQUEEZY_WEBHOOK_SECRET` is unset.
  - Returns `401` `{ "error": "INVALID_LEMONSQUEEZY_SIGNATURE" }` if `x-signature` hex HMAC-SHA256 (`crypto.timingSafeEqual`) over raw bytes fails.
  - Returns `200` `{ "received": true, "eventName": "..." }` and upserts `subscriptions/{subId}` in Firestore when signature is valid.
- `POST /api/leads` → validates `{ "email": "...", "companyDomain": "...", "useCase": "...", "source": "...", "shareId": "..." }` (`400` on invalid email), persists to Firestore `upgrade_intents/{leadId}` (`status: "lead_captured"`), returns `201 Created` `{ "leadId": "...", "recorded": true }`.
- `GET /api/workspace/summary` & `POST /api/workspace/domains` & `POST /api/workspace/pitch-links`:
  - Requires `Authorization: Bearer <Firebase_ID_Token>` verified via `firebase-admin` `verifyIdToken`; returns `401 Unauthorized` `{ "error": "AUTH_REQUIRED" }` if missing or invalid!

### 5. Required Frontend Interactive DOM IDs (for Browser & E2E Verification)
- `#lang-toggle-btn` (switches English LTR ↔ العربية RTL, setting `document.documentElement.dir` to `"ltr"` or `"rtl"` and `lang` to `"en"` or `"ar"`)
- `#hero-domain-input`, `#hero-competitor-input`, `#compare-mode-toggle`, `#hero-scan-submit-btn`
- `#preset-domain-btn-0`, `#preset-domain-btn-1`, `#preset-domain-btn-2`
- `#scorecard-overall-score`, `#scorecard-grade`, `#share-report-btn`, `#embed-badge-btn`, `#print-report-btn`
- `#fixpack-tab-llms`, `#fixpack-tab-robots`, `#fixpack-tab-jsonld`, `#fixpack-tab-security`, `#fixpack-tab-dns`, `#fixpack-copy-btn`, `#fixpack-download-btn`
- `#roi-visitors-slider`, `#roi-deal-slider`, `#roi-cvr-slider`, `#roi-annual-recoverable-output`
- `#nav-pricing-link`, `#nav-solutions-link`, `#nav-workspace-link`, `#nav-launch-kit-link`
- `#billing-cycle-toggle`, `#checkout-btn-pro`, `#checkout-btn-agency`, `#checkout-btn-enterprise`, `#upgrade-intent-email-input`, `#upgrade-intent-submit-btn`
- `#google-signin-btn`

### 6. Internal ES Module Export Contracts (M1 ↔ M2 ↔ M3 ↔ M4)
- **`server/firebaseAdmin.js` (M1 → M3)**:
  - `export const firebaseConfig` (loaded from `./firebase-applet-config.json`)
  - `export const adminApp` (initialized `firebase-admin/app` singleton using ADC)
  - `export const adminDb` (`getFirestore(adminApp, firebaseConfig.firestoreDatabaseId)`)
  - `export const adminAuth` (`getAuth(adminApp)`)
  - `export async function verifyBearerToken(req)` (extracts `Authorization: Bearer <token>`, calls `adminAuth.verifyIdToken(token)`, returns decoded token `{ uid, email, name, picture, ... }` or `null` if missing/invalid)
  - `export function requireAuth(req, res, next)` (Express middleware attaching `req.user` or returning `401` `{ error: "AUTH_REQUIRED" }`)
- **`src/firebase.js` (M1 → M4)**:
  - `export const firebaseConfig` (imported from `../firebase-applet-config.json`)
  - `export const app`, `export const db`, `export const auth`, `export const googleProvider`
  - `export function ensureLocalhostRedirect()` (redirects `127.0.0.1` → `localhost` before popup auth)
  - `export async function signInWithGooglePopup()` (calls `signInWithPopup(auth, googleProvider)`)
  - `export function handleFirestoreError(error, operationType, path)` (logs & throws JSON-serialized `FirestoreErrorInfo` per `firebase_integration/references/web.md`)
- **`server/data/solutionsCatalog.js` (M2 → M3 & M4)**:
  - `export const SOLUTIONS_CATALOG` (array of `>= 8` objects: `{ slug, category, en: { title, metaDescription, heroHeading, subtitle, painPoints: [...], checklist: [...], faqs: [{ q, a }], sampleDomain }, ar: { title, metaDescription, heroHeading, subtitle, painPoints: [...], checklist: [...], faqs: [{ q, a }], sampleDomain } }`)
  - `export function getSolutionBySlug(slug)` (returns matching entry or `null`)
- **`server/data/gtmCatalog.js` (M2 → M3 & M4)**:
  - `export const GTM_LAUNCH_KIT` (structured object containing `{ marketSummary, pricingTiers, revenueModel1M, productHunt, showHn, socialThreadsEn, socialThreadsAr, redditPlaybook, coldOutreachEn, coldOutreachAr, seoKeywordRoadmap, fiveMinutePaymentChecklist }` with `{{APP_URL}}` placeholders dynamically replaceable with the active origin)
  - `export function renderLaunchKitForOrigin(origin)` (returns `GTM_LAUNCH_KIT` with `{{APP_URL}}` interpolated to `origin`)

---

## Code Layout

Exclusive file ownership per Milestone/Track (concurrent Workers under `Workspace: "inherit"` MUST NOT write outside their assigned paths):

```text
/home/antigravity/
├── PROJECT.md                    # Owned by Top-Level Project Orchestrator
├── TEST_INFRA.md                 # Owned by E2E Testing Orchestrator
├── TEST_READY.md                 # Owned by E2E Testing Orchestrator
├── package.json                  # Owned by M1
├── package-lock.json             # Owned by M1
├── vite.config.js                # Owned by M1
├── eslint.config.js              # Owned by M1
├── .gitignore                    # Owned by M1
├── .gcloudignore                 # Owned by M1
├── firebase-applet-config.json   # Owned by M1
├── firebase-blueprint.json       # Owned by M1
├── firestore.rules               # Owned by M1
├── server.js                     # Owned by M3
├── index.html                    # Owned by M4
├── README.md                     # Owned by M4
├── DEPLOYMENT_VERIFICATION.md    # Owned by M5
├── server/
│   ├── firebaseAdmin.js          # Owned by M1
│   ├── data/
│   │   ├── solutionsCatalog.js   # Owned by M2
│   │   └── gtmCatalog.js         # Owned by M2
│   ├── security/
│   │   └── ssrfGuard.js          # Owned by M3
│   ├── scanners/                 # Owned by M3
│   ├── seo/                      # Owned by M3
│   ├── billing/                  # Owned by M3
│   └── routes/                   # Owned by M3
├── src/
│   ├── firebase.js               # Owned by M1
│   ├── main.jsx                  # Owned by M4
│   ├── App.jsx                   # Owned by M4
│   ├── i18n/                     # Owned by M4
│   ├── styles/                   # Owned by M4 (Vanilla CSS ONLY — no Tailwind)
│   ├── components/               # Owned by M4
│   └── pages/                    # Owned by M4
├── public/                       # Owned by M4
├── marketing/                    # Owned by M2 (01..07 Markdown playbooks)
├── tests/
│   └── unit/                     # Owned by M3 (unit tests via node --test)
└── e2e/                          # Owned EXCLUSIVELY by E2E Testing Track (run_e2e.mjs + tier1..tier4, pure Node 22 built-ins)
```
