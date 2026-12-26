import crypto from 'node:crypto';
import express from 'express';
import { adminDb, verifyBearerToken } from '../firebaseAdmin.js';

export const DEFAULT_PAYPAL_ME_BASE = 'https://paypal.me/RakanAbujouedeh';

export const BILLING_PLANS = [
  { id: 'free', name: 'Starter Audit', monthlyUsd: 0, annualMonthlyUsd: 0 },
  { id: 'pro', name: 'Pro Growth', monthlyUsd: 49, annualMonthlyUsd: 39 },
  { id: 'agency', name: 'Growth & Agency', monthlyUsd: 199, annualMonthlyUsd: 165 },
  { id: 'enterprise', name: 'Scale / Enterprise', monthlyUsd: 499, annualMonthlyUsd: 415 },
  { id: 'founding_annual', name: 'Founding Agency Annual Pass', monthlyUsd: 499, annualTotalUsd: 499, oneTimeAnnual: true }
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getPayPalMeBaseUrl() {
  return (process.env.PAYPAL_ME_URL || DEFAULT_PAYPAL_ME_BASE).replace(/\/$/, '');
}

export function buildPayPalCheckoutUrl(amountUsd) {
  const base = getPayPalMeBaseUrl();
  const cleanAmount = Math.max(1, Math.round(Number(amountUsd) || 49));
  return `${base}/${cleanAmount}USD`;
}

export function getBillingModeInfo() {
  const stripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);
  const lemonSqueezyConfigured = Boolean(process.env.LEMONSQUEEZY_API_KEY && process.env.LEMONSQUEEZY_STORE_ID);
  const paypalConfigured = Boolean(getPayPalMeBaseUrl());
  const activeGateway = stripeConfigured
    ? 'live_stripe'
    : lemonSqueezyConfigured
      ? 'live_lemonsqueezy'
      : paypalConfigured
        ? 'live_paypal'
        : 'priority_reservation';
  return {
    stripeConfigured,
    lemonSqueezyConfigured,
    paypalConfigured,
    paypalMeUrl: getPayPalMeBaseUrl(),
    activeGateway
  };
}

