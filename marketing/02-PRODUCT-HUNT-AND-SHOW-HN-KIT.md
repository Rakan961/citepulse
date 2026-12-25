# CitePulse (كشّاف AI) — Product Hunt, Hacker News (Show HN) & Reddit Launch Kit

## 1. Product Hunt Launch Package

- **Product Name:** CitePulse (كشّاف AI)
- **Tagline (60 chars):** Audit AI-Search (GEO), SEO & Email DNS — deploy fixes in 60s
- **Topics:** Artificial Intelligence, SEO, SaaS, Developer Tools, Marketing Automation
- **First Offer for PH Community:** `FOUNDING499` — Founding Agency Annual Pass ($499/yr instead of $2,388/yr for full 50-domain White-Label Agency Pitch Mode).

### Maker First Comment (Ready to Copy & Paste)
> Hey Product Hunt! 👋
>
> We built **CitePulse** after watching dozens of SaaS teams and agencies bleed pipeline from two invisible technical failures at the exact same time:
>
> 1. **Inbound AI Search Blindness (GEO/AEO):** Buyers now ask ChatGPT, Claude, and Perplexity to shortlist vendors. Yet 73% of sites block AI search crawlers in legacy `robots.txt`, lack `/llms.txt`, or serve empty JS shells with broken JSON-LD.
> 2. **Outbound Email Rejections:** Microsoft Outlook (`550 5.7.515`), Gmail, and Yahoo silently quarantine domains with `p=none` DMARC or `>10` nested SPF DNS lookups.
>
> Instead of charging $300+/mo across 4 disconnected tools just to show red warnings, **CitePulse audits 52 live HTTP, TLS 1.3, and recursive DNS signals in ~3 seconds (zero login wall)** and writes the exact **1-Click Fix Pack** from your live crawl:
> - Production `llms.txt` & `llms-full.txt` (v2.1 compliant)
> - AI-citation optimized `robots.txt` & validated Schema.org `@graph` JSON-LD
> - Nginx / Vercel / Express security header snippets
> - Hardened `SPF`, `DMARC`, and `TLS-RPT` DNS TXT records
> - Full English (LTR) + Native Arabic (RTL) scorecards & White-Label Agency Pitch Links
>
> Scan your domain free right now (no signup gate) and drop your letter grade below — I’ll personally review your Fix Pack! 🚀

---

## 2. Hacker News (`Show HN`) Technical Post

**Title:** `Show HN: CitePulse – Live 52-signal GEO (llms.txt), TLS 1.3, and recursive SPF/DMARC scanner`

**Body:**
> Hi HN,
>
> I built CitePulse, a fast zero-login domain diagnostic engine using pure Node.js 22 socket and DNS primitives (`node:dns/promises`, `node:tls`, socket-pinned `http/https` with DNS-rebinding SSRF protection — zero headless Chromium bloat).
>
> In ~2–3 seconds per domain, it executes 52 deterministic checks across 4 pillars:
> 1. **AI-Search / GEO:** Parses `/robots.txt` across 12 AI crawlers (separating citation bots like `OAI-SearchBot` / `PerplexityBot` from bulk dataset scrapers), validates `/llms.txt` & `/llms-full.txt`, measures SSR zero-JS prose density, and inspects JSON-LD `@graph` entities.
> 2. **Technical SEO & Bilingual Semantics:** Canonical tags, OpenGraph, `hreflang` en/ar reciprocity, RTL/LTR attributes, and heading structure.
> 3. **Transport & Security Headers:** Direct `node:tls` handshake on port 443 inspecting X.509 expiry/protocol/cipher, HSTS, CSP, framing protection, and RFC 9116 `/.well-known/security.txt`.
> 4. **Email Authentication DNS:** Recursive RFC 7208 SPF lookup resolution (catching >10 lookup PermErrors), `_dmarc` policy/alignment, 12-selector DKIM probing, BIMI, `_mta-sts`, and `_smtp._tls`.
>
> Every scan synthesizes copy-pasteable remediation artifacts (`llms.txt`, `robots.txt`, JSON-LD, Nginx/Vercel headers, DNS TXT records) directly from the crawled site, plus a side-by-side Competitor Battlecard mode.
>
> Would love technical feedback on additional DNS/TLS or GEO edge cases to add!

---

## 3. Reddit Value-First Community Playbooks

### `r/SaaS` & `r/Entrepreneur`
- **Title:** *We audited 100 B2B domains for AI search (`llms.txt` / `OAI-SearchBot`) + Outlook 550 DMARC rules — 78% failed at least one. Here’s the exact checklist (plus a free live checker).*
- **Strategy:** Share the full 7-point remediation checklist inside the Reddit post body first (giving 100% standalone value), then include the zero-login live scanner link at the bottom for founders who want auto-generated `llms.txt` and `SPF/DMARC` records.

### `r/SEO` & `r/agency`
- **Title:** *How agencies are using live GEO (`llms.txt` + AI crawler) + DMARC Revenue-Leak Battlecards to close $3k–$5k/mo technical retainers*
- **Strategy:** Walk through the exact 60-second workflow: scan prospect domain + top competitor, generate White-Label Agency Pitch Link with Calendly CTA, and send live interactive proof instead of generic cold pitches.
