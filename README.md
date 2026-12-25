# CitePulse (كشّاف AI)

**360° AI-Search Readiness (GEO/AEO), Technical SEO, Web Security/TLS & Outbound Email Deliverability (`SPF`/`DMARC`/`DKIM`) Revenue-Leak Live Scanner + 1-Click Auto-Fix Platform** *(Bilingual English LTR + Native Arabic RTL)*

---

## Key Capabilities

- **52-Signal Deterministic Live Domain Scanner (`POST /api/scan`):** Audits any public domain in ~2–3 seconds across 4 weighted pillars using pure Node.js 22 network primitives (`node:dns/promises`, `node:tls`, socket-pinned `http/https` with full SSRF & DNS-rebinding protection):
  1. **AI-Search & Agentic Readiness (GEO / AEO — 30%):** 12 AI crawler rules in `/robots.txt`, `/llms.txt` & `/llms-full.txt` v2.1 validation, zero-JS SSR prose density, and Schema.org `@graph` entity checks.
  2. **Technical SEO, Bilingual & Conversion (25%):** Canonical URLs, meta precision, heading hierarchy, `hreflang` (`en`/`ar`/`x-default`), OpenGraph, and `/sitemap.xml`.
  3. **Security, Performance & TLS Posture (20%):** Live port 443 TLS 1.3 handshake, X.509 expiry window, HSTS, CSP, clickjacking headers, TTFB speed, and RFC 9116 `/.well-known/security.txt`.
  4. **Outbound Email & DNS Authentication (25%):** MX redundancy, recursive RFC 7208 `SPF <= 10` DNS lookup counter, `_dmarc` quarantine/reject policy, 12-selector + custom `DKIM` discovery, `BIMI`, `MTA-STS`, and `TLS-RPT`.
- **1-Click Auto-Generated Fix Pack:** Synthesizes domain-specific `llms.txt`, `llms-full.txt`, AI-optimized `robots.txt`, Schema.org `@graph` JSON-LD, Nginx/Vercel/Express security header configs, and ready-to-paste `SPF`/`DMARC`/`TLS-RPT` DNS TXT records.
- **Head-to-Head Competitor Battlecards (`POST /api/compare` & `/compare/:pair`):** Side-by-side dual-domain benchmark across all 52 live checks.
- **Interactive Dollar ($) Revenue-Leak & ROI Calculator:** Quantifies monthly lost pipeline and annual recoverable ARR across inbound AI search and outbound email deliverability.
- **Viral PLG Scorecards, SVG Trust Shields & Agency White-Label Pitch Mode:** Shareable `/r/:shareId` scorecards, embeddable `/api/badge/:shareId.svg` badges, dynamic `/api/og/:shareId.svg` OpenGraph cards, and authenticated `/workspace` watchlist + custom agency pitch overlays.
- **Plug-and-Play Billing & Go-To-Market Engine:** Stripe & Lemon Squeezy checkout + raw-body HMAC-SHA256 webhooks (`/api/webhooks/stripe`, `/api/webhooks/lemonsqueezy`), Firestore `upgrade_intents` capture, 8 programmatic bilingual SEO pages (`/solutions/:slug`), and an interactive `/launch-kit` GTM command center.

## Quick Start

```bash
npm install
npm run build
npm test
npm start
```

The server listens on `PORT` (default `8080`) at `http://localhost:8080`.

## Go-To-Market & Revenue Playbooks

See [`marketing/`](./marketing/) for:
- [`01-MARKET-RESEARCH-AND-1M-ARR-MODEL.md`](./marketing/01-MARKET-RESEARCH-AND-1M-ARR-MODEL.md)
- [`02-PRODUCT-HUNT-AND-SHOW-HN-KIT.md`](./marketing/02-PRODUCT-HUNT-AND-SHOW-HN-KIT.md)
- [`03-VIRAL-SOCIAL-AND-B2B-COLD-OUTREACH-EN-AR.md`](./marketing/03-VIRAL-SOCIAL-AND-B2B-COLD-OUTREACH-EN-AR.md)
- [`04-FIVE-MINUTE-STRIPE-LEMONSQUEEZY-ACTIVATION.md`](./marketing/04-FIVE-MINUTE-STRIPE-LEMONSQUEEZY-ACTIVATION.md)
