import test from 'node:test';
import assert from 'node:assert/strict';
import {recordPayment,nextExpiry} from '../../server/billing/manualPayPal.mjs';
test('manual confirmation, owner, amount, currency, replay and expiry',async()=>{
 const order='ord_123_abcdef';
 const receipt={order,transaction:'AAA12345678912345',amount:199,currency:'USD',confirmed:'RECEIVED_IN_MERCHANT_ACCOUNT'};
 const data=new Map();
 const intent={intentId:order,email:'user@example.org',preferredGateway:'paypal',quotedAmountUsd:199,planId:'agency',billingCycle:'monthly',status:'paypal_checkout_initiated',ownerId:'uid'};
 data.set('upgrade_intents/'+order,intent);
 const auth={getUserByEmail:async()=>({uid:'uid',emailVerified:true})};
 const db={collection:c=>({doc:id=>({key:c+'/'+id,get:async()=>({data:()=>data.get(c+'/'+id)})})}),
 runTransaction:async f=>f({get:r=>r.get(),create:(r,v)=>{if(data.has(r.key))throw Error('duplicate'); data.set(r.key,v)},update:(r,v)=>data.set(r.key,{...data.get(r.key),...v})})};
 const now=new Date('2026-01-31T00:00:00Z');
 for(const bad of [{confirmed:false},{amount:49},{currency:'EUR'},{transaction:''}])await assert.rejects(recordPayment(db,auth,{...receipt,...bad},now));
 await assert.rejects(recordPayment(db,{getUserByEmail:async()=>({uid:'other',emailVerified:true})},receipt,now));
 assert.equal(data.size,1);
 assert.equal(await recordPayment(db,auth,receipt,now),'2026-02-28T00:00:00.000Z');
 assert.equal(data.get('subscriptions/paypal_'+order).autoRenew,false);
 await assert.rejects(recordPayment(db,auth,receipt,now));
 const second='ord_456_abcdef';
 data.set('upgrade_intents/'+second,{...intent,intentId:second});
 await assert.rejects(recordPayment(db,auth,{...receipt,order:second},now));
 assert.equal(data.get('upgrade_intents/'+second).status,'paypal_checkout_initiated');
 assert.equal(nextExpiry('2028-02-29T00:00:00Z','annual_pass'),'2029-02-28T00:00:00.000Z');
});