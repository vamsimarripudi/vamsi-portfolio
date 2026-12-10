import {chromium,webkit} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
await mkdir('screenshots/mobile-shell',{recursive:true});
const layouts=[
 {engine:webkit,name:'webkit-iphone-dark',width:390,height:844,touch:true,theme:'dark'},
 {engine:webkit,name:'webkit-iphone-light',width:393,height:852,touch:true,theme:'light'},
 {engine:chromium,name:'chromium-small-mobile',width:320,height:568,touch:true,theme:'dark'},
 {engine:chromium,name:'chromium-desktop',width:1440,height:900,touch:false,theme:'light'}
];
const check=async(page,label)=>{
 await page.locator('main#main').waitFor();await page.locator('footer.signature-footer').waitFor();
 const layout=await page.evaluate(()=>{
  const main=document.querySelector('main#main'),footer=document.querySelector('footer.signature-footer'),header=document.querySelector('header.polished-header');
  return {mainCount:document.querySelectorAll('main#main').length,footerCount:document.querySelectorAll('footer.signature-footer').length,dockCount:document.querySelectorAll('.experience-dock').length,
  follows:Boolean(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING),headerBefore:Boolean(header.compareDocumentPosition(main)&Node.DOCUMENT_POSITION_FOLLOWING),mainBottom:main.getBoundingClientRect().bottom,footerTop:footer.getBoundingClientRect().top,scrollWidth:document.documentElement.scrollWidth,width:innerWidth};
 });
 assert.equal(layout.mainCount,1,label+' single page');assert.equal(layout.footerCount,1,label+' single footer');assert.equal(layout.dockCount,1,label+' single dock');assert.ok(layout.follows&&layout.headerBefore,label+' DOM order '+JSON.stringify(layout));assert.ok(layout.footerTop>=layout.mainBottom-1,label+' visual order '+JSON.stringify(layout));assert.ok(layout.scrollWidth<=layout.width+1,label+' overflow');
};
try{
 for(const {engine,name,width,height,touch,theme} of layouts){
  const browser=await engine.launch({headless:true,...(engine===chromium?{args:['--no-sandbox']}: {})});
  try{
   const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,isMobile:touch,hasTouch:touch,reducedMotion:'reduce'});
   await ctx.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1');window.__shellNavigationToken='initial-'+Math.random()},theme);
   await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
   const page=await ctx.newPage(),errors=[],duplicateKeys=[];
   page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Encountered two children with the same key|Each child in a list should have a unique/.test(m.text()))duplicateKeys.push(m.text())});
   await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
   await page.goto(origin+'/');await check(page,name+' initial home');const token=await page.evaluate(()=>window.__shellNavigationToken);
   const header=page.locator('header.polished-header'),contact=header.locator('.header-contact');
   if(touch){assert.equal(await contact.isVisible(),false);assert.equal(await header.locator('.header-actions > :visible').count(),2)}else{assert.equal(await contact.isVisible(),true);assert.equal(await contact.locator('svg').isVisible(),true)}
   const sameDocument=async()=>assert.equal(await page.evaluate(()=>window.__shellNavigationToken),token,'Client-side navigation, not a full reload');
   // The exact screenshot journey: open Contact, then return Home, all within the mounted app.
   for(let n=0;n<3;n++){
    if(touch){await page.getByRole('button',{name:'Visitor controls',exact:true}).click();await page.locator('.experience-dock-menu').getByRole('link',{name:'Start a conversation'}).click()}else await contact.click();
    await page.waitForURL('**/contact');await check(page,name+' contact '+n);await sameDocument();
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:'screenshots/mobile-shell/'+name+'-contact.png'});
    await header.getByRole('link',{name:'Vamsi Marripudi home',exact:true}).click();await page.waitForURL(origin+'/');await check(page,name+' return home '+n);await sameDocument();
   }
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:'screenshots/mobile-shell/'+name+'-home.png'});
   // Navigate using the collapsed footer directory, then browser history, and verify no orphaned footer.
   await page.locator('.signature-footer .signature-explore').click();await page.locator('#signature-directory').getByRole('link',{name:'Work',exact:true}).click();await page.waitForURL('**/work');await check(page,name+' work');await sameDocument();
   await page.goBack();await page.waitForURL(origin+'/');await check(page,name+' history back');await sameDocument();
   await page.goForward();await page.waitForURL('**/work');await check(page,name+' history forward');await sameDocument();
   await header.getByRole('link',{name:'Vamsi Marripudi home',exact:true}).click();await page.waitForURL(origin+'/');await check(page,name+' final home');
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.screenshot({path:'screenshots/mobile-shell/'+name+'-footer.png'});
   assert.deepEqual(errors,[],name+' page errors');assert.deepEqual(duplicateKeys,[],name+' React keys');console.log('PASS mobile shell',name);await ctx.close();
  }finally{await browser.close()}
 }
}finally{await vite.close()}
