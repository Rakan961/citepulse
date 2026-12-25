# 5-Minute Live Payment Gateway Activation Guide (Stripe & Lemon Squeezy)

CitePulse ships with **complete, production-wired checkout and raw-body HMAC-SHA256 webhook handlers** in [`server/billing/billingRouter.js`](../server/billing/billingRouter.js).

Even **before** you add your Stripe or Lemon Squeezy API keys, **zero buyer leads are ever lost**:
- Whenever any visitor clicks **Activate Plan** or **Claim Founding Pass ($499/yr)** on `/pricing`, CitePulse validates their work email, company domain, and chosen tier and persists a verified record inside Firestore (`upgrade_intents/{intentId}` in `citepulse-db`).

---

## Option A: Activate Live Stripe Checkout & Webhooks (3 Minutes)

1. In your [Stripe Dashboard](https://dashboard.stripe.com/apikeys), copy your live `STRIPE_SECRET_KEY` (`sk_live_...`).
2. In **Developers → Webhooks**, add endpoint:
   - **Endpoint URL:** `https://<YOUR_CLOUD_RUN_URL>/api/webhooks/stripe`
   - **Events:** `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy the signing secret `STRIPE_WEBHOOK_SECRET` (`whsec_...`).
3. Upgrade your Google Cloud Starter Tier project to standard billing (for Secret Manager support) and attach `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` to Cloud Run (`--update-secrets`).
4. `GET /api/billing/status` and `GET /api/health` will automatically switch `"billingMode"` from `"priority_reservation"` to `"live_stripe"` with zero code edits!

## Option B: Activate Lemon Squeezy (Global Merchant of Record — Ideal for MENA & Global Tax Compliance)

1. Create a Store and Variants in Lemon Squeezy and copy `LEMONSQUEEZY_API_KEY` and `LEMONSQUEEZY_STORE_ID`.
2. Add a Webhook pointing to `https://<YOUR_CLOUD_RUN_URL>/api/webhooks/lemonsqueezy` with signing secret `LEMONSQUEEZY_WEBHOOK_SECRET` (verified via constant-time `crypto.timingSafeEqual` SHA-256 HMAC in `billingRouter.js`).
