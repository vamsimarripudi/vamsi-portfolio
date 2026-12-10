import test from 'node:test';
import assert from 'node:assert/strict';
import {createWorker,loadPortfolioHandler} from '../cloudflare/portfolio-worker.mjs';
import {resolvePortfolioRoute} from '../corner/src/unified-dispatch.mjs';
const base='https://portfolio-api-canary.example';
const env={PORTFOLIO_WORKER_ENABLED:'1'};
const request=(path,init)=>new Request(base+path,init);
test('migration starts closed; Corner is never presented as migrated',async()=>{
 const worker=createWorker();
 assert.equal((await worker.fetch(request('/api/cloudflare/health'),{})).status,200);
 assert.equal((await worker.fetch(request('/api/contact'),{})).status,503);
 const corner=await worker.fetch(request('/corner/api/posts'),env);
 assert.equal(corner.status,503);assert.equal((await corner.json()).code,'CORNER_NOT_MIGRATED');
});
test('actual route modules are statically resolvable including feedback aliases',async()=>{
 const paths=['/api/contact','/api/birthday','/api/track/auth/request','/api/track/auth/verify','/api/track/auth/session','/api/track/auth/logout','/api/track/enquiries','/api/track/metrics','/api/track/analytics','/api/track/ev-surveys','/api/track/cron/followups','/api/ev-survey','/api/website/events','/api/feedback','/api/track/feedback','/api/track/enquiries/VM-ENQ-2026-ABC123','/api/track/enquiries/VM-ENQ-2026-ABC123/actions','/api/track/enquiries/VM-ENQ-2026-ABC123/reply'];
 for(const path of paths)assert.equal(typeof await loadPortfolioHandler(resolvePortfolioRoute(path)),'function',path);
});
test('aliases, body, trusted IP and cookies pass through existing dispatcher',async()=>{
 const worker=createWorker({loadHandler:async()=>async(req,res)=>{
  assert.equal(req.query.view,'feedback-public');assert.deepEqual(req.body,{message:'test'});
  assert.equal(req.headers['x-forwarded-for'],'192.0.2.10');assert.equal(req.headers['x-vercel-forwarded-for'],undefined);
  res.setHeader('Set-Cookie',['a=1; HttpOnly; Secure','b=2; HttpOnly; Secure']);res.status(201).json({ok:true});
 }});
 const res=await worker.fetch(request('/api/feedback?view=feedback-private',{method:'POST',headers:{origin:'https://vamsimarripudi.me','content-type':'application/json','cf-connecting-ip':'192.0.2.10','x-forwarded-for':'198.51.100.9','x-vercel-forwarded-for':'198.51.100.9'},body:'{"message":"test"}'}),env);
 assert.equal(res.status,201);assert.equal(res.headers.getSetCookie().length,2);assert.equal(res.headers.get('cache-control'),'no-store');
});
test('untrusted origin, malformed body, size limit and unknown path fail closed',async()=>{
 let calls=0;const worker=createWorker({loadHandler:async()=>async()=>{calls++;}});
 const post=(origin,body)=>request('/api/contact',{method:'POST',headers:{origin,'content-type':'application/json'},body});
 assert.equal((await worker.fetch(post('https://outside.invalid','{}'),env)).status,403);
 assert.equal((await worker.fetch(post('https://vamsimarripudi.me','{'),env)).status,400);
 assert.equal((await worker.fetch(post('https://vamsimarripudi.me',JSON.stringify({big:'x'.repeat(300000)})),env)).status,413);
 assert.equal((await worker.fetch(request('/api/not-a-route'),env)).status,404);
 assert.equal(calls,0);
});
test('actual private session and cron reject unauthenticated requests without live DB',async()=>{
 const worker=createWorker();
 for(const path of ['/api/track/auth/session','/api/track/cron/followups']){
  const res=await worker.fetch(request(path),env);
  assert.equal(res.status,401,path);assert.match(res.headers.get('x-robots-tag'),/noindex/);
 }
});
