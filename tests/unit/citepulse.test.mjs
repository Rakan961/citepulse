import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import http from 'node:http';
import test from 'node:test';
import {
  isBlockedIp,
  normalizeAndValidateTargetUrl
} from '../../server/security/ssrfGuard.js';
import {
  calculateRevenueImpact,
  computeLetterGrade,
  parseRobotsTxtForAiBots
} from '../../server/scanners/domainScanner.js';
import {
  verifyLemonSqueezySignature,
  verifyStripeSignature
} from '../../server/billing/billingRouter.js';
import { getSolutionBySlug, SOLUTIONS_CATALOG } from '../../server/data/solutionsCatalog.js';
import { renderLaunchKitForOrigin } from '../../server/data/gtmCatalog.js';
import { createApp } from '../../server.js';

test('SSRF Guard blocks loopback, RFC1918, cloud metadata, IPv6 local, and non-HTTP schemes', () => {
  assert.equal(isBlockedIp('127.0.0.1'), true);
  assert.equal(isBlockedIp('10.0.0.5'), true);
  assert.equal(isBlockedIp('172.16.10.1'), true);
  assert.equal(isBlockedIp('192.168.1.1'), true);
  assert.equal(isBlockedIp('169.254.169.254'), true);
  assert.equal(isBlockedIp('100.64.0.1'), true);
  assert.equal(isBlockedIp('::1'), true);
  assert.equal(isBlockedIp('::ffff:169.254.169.254'), true);
  assert.equal(isBlockedIp('fe80::1'), true);
  assert.equal(isBlockedIp('8.8.8.8'), false);
  assert.equal(isBlockedIp('1.1.1.1'), false);

  assert.throws(() => normalizeAndValidateTargetUrl('http://127.0.0.1/admin'), (err) => err.code === 'SSRF_BLOCKED');
  assert.throws(() => normalizeAndValidateTargetUrl('http://169.254.169.254/computeMetadata/v1/'), (err) => err.code === 'SSRF_BLOCKED');
  assert.throws(() => normalizeAndValidateTargetUrl('https://metadata.google.internal'), (err) => err.code === 'SSRF_BLOCKED');
  assert.throws(() => normalizeAndValidateTargetUrl('file:///etc/passwd'), (err) => err.code === 'SSRF_BLOCKED');
  assert.throws(() => normalizeAndValidateTargetUrl('https://example.com:8443/'), (err) => err.code === 'SSRF_BLOCKED');
  assert.throws(() => normalizeAndValidateTargetUrl(''), (err) => err.code === 'INVALID_TARGET');

  const valid = normalizeAndValidateTargetUrl('stripe.com');
  assert.equal(valid.hostname, 'stripe.com');
  assert.equal(valid.url, 'https://stripe.com/');
});

test('AI robots.txt parser accurately distinguishes specific bot rules from wildcards', () => {
  const sampleRobots = `
    User-agent: *
    Allow: /

    User-agent: GPTBot
    Disallow: /

    User-agent: OAI-SearchBot
    Allow: /

    User-agent: CCBot
    Disallow: /
  `;
  const matrix = parseRobotsTxtForAiBots(sampleRobots);
  assert.equal(matrix.length, 12);
  assert.equal(matrix.find((b) => b.bot === 'GPTBot').allowed, false);
  assert.equal(matrix.find((b) => b.bot === 'OAI-SearchBot').allowed, true);
  assert.equal(matrix.find((b) => b.bot === 'PerplexityBot').allowed, true);
  assert.equal(matrix.find((b) => b.bot === 'CCBot').allowed, false);
});

test('Revenue-leak calculator and grading produce deterministic metrics', () => {
  assert.equal(computeLetterGrade(94), 'A+');
  assert.equal(computeLetterGrade(78), 'B+');
  assert.equal(computeLetterGrade(35), 'F');

  const roi = calculateRevenueImpact({
    overallScore: 60,
    geoScore: 52,
    deliverabilityScore: 58,
    monthlyVisitors: 40000,
    monthlyOutboundEmails: 20000,
    avgDealValue: 3000,
    conversionRatePct: 1.5,
    planPriceMonthly: 199
  });
  assert.ok(roi.monthlyLostPipelineUsd > 0);
  assert.equal(roi.annualRecoverableArrUsd, roi.monthlyLostPipelineUsd * 12);
  assert.ok(roi.roiMultiple > 1);
});

