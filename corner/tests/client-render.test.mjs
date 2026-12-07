// Client-side rendering: the browser draws pages from /api/v1/pages/* JSON with
// the same templates as the server. These tests check that
//  - the template modules sent to the browser are browser-safe and self-contained,
//  - JSON rendered with page-views.mjs equals the server-built page, for every page,
//  - CORNER_CLIENT_RENDER=1 sends a head-only shell with the page JSON and script list,
//  - ?ssr=1 and the module allow-list behave.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { passwordHash } from '../src/auth.mjs';
import { renderPageHtml, PAGE_VIEWS, withBasePath, pageApiPath } from '../src/page-views.mjs';
import { toClientShell, scriptJson } from '../src/client-shell.mjs';
import { CLIENT_ENV_FLAGS } from '../src/runtime.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sleep=(ms)=>new Promise(resolve=>setTimeout(resolve,ms));
const CLIENT_MODULES=['runtime','domain-shared','page-views','ui','studio-ui','journal-series-ui','v3-ui','v3-memories-ui','v3-insights-ui','v3-languages-ui','v3-wishes-ui'];
const FLAGS={CORNER_V3_SEARCH:'1',CORNER_V3_GUESTBOOK:'1',CORNER_V3_MEMORIES:'1',CORNER_V3_INSIGHTS:'1',CORNER_V3_LANGUAGES:'1',CORNER_V3_WISHES:'1'};

