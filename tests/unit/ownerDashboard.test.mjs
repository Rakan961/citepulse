import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  isLikelyAutomatedBot,
  isOwnerDecodedToken
} from '../../server/ownerTelemetry.js';
import { OUTREACH_AGENCIES } from '../../server/data/outreachCatalog.js';
import { createApp } from '../../server.js';

test('Owner authorization checks verified owner emails and rejects non-owners or unverified tokens', () => {
  assert.equal(OUTREACH_AGENCIES.length, 68);
  assert.equal(isOwnerDecodedToken(null), false);
  assert.equal(isOwnerDecodedToken({ uid: 'u1', email: 'visitor@agency.com', email_verified: true }), false);
  assert.equal(isOwnerDecodedToken({ uid: 'u1', email: 'rakan_loves@yahoo.com', email_verified: false }), false);
  assert.equal(isOwnerDecodedToken({ uid: 'u1', email: 'rakan_loves@yahoo.com', email_verified: true }), true);
  assert.equal(isOwnerDecodedToken({ uid: 'u2', email: 'aifactory.global5@gmail.com', email_verified: true }), true);

  assert.equal(isLikelyAutomatedBot({ headers: { 'user-agent': 'Googlebot/2.1' } }), true);
  assert.equal(
    isLikelyAutomatedBot({
      headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0' }
    }),
    false
  );
});

test('Owner HTTP endpoints enforce 401 without bearer token and serve noindex on /owner', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const unauthSummary = await fetch(`${base}/api/owner/summary`);
    assert.equal(unauthSummary.status, 401);

    const unauthConfirm = await fetch(`${base}/api/owner/confirm-paypal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order: 'ord_123_abcdef', transaction: '1AB23456CD789012E', amount: 49 })
    });
    assert.equal(unauthConfirm.status, 401);

    const ownerHtml = await fetch(`${base}/owner?lang=ar`);
    assert.equal(ownerHtml.status, 200);
    assert.equal(ownerHtml.headers.get('x-robots-tag'), 'noindex, nofollow');

    const robotsRes = await fetch(`${base}/robots.txt`);
    const robotsTxt = await robotsRes.text();
    assert.ok(robotsTxt.includes('Disallow: /owner'));
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
