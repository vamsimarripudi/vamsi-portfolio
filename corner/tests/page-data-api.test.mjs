// Contract tests for the JSON page API (/api/v1/pages/*) that a client-side
// renderer uses. The server HTML pages and the JSON read the same page-data
// functions, so these also check that both stay in step.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { passwordHash } from '../src/auth.mjs';
import { resolvePageRoute, createPageData } from '../src/page-data.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sleep=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));

test('page routes resolve to the right page-data function',()=>{
  assert.deepEqual(resolvePageRoute('/api/pages/home'),{fn:'home'});
  assert.deepEqual(resolvePageRoute('/api/pages/post/hello%20world'),{fn:'post',slug:'hello world'});
  assert.deepEqual(resolvePageRoute('/api/pages/moments'),{fn:'albums'});
  assert.deepEqual(resolvePageRoute('/api/pages/moments/summer'),{fn:'album',slug:'summer'});
  assert.deepEqual(resolvePageRoute('/api/pages/collections/reads'),{fn:'collection',slug:'reads'});
  assert.deepEqual(resolvePageRoute('/api/pages/admin/memories'),{admin:'memoriesStudio',name:'memories'});
  assert.deepEqual(resolvePageRoute('/api/pages/admin/insights'),{admin:'insightsReport',name:'insights'});
  assert.equal(resolvePageRoute('/api/pages/home/extra')?.invalid,true);
  assert.equal(resolvePageRoute('/api/pages/post/a/b')?.invalid,true);
  assert.equal(resolvePageRoute('/api/pages/admin/unknown')?.invalid,true);
  assert.equal(resolvePageRoute('/api/pages/admin/memories/x')?.invalid,true);
  assert.equal(resolvePageRoute('/api/pages/nope')?.invalid,true);
  assert.equal(resolvePageRoute('/api/pages/post/%E0%A4')?.invalid,true,'bad percent-encoding is rejected, not thrown');
  assert.equal(resolvePageRoute('/api/posts'),null);
});

test('optional features return 404 when their flag is off',()=>{
  const off={enabled:()=>false};
  const data=createPageData({store:{},journalSeries:{},languages:off,social:{},memories:off,v3:off,insights:off,wishes:off,samples:()=>[],publicSnapshot:()=>({items:[]}),postMedia:()=>[],eventCursor:()=>0});
  for(const call of [()=>data.search({}),()=>data.archive(),()=>data.guestbook(),()=>data.timeline({}),()=>data.albums(),()=>data.album('x'),()=>data.collections(),()=>data.collection('x'),()=>data.guestbookQueue({}),()=>data.memoriesStudio({}),()=>data.insightsReport({}),()=>data.languageStudio({}),()=>data.wishesStudio({})]){
    assert.throws(call,err=>err.status===404);
  }
  assert.throws(()=>data.category('latest'),err=>err.status===404,'Latest is the home page, not a category');
  assert.throws(()=>data.series('../etc'),err=>err.status===404);
});