export function verifyStripeSignature(rawBuffer, sigHeader, secret, toleranceSec = 300) {
  if (!sigHeader || typeof sigHeader !== 'string' || !secret) return false;
  const parts = Object.fromEntries(
    sigHeader.split(',').map((kv) => {
      const idx = kv.indexOf('=');
      return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : ['', ''];
    })
  );
  const timestamp = Number(parts.t);
  const v1 = parts.v1;
  if (!Number.isFinite(timestamp) || !v1) return false;
  const ageSec = Math.abs(Math.floor(Date.now() / 1000) - timestamp);
  if (ageSec > toleranceSec) return false;

  const signedPayload = `${timestamp}.${rawBuffer.toString('utf8')}`;
  const expectedHex = crypto.createHmac('sha256', secret).update(signedPayload, 'utf8').digest('hex');
  const a = Buffer.from(v1, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyLemonSqueezySignature(rawBuffer, sigHeader, secret) {
  if (!sigHeader || typeof sigHeader !== 'string' || !secret) return false;
  const expectedHex = crypto.createHmac('sha256', secret).update(rawBuffer).digest('hex');
  const a = Buffer.from(sigHeader.trim(), 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createWebhookRouter() {
  const router = express.Router();

  router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(503).json({
        error: 'STRIPE_WEBHOOK_NOT_CONFIGURED',
        message: 'Set STRIPE_WEBHOOK_SECRET to process live Stripe webhook events.'
      });
    }
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body || {}));
    const sig = req.headers['stripe-signature'];
    if (!verifyStripeSignature(rawBody, sig, secret)) {
      return res.status(400).json({ error: 'INVALID_STRIPE_SIGNATURE' });
    }

    let event;
    try {
      event = JSON.parse(rawBody.toString('utf8'));
    } catch {
      return res.status(400).json({ error: 'INVALID_JSON_PAYLOAD' });
    }

    const obj = event?.data?.object || {};
    const subId = `stripe_${obj.subscription || obj.id || event.id || crypto.randomUUID()}`;
    await adminDb
      .collection('subscriptions')
      .doc(subId)
      .set(
        {
          gateway: 'stripe',
          eventId: event.id || '',
          eventType: event.type || 'unknown',
          planId: obj.metadata?.planId || 'pro',
          ownerId: obj.metadata?.ownerId || null,
          customerEmail: obj.customer_details?.email || obj.customer_email || '',
          status: obj.payment_status || obj.status || 'active',
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      )
      .catch(() => {});

    return res.status(200).json({ received: true, eventId: event.id || subId, type: event.type || 'unknown' });
  });

  router.post('/lemonsqueezy', express.raw({ type: 'application/json' }), async (req, res) => {
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(503).json({
        error: 'LEMONSQUEEZY_WEBHOOK_NOT_CONFIGURED',
        message: 'Set LEMONSQUEEZY_WEBHOOK_SECRET to process live Lemon Squeezy webhook events.'
      });
    }
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body || {}));
    const sig = req.headers['x-signature'];
    if (!verifyLemonSqueezySignature(rawBody, sig, secret)) {
      return res.status(401).json({ error: 'INVALID_LEMONSQUEEZY_SIGNATURE' });
    }

    let payload;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      return res.status(400).json({ error: 'INVALID_JSON_PAYLOAD' });
    }

    const eventName = payload?.meta?.event_name || 'order_created';
    const custom = payload?.meta?.custom_data || {};
    const subId = `ls_${payload?.data?.id || crypto.randomUUID()}`;
    await adminDb
      .collection('subscriptions')
      .doc(subId)
      .set(
        {
          gateway: 'lemonsqueezy',
          eventType: eventName,
          planId: custom.planId || 'agency',
          ownerId: custom.ownerId || null,
          customerEmail: payload?.data?.attributes?.user_email || '',
          status: payload?.data?.attributes?.status || 'active',
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      )
      .catch(() => {});

    return res.status(200).json({ received: true, eventName });
  });

  return router;
}

