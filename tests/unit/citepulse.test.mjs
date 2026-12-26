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
  buildPayPalCheckoutUrl,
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

test('PayPal checkout builder and Stripe/LemonSqueezy HMAC verifiers work accurately', () => {
  assert.equal(buildPayPalCheckoutUrl(49), 'https://paypal.me/RakanAbujouedeh/49USD');
  assert.equal(buildPayPalCheckoutUrl(199), 'https://paypal.me/RakanAbujouedeh/199USD');
  assert.equal(buildPayPalCheckoutUrl(499), 'https://paypal.me/RakanAbujouedeh/499USD');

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

  const kit = renderLaunchKitForOrigin('https://citepulse.cloud.run');
  assert.ok(kit.productHunt.makerCommentEn.includes('https://citepulse.cloud.run'));
  assert.ok(!JSON.stringify(kit).includes('{{APP_URL}}'));
});

test('Express HTTP API, PayPal checkout endpoint, & SSR SEO routes pass full integration contract checks', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${base}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');
    assert.equal(health.billingMode, 'live_paypal');

    const {adminDb}=await import('../../server/firebaseAdmin.js');
    const original=adminDb.collection;
    let saved;
    adminDb.collection = name => {
      assert.equal(name,'upgrade_intents');
      return {doc: id=>({set: async record=>{assert.equal(record.intentId,id);saved=record}})};
    };
    let checkoutRes;
    try {
      checkoutRes = await fetch(`${base}/api/billing/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        planId: 'agency',
        billingCycle: 'monthly',
        email: 'buyer@agency.com',
        companyDomain: 'agency.com',
        preferredGateway: 'paypal'
      })
    });
    } finally { adminDb.collection=original; }
    assert.equal(saved.status,'paypal_checkout_initiated');
    assert.equal(checkoutRes.status, 200);
    const checkoutData = await checkoutRes.json();
    assert.equal(checkoutData.mode, 'paypal_checkout');
    assert.equal(checkoutData.checkoutUrl, 'https://paypal.me/RakanAbujouedeh/199USD');

    const ssrfRes = await fetch(`${base}/api/scan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'http://169.254.169.254/latest/meta-data/' })
    });
    assert.equal(ssrfRes.status, 403);

    const wsRes = await fetch(`${base}/api/workspace/summary`);
    assert.equal(wsRes.status, 401);

    const sol404 = await fetch(`${base}/solutions/unknown-invalid-solution-slug`);
    assert.equal(sol404.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
