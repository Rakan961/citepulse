import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyCoverage,requireHome} from '../../server/scanners/coverage.js';

test('transport failure cannot create passes, penalties or a homepage score',()=>{
  assert.throws(()=>requireHome({statusCode:0}));
  requireHome({statusCode:200});
  const checks=['geo_llms_txt','geo_llms_links','geo_llms_full','geo_oai_searchbot','geo_perplexity_claude','geo_citation_coverage','seo_sitemap_xml','sec_security_txt','seo_title_tag'].map(id=>({id,points:4,maxPoints:8,status:'warn'}));
  const missing={statusCode:0};
  applyCoverage(checks,{robotsRes:missing,llmsRes:missing,llmsFullRes:missing,sitemapRes:missing,securityTxtRes:missing});
  assert.equal(checks.filter(c=>c.status==='unknown').length,8);
  assert.equal(checks.reduce((v,c)=>v+c.points,0),4);
  assert.equal(checks.reduce((v,c)=>v+c.maxPoints,0),8);
});
test('a real 404 stays scored',()=>{
  const c={id:'seo_sitemap_xml',status:'fail',maxPoints:9};
  applyCoverage([c],{sitemapRes:{statusCode:404}});
  assert.equal(c.status,'fail'); assert.equal(c.maxPoints,9);
});
test('PayPal checkout records only an intent and fails closed on storage errors',async()=>{
  // Run the actual route body with injected storage/auth and no network.
  const src=readFileSync(new URL('../../server/billing/billingRouter.js',import.meta.url),'utf8')
    .replace("import express from 'express';","const express={Router:()=>({get(){},post(path,fn){this[path]=fn}})};")
    .replace(/import .* from '..\/firebaseAdmin.js';/,"export const writes=[]; const verifyBearerToken=async()=>({uid:'fixture'}),adminDb={collection:name=>({doc:id=>({set:async row=>{if(row.companyDomain==='fail.test') throw Error();writes.push({name,id,row})}})})};")
    .replaceAll('process.env.', '({}).');
  const mod=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
  const checkout=mod.createBillingApiRouter()['/billing/checkout'];
  for(const [planId,billingCycle,amount] of [['pro','monthly',49],['agency','monthly',199],['founding_annual','annual',499],['agency','annual',1980],['enterprise','monthly',499]]){
    const res={status(n){this.n=n;return this},json(body){this.body=body}};
    const req={body:{planId,billingCycle,email:'fixture@example.org',preferredGateway:'paypal'},get:()=> 'example.org',protocol:'https'};
    await checkout(req,res);
    assert.equal(res.n,200);
    assert.equal(res.body.checkoutUrl,mod.DEFAULT_PAYPAL_ME_BASE+'/'+amount+'USD');
    assert.equal(res.body.paymentVerified,false); assert.equal(res.body.subscriptionActive,false);
    const {name,id,row}=mod.writes.at(-1);
    assert.equal(name,'upgrade_intents'); assert.equal(id,res.body.intentId);
    assert.equal(row.status,'paypal_checkout_initiated'); assert.equal(row.ownerId,'fixture');
    req.body.companyDomain='fail.test'; await checkout(req,res);
    assert.equal(res.n,503); assert.equal(res.body.checkoutUrl,undefined);
    req.body.email='invalid'; await checkout(req,res); assert.equal(res.n,400);
  }
  assert.equal(mod.writes.length,5);
});
