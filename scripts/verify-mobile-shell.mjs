import {chromium,webkit} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
await mkdir('screenshots/mobile-shell',{recursive:true});
const checkOrder=async page=>{
 await page.locator('main#main').waitFor();await page.locator('.signature-footer').waitFor({state:'attached'});
 const layout=await page.evaluate(()=>{const main=document.getElementById('main'),footer=document.querySelector('.signature-footer'),a=main.getBoundingClientRect(),b=footer.getBoundingClientRect();return {mainCount:document.querySelectorAll('main#main').length,footerCount:document.querySelectorAll('.signature-footer').length,domOrder:!!(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING),mainBottom:a.bottom,footerTop:b.top,mainTop:a.top+scrollY,footerPosition:getComputedStyle(footer).position,overflow:document.documentElement.scrollWidth>innerWidth+1}});
 assert.equal(layout.mainCount,1);assert.equal(layout.footerCount,1);assert.equal(layout.domOrder,true,'Footer DOM order '+JSON.stringify(layout));assert.ok(layout.footerTop>=layout.mainBottom-1,'Footer must follow all route content '+JSON.stringify(layout));assert.equal(layout.footerPosition,'static');assert.equal(layout.overflow,false);assert.ok(layout.mainTop<220,'Unexpected gap before route '+JSON.stringify(layout));
};
try{
 for(const [engineName,engine] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch({headless:true,...(engineName==='chromium'?{args:['--no-sandbox']}: {})});
  try{for(const [width,height,theme] of [[390,844,'dark'],[375,667,'light'],[320,568,'dark']]){
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});await ctx.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1')},theme);await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
   const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(/Encountered two children with the same key|Each child in a list should have a unique/.test(msg.text()))errors.push(msg.text())});
   await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
   await page.goto(origin+'/');await checkOrder(page);
   const header=page.locator('.polished-header'),logo=header.locator('.cinematic-wordmark');
   assert.equal(await header.locator('.header-actions').isVisible(),false);assert.equal(await header.locator('.desktop-nav').isVisible(),false);assert.ok(await logo.isVisible());assert.ok(await logo.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0));
   assert.equal(await header.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
   assert.ok(await logo.evaluate(el=>el.getBoundingClientRect().width>=44&&el.getBoundingClientRect().height>=44));
   assert.equal(await page.locator('.mobile-quick-nav').isVisible(),false);
   await page.screenshot({path:'screenshots/mobile-shell/'+engineName+'-home-'+width+'-'+theme+'.png'});
   const dock=page.getByRole('button',{name:'Visitor controls'});await dock.click();const menu=page.locator('.experience-dock-menu');await menu.waitFor();
   const themeBefore=await page.evaluate(()=>localStorage.getItem('theme'));await menu.getByRole('button',{name:/Theme:/}).click();await page.waitForFunction(before=>localStorage.getItem('theme')!==before,themeBefore);
   await menu.getByRole('button',{name:'Search pages',exact:true}).click();await page.locator('.command-dialog').waitFor();await page.keyboard.press('Escape');await page.locator('.command-dialog').waitFor({state:'detached'});
   // Reproduce the original screenshot using SPA transitions rather than full reloads.
   await dock.click();await menu.getByRole('link',{name:'Start a conversation'}).click();await page.waitForURL('**/contact');await checkOrder(page);await page.waitForFunction(()=>scrollY<3);await page.locator('.mobile-quick-nav').waitFor();
   await page.screenshot({path:'screenshots/mobile-shell/'+engineName+'-contact-'+width+'.png'});
   for(const path of ['/about','/work','/kravia','/contact','/']){
    if(path==='/')await logo.click();else {const nav=page.locator('.mobile-nav-track');await nav.locator('a[href="'+path+'"]').click()}
    await page.waitForURL('**'+path);await checkOrder(page);
    assert.equal(await page.locator('.footer-directory').isVisible(),false);
   }
   await page.goBack();await page.waitForURL('**/contact');await checkOrder(page);
   await page.goForward();await page.waitForURL(origin+'/');await checkOrder(page);
   assert.deepEqual(errors,[]);await ctx.close();
  }}finally{await browser.close()}
 }
 console.log('PASS mobile shell: Chromium and WebKit, six viewport/theme cases, VM-only glass header, preserved mobile utilities, footer order across client navigation and history.');
}finally{await vite.close()}
