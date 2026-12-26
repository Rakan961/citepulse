// Operator only, no HTTP endpoint. Require independent confirmation in the merchant dashboard.
import { pathToFileURL } from 'node:url';
export function nextExpiry(start, cycle) {
  if (!['monthly','annual','annual_pass'].includes(cycle)) throw Error('Unexpected term');
  const date = new Date(start), day = date.getUTCDate();
  date.setUTCMonth(date.getUTCMonth() + (cycle === 'monthly' ? 1 : 12), 1);
  const end = new Date(date);
  end.setUTCMonth(end.getUTCMonth()+1,0);
  date.setUTCDate(Math.min(day,end.getUTCDate()));
  return date.toISOString();
}
export async function recordPayment(db, auth, receipt, now = new Date()) {
  const {order, transaction, amount, currency, confirmed} = receipt;
  if (confirmed !== 'RECEIVED_IN_MERCHANT_ACCOUNT' || !/^ord_[0-9]+_[a-f0-9]{6}$/.test(order)
    || !/^[A-Z0-9]{17}$/.test(transaction) || currency !== 'USD' || !Number.isSafeInteger(amount) || amount <= 0) throw Error('Invalid confirmation');
  const ref = db.collection('upgrade_intents').doc(order);
  const prior = (await ref.get()).data();
  if (!prior?.email) throw Error('Unknown order');
  const user = await auth.getUserByEmail(prior.email);
  if (!user.emailVerified || user.disabled) throw Error('Verified account required');
  const sub = db.collection('subscriptions').doc('paypal_'+order);
  const proof = db.collection('paypal_receipts').doc(transaction);
  return db.runTransaction(async tx=>{
    const row=(await tx.get(ref)).data();
    if (!row || row.email !== prior.email || (row.ownerId && row.ownerId !== user.uid)
      || row.status !== 'paypal_checkout_initiated' || row.preferredGateway !== 'paypal'
      || row.quotedAmountUsd !== amount || row.intentId !== order
      || !['pro','agency','enterprise','founding_annual'].includes(row.planId)) throw Error('Unmatched or processed order');
    const expiresAt=nextExpiry(now,row.billingCycle);
    const updatedAt=now.toISOString();
    tx.create(proof,{order,updatedAt});
    tx.create(sub,{ownerId:user.uid,planId:row.planId,gateway:'paypal',status:'active',autoRenew:false,updatedAt,expiresAt});
    tx.update(ref,{ownerId:user.uid,status:'paid',updatedAt,expiresAt});
    return expiresAt;
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {adminDb,adminAuth}=await import('../firebaseAdmin.js');
  const {readFileSync}=await import('node:fs');
  console.log(await recordPayment(adminDb,adminAuth,JSON.parse(readFileSync(0,'utf8'))));
}