test('browser modules import only each other and never touch Node.js',()=>{
  const serverList=fs.readFileSync(path.join(root,'src/server.mjs'),'utf8').match(/const CLIENT_MODULES=new Set\(\[([^\]]+)\]\)/);
  assert.ok(serverList,'server.mjs declares CLIENT_MODULES');
  assert.deepEqual(serverList[1].split(',').map(x=>x.trim().replace(/'/g,'')).sort(),[...CLIENT_MODULES].sort(),'test and server allow-lists match');
  const flagsUsed=new Set();
  for(const name of CLIENT_MODULES){
    const source=fs.readFileSync(path.join(root,'src',name+'.mjs'),'utf8');
    for(const [,spec] of source.matchAll(/^\s*import\s[^;]*?from\s*['"]([^'"]+)['"]/gm)){
      assert.match(spec,/^\.\/[a-z0-9-]+\.mjs$/,name+' imports a relative module: '+spec);
      assert.ok(CLIENT_MODULES.includes(spec.slice(2,-4)),name+' imports '+spec+', which is not served to the browser');
    }
    assert.doesNotMatch(source,/\bnode:|\brequire\(|\bBuffer\b/,name+' must not use Node.js APIs');
    if(name!=='runtime')assert.doesNotMatch(source,/process\.env/,name+' must read flags through runtime.mjs');
    for(const [,flag] of source.matchAll(/\benv(?:\.|\[['"])([A-Z0-9_]+)/g))flagsUsed.add(flag);
  }
  for(const flag of flagsUsed)assert.ok(CLIENT_ENV_FLAGS.includes(flag),'flag '+flag+' is read by a template but not sent to the browser');
});

test('client shell keeps the head, lists scripts in order and escapes the JSON',()=>{
  const html='<!doctype html><html><head><title>T</title><script>window.__CORNER__={}</script><script src="/a.js" defer></script></head><body class="x"><a class="skip-link" href="#content">Skip</a><main>Hi</main><script type="module" src="/m.js"></script><script src="/b.js" defer></script></body></html>';
  const shell=toClientShell(html,{page:'home',data:{text:'</script><b>&'},api:'/api/v1/pages/home',runtime:{},basePath:'',fallbackUrl:'/?ssr=1'});
  assert.match(shell,/<title>T<\/title>/);
  assert.match(shell,/window\.__CORNER__=\{\}/,'inline state stays in the head');
  assert.doesNotMatch(shell,/<main>/,'body content is not sent');
  assert.doesNotMatch(shell,/src="\/a\.js"|src="\/b\.js"|src="\/m\.js"/,'page scripts are moved into the boot data');
  assert.match(shell,/<body class="x">/,'body attributes are kept');
  assert.doesNotMatch(shell,/<\/script><b>/,'page data cannot close the script element');
  const boot=JSON.parse(shell.match(/<script type="application\/json" id="corner-boot">(.*?)<\/script>/s)[1]);
  assert.deepEqual(boot.scripts,[{src:'/a.js',module:false},{src:'/m.js',module:true},{src:'/b.js',module:false}]);
  assert.equal(boot.data.text,'</script><b>&');
  assert.equal(toClientShell('<p>fragment</p>',{fallbackUrl:'/'}),'<p>fragment</p>','non-documents are left alone');
  assert.equal(JSON.parse(scriptJson(' ')),' ');
  assert.equal(withBasePath('<a href="/x"><img src="//cdn/y"><script src="/website-analytics.js">','/corner'),'<a href="/corner/x"><img src="//cdn/y"><script src="/website-analytics.js">');
  assert.equal(pageApiPath('/'),'/api/v1/pages/home');
  assert.equal(pageApiPath('/admin/v3/memories'),'/api/v1/pages/admin/memories');
  assert.equal(pageApiPath('/moments/summer'),'/api/v1/pages/moments/summer');
});

async function startServer(t,extraEnv){
  const port=48000+Math.floor(Math.random()*900);
  const base=`http://127.0.0.1:${port}`;
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'corner-client-'));
  const ADMIN_EMAIL='client-owner@example.com',ADMIN_PASSWORD='a-safe-temporary-password-9012!';
  const child=spawn(process.execPath,['--no-warnings','src/server.mjs'],{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,
    DB_PATH:path.join(folder,'client.sqlite'),DATA_DIR:folder,DEMO_CONTENT:'0',NODE_ENV:'development',PORT:String(port),HOST:'127.0.0.1',SITE_URL:base,
    ADMIN_EMAIL,ADMIN_PASSWORD_HASH:passwordHash(ADMIN_PASSWORD),SESSION_SECRET:crypto.randomBytes(32).toString('hex'),...FLAGS,...extraEnv}});
  let stderr='',exited=null;
  child.stderr.on('data',d=>{stderr+=String(d)});
  child.on('exit',code=>{exited=code});
  t.after(async()=>{child.kill('SIGTERM');await sleep(250);try{fs.rmSync(folder,{recursive:true,force:true})}catch{}});
  let ready=false;for(let i=0;i<200&&exited===null;i++){try{if((await fetch(base+'/api/health')).ok){ready=true;break}}catch{}await sleep(100)}
  assert.equal(ready,true,'server ready (exit code '+exited+')\n'+stderr.slice(-2000));
  const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify({email:ADMIN_EMAIL,password:ADMIN_PASSWORD})});
  assert.equal(login.status,200);
  const cookie=login.headers.get('set-cookie').split(';')[0];
  const call=async(uri,{method='GET',body,auth=false}={})=>{
    const headers={Origin:base};if(auth)headers.Cookie=cookie;if(body!==undefined)headers['Content-Type']='application/json';
    const res=await fetch(base+uri,{method,headers,body:body===undefined?undefined:JSON.stringify(body)});
    const text=await res.text();let json=null;try{json=JSON.parse(text)}catch{}
    return {status:res.status,headers:res.headers,text,json};
  };
  const draft=await call('/api/admin/posts',{method:'POST',auth:true,body:{title:'Drawn in the browser',body:'Same templates, same output.',type:'journal',excerpt:'Client render.',allowComments:true,tags:['client']}});
  assert.equal(draft.status,200,draft.text);
  assert.equal((await call('/api/admin/posts/'+draft.json.data.id+'/publish',{method:'POST',auth:true,body:{}})).status,200);
  return {base,call,post:draft.json.data};
}

// Every page: path, page-view name, whether it needs the owner session.
const PAGES=[['/','home'],['/category/journal','category'],['/now','now'],['/search?q=browser','search'],['/archive','archive'],['/timeline','timeline'],['/moments','albums'],['/collections','collections'],['/guestbook','guestbook'],
  ['/admin/v3/guestbook','admin/guestbook',true],['/admin/v3/memories','admin/memories',true],['/admin/v3/insights?days=30','admin/insights',true],['/admin/v3/languages','admin/languages',true],['/admin/v3/wishes','admin/wishes',true]];

test('JSON rendered by page-views.mjs matches the server-built page for every page',async t=>{
  const {base,call,post}=await startServer(t,{});
  // Render in this process with the same public settings the server has.
  Object.assign(process.env,FLAGS,{SITE_URL:base});
  const pages=[...PAGES,['/post/'+encodeURIComponent(post.slug),'post']];
  assert.deepEqual(new Set(pages.map(p=>p[1])).size+['series','album','collection'].length,PAGE_VIEWS.length,'every page view is covered here or below');
  for(const [uri,name,owner] of pages){
    const html=await call(uri,{auth:owner});
    assert.equal(html.status,200,uri+' '+html.text.slice(0,200));
    const [pathname,search='']=uri.split('?');
    const json=await call(pageApiPath(pathname)+(search?'?'+search:''),{auth:owner});
    assert.equal(json.status,200,uri+' json');
    const actor=owner?{role:'owner'}:null;
    assert.equal(renderPageHtml(name,json.json.data,{actor}),html.text,uri+': browser render differs from server page');
  }
});

test('client mode sends a head-only shell; ?ssr=1 and module allow-list work',async t=>{
  const {call,post}=await startServer(t,{CORNER_CLIENT_RENDER:'1'});
  const slug=encodeURIComponent(post.slug);

  const shell=await call('/post/'+slug);
  assert.equal(shell.status,200);
  assert.match(shell.text,/<title>Drawn in the browser — /,'title for search and link previews');
  assert.match(shell.text,/<meta property="og:title" content="Drawn in the browser/);
  assert.match(shell.text,/<meta name="description" content="Client render\.">/);
  assert.doesNotMatch(shell.text,/<main\b/,'no server-built content');
  assert.doesNotMatch(shell.text,/Same templates, same output\.<\/p>/,'post body is only in the JSON');
  assert.match(shell.text,/<div id="corner-root"/);
  const boot=JSON.parse(shell.text.match(/<script type="application\/json" id="corner-boot">(.*?)<\/script>/s)[1]);
  assert.equal(boot.page,'post');
  assert.equal(boot.data.post.title,'Drawn in the browser');
  assert.equal(boot.api,'/api/v1/pages/post/'+slug);
  assert.equal(boot.fallback,'/post/'+slug+'?ssr=1');
  assert.equal(boot.actor,null);
  assert.equal(boot.runtime.env.CORNER_V3_SEARCH,'1');
  assert.ok(!('SESSION_SECRET' in boot.runtime.env)&&!JSON.stringify(boot).includes('ADMIN_PASSWORD'),'no secrets in boot data');

  // The listed scripts are exactly the ones the server-built page loads, in order.
  const full=await call('/post/'+slug+'?ssr=1');
  assert.match(full.text,/<main\b/,'?ssr=1 returns the server-built page');
  assert.doesNotMatch(full.text,/corner-boot/);
  const fullScripts=[...full.text.matchAll(/<script\b[^>]*?\bsrc=(["'])([^"']+)\1[^>]*><\/script>/g)].map(m=>m[2]);
  assert.deepEqual(boot.scripts.map(s=>s.src),fullScripts);
  assert.ok(boot.scripts.find(s=>s.src==='/website-analytics.js')?.module,'module scripts keep their type');

  // Owner pages: actor role only, private cache, still behind the session check.
  const anon=await call('/admin/v3/memories');
  assert.equal(anon.status,401);
  const studio=await call('/admin/v3/memories',{auth:true});
  assert.equal(studio.status,200);
  assert.match(studio.headers.get('cache-control'),/private/);
  const studioBoot=JSON.parse(studio.text.match(/id="corner-boot">(.*?)<\/script>/s)[1]);
  assert.deepEqual(studioBoot.actor,{role:'owner'});
  assert.ok(studioBoot.data.publishedPosts.some(p=>p.id===post.id));

  // Browser modules: boot + allow-listed templates only.
  const bootModule=await call('/client/boot.mjs');
  assert.equal(bootModule.status,200);
  assert.match(bootModule.headers.get('content-type'),/javascript/);
  for(const name of CLIENT_MODULES){
    const res=await call('/client/src/'+name+'.mjs');
    assert.equal(res.status,200,name);
    assert.match(res.headers.get('content-type'),/^text\/javascript/);
  }
  for(const blocked of ['server','config','store','auth','identity','page-data','domain','../src/server','ui.js','ui']){
    assert.equal((await call('/client/src/'+blocked+(blocked.endsWith('.js')?'':'.mjs'))).status,blocked==='ui'?200:404,blocked);
  }
  assert.equal((await call('/client/src/ui')).status,404,'extension is required');
  assert.equal((await call('/client/boot.mjs',{method:'POST',body:{}})).status,405);
});