export function createBillingApiRouter() {
  const router = express.Router();

  router.get('/billing/status', (_req, res) => {
    const info = getBillingModeInfo();
    return res.json({
      ...info,
      plans: BILLING_PLANS
    });
  });

  router.post('/billing/checkout', async (req, res) => {
    const { planId, billingCycle = 'monthly', email = '', companyDomain = '', preferredGateway = 'paypal' } = req.body || {};
    const plan = BILLING_PLANS.find((p) => p.id === planId && p.id !== 'free');
    if (!plan) {
      return res.status(400).json({ error: 'INVALID_PLAN', message: 'Select a valid paid plan (pro, agency, enterprise, or founding_annual).' });
    }
    if (!EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Please provide a valid work email address.' });
    }

    const user = await verifyBearerToken(req);
    const cycle = billingCycle === 'annual' ? 'annual' : 'monthly';
    const quotedAmountUsd = plan.oneTimeAnnual
      ? plan.annualTotalUsd
      : cycle === 'annual'
        ? plan.annualMonthlyUsd * 12
        : plan.monthlyUsd;

    const origin = `${req.protocol}://${req.get('host')}`;

    // 1. Live Stripe Checkout Session when STRIPE_SECRET_KEY is configured and selected
    if (process.env.STRIPE_SECRET_KEY && preferredGateway === 'stripe') {
      try {
        const params = new URLSearchParams();
        params.set('mode', plan.oneTimeAnnual ? 'payment' : 'subscription');
        params.set('customer_email', String(email).trim());
        params.set('success_url', `${origin}/workspace?checkout=success&plan=${encodeURIComponent(plan.id)}`);
        params.set('cancel_url', `${origin}/pricing?checkout=cancelled`);
        params.set('metadata[planId]', plan.id);
        if (user?.uid) params.set('metadata[ownerId]', user.uid);
        params.set('line_items[0][quantity]', '1');
        params.set('line_items[0][price_data][currency]', 'usd');
        params.set('line_items[0][price_data][unit_amount]', String(quotedAmountUsd * 100));
        params.set('line_items[0][price_data][product_data][name]', `CitePulse ${plan.name} (${cycle})`);
        if (!plan.oneTimeAnnual) {
          params.set('line_items[0][price_data][recurring][interval]', cycle === 'annual' ? 'year' : 'month');
        }

        const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: params.toString()
        });
        const session = await stripeRes.json();
        if (stripeRes.ok && session.url) {
          return res.status(200).json({
            mode: 'live_redirect',
            gateway: 'stripe',
            checkoutUrl: session.url,
            sessionId: session.id
          });
        }
      } catch {
        // fall through
      }
    }

    // 2. Live PayPal Instant Checkout + Firestore Order Tracking
    const intentId = `ord_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const paypalCheckoutUrl = buildPayPalCheckoutUrl(quotedAmountUsd);
    const chosenGateway =
      preferredGateway === 'paypal'
        ? 'paypal'
        : preferredGateway === 'lemonsqueezy'
          ? 'lemonsqueezy'
          : 'stripe';

    const record = {
      intentId,
      planId: plan.id,
      planName: plan.name,
      billingCycle: plan.oneTimeAnnual ? 'annual_pass' : cycle,
      quotedAmountUsd,
      email: String(email).trim().toLowerCase(),
      companyDomain: String(companyDomain || '').trim().toLowerCase().slice(0, 253),
      preferredGateway: chosenGateway,
      paypalCheckoutUrl,
      ownerId: user?.uid || null,
      status: chosenGateway === 'paypal' ? 'paypal_checkout_initiated' : 'pending_gateway_activation',
      createdAt: new Date().toISOString()
    };

    try {
      await adminDb.collection('upgrade_intents').doc(intentId).set(record);
    } catch {
      return res.status(503).json({ error: 'ORDER_UNSAVED', message: 'Order not saved. Please retry later.' });
    }

    if (chosenGateway === 'paypal') {
      return res.status(200).json({
        mode: 'paypal_checkout',
        paymentVerified: false,
        subscriptionActive: false,
        gateway: 'paypal',
        intentId,
        planId: plan.id,
        planName: plan.name,
        billingCycle: record.billingCycle,
        quotedAmountUsd,
        checkoutUrl: paypalCheckoutUrl,
        message: `Order ${intentId} created for CitePulse ${plan.name} ($${quotedAmountUsd} USD). Awaiting payment and manual confirmation.`
      });
    }

    return res.status(200).json({
      mode: 'priority_reservation_recorded',
      intentId,
      planId: plan.id,
      billingCycle: record.billingCycle,
      quotedAmountUsd,
      checkoutUrl: paypalCheckoutUrl,
      message: `Your reservation for CitePulse ${plan.name} ($${quotedAmountUsd} USD) is recorded — or pay for manual verification right now via PayPal.`
    });
  });

  router.post('/leads', async (req, res) => {
    const { email = '', companyDomain = '', useCase = 'general', source = 'landing', shareId = '' } = req.body || {};
    if (!EMAIL_RE.test(String(email).trim())) {
      return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Please enter a valid email address.' });
    }
    const user = await verifyBearerToken(req);
    const leadId = `lead_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const doc = {
      intentId: leadId,
      email: String(email).trim().toLowerCase(),
      companyDomain: String(companyDomain || '').trim().toLowerCase().slice(0, 253),
      planId: String(useCase || 'lead').slice(0, 40),
      source: String(source || 'landing').slice(0, 48),
      shareId: String(shareId || '').slice(0, 64),
      ownerId: user?.uid || null,
      status: 'lead_captured',
      createdAt: new Date().toISOString()
    };
    await adminDb.collection('upgrade_intents').doc(leadId).set(doc).catch(() => {});
    return res.status(201).json({ leadId, recorded: true });
  });

  return router;
}