test('Stripe and Lemon Squeezy HMAC-SHA256 webhook signature verifiers enforce cryptographic integrity', () => {
  const payload = Buffer.from(JSON.stringify({ id: 'evt_123', type: 'checkout.session.completed' }));
  const secret = 'whsec_unit_test_secret_2026';
  const ts = Math.floor(Date.now() / 1000);
  const stripeHmac = crypto.createHmac('sha256', secret).update(`${ts}.${payload.toString('utf8')}`).digest('hex');

  assert.equal(verifyStripeSignature(payload, `t=${ts},v1=${stripeHmac}`, secret), true);
  assert.equal(verifyStripeSignature(payload, `t=${ts - 900},v1=${stripeHmac}`, secret), false);
  assert.equal(verifyStripeSignature(payload, `t=${ts},v1=deadbeef`, secret), false);

  const lsHmac = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  assert.equal(verifyLemonSqueezySignature(payload, lsHmac, secret), true);
  assert.equal(verifyLemonSqueezySignature(payload, '00112233', secret), false);
});

test('Programmatic SEO catalog and GTM launch kit interpolate origins cleanly', () => {
  assert.ok(SOLUTIONS_CATALOG.length >= 8);
  assert.ok(getSolutionBySlug('llms-txt-generator-validator'));
  assert.equal(getSolutionBySlug('non-existent-slug'), null);

  const kit = renderLaunchKitForOrigin('https://citepulse-live.a.run.app');
  assert.ok(kit.productHunt.makerCommentEn.includes('https://citepulse-live.a.run.app'));
  assert.ok(!JSON.stringify(kit).includes('{{APP_URL}}'));
});

test('Express HTTP API & SSR SEO routes pass full integration contract checks', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Health check & security headers
    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(healthRes.headers.get('strict-transport-security')?.includes('max-age='));
    assert.equal(healthRes.headers.get('x-powered-by'), null);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.service, 'citepulse');

    // 2. Self-dogfooded GEO & SEO files
    const llmsRes = await fetch(`${base}/llms.txt`);
    assert.equal(llmsRes.status, 200);
    const llmsText = await llmsRes.text();
    assert.ok(llmsText.startsWith('# CitePulse'));

    const robotsRes = await fetch(`${base}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    assert.ok((await robotsRes.text()).includes('OAI-SearchBot'));

    const sitemapRes = await fetch(`${base}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    assert.ok((await sitemapRes.text()).includes('<urlset'));

    const badgeRes = await fetch(`${base}/api/badge/demo.svg`);
    assert.equal(badgeRes.status, 200);
    assert.ok(badgeRes.headers.get('content-type')?.includes('image/svg+xml'));
    assert.ok((await badgeRes.text()).includes('<svg'));

    // 3. SSRF rejection on /api/scan
    const ssrfRes = await fetch(`${base}/api/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' })
    });
    assert.equal(ssrfRes.status, 403);
    const ssrfBody = await ssrfRes.json();
    assert.equal(ssrfBody.error, 'SSRF_BLOCKED');

    // 4. Auth protection on /api/workspace/summary
    const wsRes = await fetch(`${base}/api/workspace/summary`);
    assert.equal(wsRes.status, 401);

    // 5. SSR HTML SEO & Arabic RTL ?lang=ar injection + 404 on unknown solution slug
    const homeArRes = await fetch(`${base}/?lang=ar`);
    assert.equal(homeArRes.status, 200);
    const homeArHtml = await homeArRes.text();
    assert.ok(homeArHtml.includes('lang="ar" dir="rtl"'));
    assert.ok(homeArHtml.includes('application/ld+json'));

    const solOk = await fetch(`${base}/solutions/llms-txt-generator-validator`);
    assert.equal(solOk.status, 200);

    const sol404 = await fetch(`${base}/solutions/unknown-invalid-solution-slug`);
    assert.equal(sol404.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