test('page API end-to-end: public pages, owner studios, access checks and HTML parity',async t=>{
  const port=47400+Math.floor(Math.random()*500);
  const base=`http://127.0.0.1:${port}`;
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'corner-pages-'));
  const ADMIN_EMAIL='pages-owner@example.com',ADMIN_PASSWORD='a-safe-temporary-password-5678!';
  const child=spawn(process.execPath,['--no-warnings','src/server.mjs'],{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,
    DB_PATH:path.join(folder,'pages.sqlite'),DATA_DIR:folder,DEMO_CONTENT:'0',NODE_ENV:'development',PORT:String(port),HOST:'127.0.0.1',SITE_URL:base,
    ADMIN_EMAIL,ADMIN_PASSWORD_HASH:passwordHash(ADMIN_PASSWORD),SESSION_SECRET:crypto.randomBytes(32).toString('hex'),
    CORNER_V3_SEARCH:'1',CORNER_V3_GUESTBOOK:'1',CORNER_V3_MEMORIES:'1',CORNER_V3_INSIGHTS:'1',CORNER_V3_LANGUAGES:'1',CORNER_V3_WISHES:'1'}});
  child.stderr.on('data',d=>{const text=String(d);if(!text.includes('Warning:'))console.error('CHILD',text)});
  t.after(async()=>{child.kill('SIGTERM');await sleep(120);fs.rmSync(folder,{recursive:true,force:true})});
  let ready=false;for(let i=0;i<80;i++){try{if((await fetch(base+'/api/health')).ok){ready=true;break}}catch{}await sleep(80)}
  assert.equal(ready,true,'server ready');

  const call=async(uri,{method='GET',body,cookie}={})=>{
    const headers={Origin:base};if(cookie)headers.Cookie=cookie;if(body!==undefined)headers['Content-Type']='application/json';
    const res=await fetch(base+uri,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    const text=await res.text();let json=null;try{json=JSON.parse(text)}catch{}
    return {status:res.status,headers:res.headers,json,text};
  };

  // Empty site: the home page data is well-formed before anything is published.
  const empty=await call('/api/v1/pages/home');
  assert.equal(empty.status,200);
  assert.deepEqual(empty.json.data.posts,[]);
  assert.equal(empty.json.meta.page,'home');
  assert.ok('status' in empty.json.data&&'eventCursor' in empty.json.data&&Array.isArray(empty.json.data.upcoming));

  // Publish one post as the owner.
  const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({email:ADMIN_EMAIL,password:ADMIN_PASSWORD})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie').split(';')[0];
  const draft=await call('/api/admin/posts',{method:'POST',cookie,body:{title:'Page data check',body:'Rendered by the client from JSON.',type:'build',excerpt:'JSON first.',allowComments:true,tags:['json']}});
  assert.equal(draft.status,200,draft.text);
  const post=draft.json.data;
  assert.equal((await call('/api/admin/posts/'+post.id+'/publish',{method:'POST',cookie,body:{}})).status,200);

  // Home: JSON and HTML show the same post.
  const home=await call('/api/v1/pages/home');
  assert.equal(home.status,200);
  assert.equal(home.json.data.posts.length,1);
  assert.equal(home.json.data.posts[0].title,'Page data check');
  assert.ok(home.json.data.mediaByPost[post.id],'media map is keyed by post id');
  assert.equal(home.headers.get('content-type'),'application/json; charset=utf-8');
  assert.match((await call('/')).text,/Page data check/);

  // Only public post fields leave the server.
  const allowed=new Set(['id','slug','type','title','excerpt','body','emoji','category','tags','published_at','updated_at','featured','pinned','allow_comments','allow_reactions','milestone','version','created_at','series','seriesPart','seriesTitle','seriesSlug']);
  const detail=await call('/api/v1/pages/post/'+encodeURIComponent(post.slug));
  assert.equal(detail.status,200);
  const d=detail.json.data;
  assert.equal(d.post.title,'Page data check');
  for(const key of Object.keys(d.post))assert.ok(allowed.has(key)||key.startsWith('series'),'unexpected post field: '+key);
  assert.ok(Array.isArray(d.comments)&&Array.isArray(d.media)&&Array.isArray(d.related)&&Array.isArray(d.languages));
  assert.equal(typeof d.counts,'object');
  assert.match((await call('/post/'+encodeURIComponent(post.slug))).text,/Rendered by the client from JSON\./);

  // Missing post: same 404 for JSON and HTML.
  const missing=await call('/api/v1/pages/post/does-not-exist');
  assert.equal(missing.status,404);
  assert.equal(missing.json.error.code,'NOT_FOUND');
  assert.equal((await call('/post/does-not-exist')).status,404);

  // Categories match the HTML route: lowercase only, Latest is not a category.
  const builds=await call('/api/v1/pages/category/builds');
  assert.equal(builds.status,200);
  assert.equal(builds.json.data.active,'Builds');
  assert.ok(builds.json.data.posts.some(p=>p.id===post.id));
  assert.equal((await call('/api/v1/pages/category/latest')).status,404);
  assert.equal((await call('/api/v1/pages/category/Builds')).status,404);
  assert.equal((await call('/category/Builds')).status,404);

  // Legacy unversioned path works too.
  assert.equal((await call('/api/pages/home')).status,200);

  // Optional public pages.
  const search=await call('/api/v1/pages/search?q=Page');
  assert.equal(search.status,200);
  assert.equal(search.json.data.query.q,'Page');
  assert.ok(search.json.data.results.items.some(p=>p.slug===post.slug));
  assert.ok(Array.isArray(search.json.data.years));
  const archive=await call('/api/v1/pages/archive');
  assert.equal(archive.status,200);
  assert.ok(Array.isArray(archive.json.data.years));
  for(const [uri,key] of [['/api/v1/pages/timeline','items'],['/api/v1/pages/moments','albums'],['/api/v1/pages/collections','collections'],['/api/v1/pages/guestbook','notes'],['/api/v1/pages/now','status']]){
    const res=await call(uri);
    assert.equal(res.status,200,uri+' '+res.text);
    assert.ok(key in res.json.data,uri+' has '+key);
  }

  // Owner studios need the owner session and are never cached publicly.
  for(const name of ['guestbook','memories','insights','languages','wishes']){
    const anon=await call('/api/v1/pages/admin/'+name);
    assert.equal(anon.status,401,name+' requires sign-in');
    const owner=await call('/api/v1/pages/admin/'+name,{cookie});
    assert.equal(owner.status,200,name+' '+owner.text);
    assert.match(owner.headers.get('cache-control'),/private/);
  }
  const insights=await call('/api/v1/pages/admin/insights?days=30',{cookie});
  assert.equal(insights.json.data.report.window.days,30);
  const studio=(await call('/api/v1/pages/admin/memories',{cookie})).json.data;
  assert.ok(studio.publishedPosts.some(p=>p.id===post.id));
  for(const key of ['milestones','albums','collections','publishedImages','nowHistory'])assert.ok(key in studio,key);

  // Documented in the OpenAPI contract, with owner pages marked as needing a session.
  const contract=(await call('/api/v1/openapi.json')).json;
  assert.ok(contract.paths['/api/v1/pages/post/{slug}'].get);
  assert.deepEqual(contract.paths['/api/v1/pages/admin/memories'].get.security,[{ownerSession:[]}]);

  // Read-only and strict about unknown paths.
  assert.equal((await call('/api/v1/pages/home',{method:'POST',body:{}})).status,405);
  assert.equal((await call('/api/v1/pages/unknown')).status,404);
  assert.equal((await call('/api/v1/pages/admin/unknown',{cookie})).status,404);
});
