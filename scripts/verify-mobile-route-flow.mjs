import {chromium,webkit,devices} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await preview({preview:{host:'127.0.0.1',port:0},logLevel:'error'});
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
await mkdir('screenshots/mobile-flow',{recursive:true});
const checkFlow=async(page,route,mobile=true)=>{
 await page.locator('.portfolio-route-slot #main').waitFor({state:'visible'});
 await page.locator('.portfolio-page-flow>.signature-footer').waitFor({state:'attached'});
 await page.waitForFunction(()=>{const main=document.querySelector('.portfolio-route-slot #main'),footer=document.querySelector('.portfolio-page-flow>.signature-footer');return main&&footer&&Boolean(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING)&&footer.getBoundingClientRect().top>=main.getBoundingClientRect().bottom-1});
 const result=await page.evaluate(()=>{const main=document.querySelector('.portfolio-route-slot #main'),footer=document.querySelector('.portfolio-page-flow>.signature-footer'),header=document.querySelector('.polished-header');return {mainTop:Math.round(main.getBoundingClientRect().top+scrollY),mainBottom:Math.round(main.getBoundingClientRect().bottom+scrollY),footerTop:Math.round(footer.getBoundingClientRect().top+scrollY),headerBottom:Math.round(header.getBoundingClientRect().bottom+scrollY),overflow:document.documentElement.scrollWidth>innerWidth+1}});
 assert.ok(result.footerTop>=result.mainBottom-1,'Footer before page: '+JSON.stringify({route,result}));assert.equal(result.overflow,false);
 const contact=page.locator('.polished-header .header-contact');assert.equal(await contact.isVisible(),!mobile);if(!mobile)await contact.locator('svg').waitFor({state:'visible'});
 await page.getByRole('button',{name:'Open command menu'}).waitFor();assert.equal(await page.locator('.menu-button').count(),0);
 return result;
};
try{
 for(const [engine,browserType] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await browserType.launch(engine==='chromium'?{headless:true,args:['--no-sandbox']}:{headless:true});
  try{
   for(const [theme,motion] of [['dark','reduce'],['light','reduce'],['dark','no-preference']]){
    const context=await browser.newContext({...devices['iPhone 13'],defaultBrowserType:undefined,viewport:{width:390,height:700},reducedMotion:motion});
    await context.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1')},theme);
    await context.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
    await page.goto(origin+'/');await checkFlow(page,'/');await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await page.screenshot({path:'screenshots/mobile-flow/'+engine+'-'+theme+'-'+motion+'-home.png'});
    await page.locator('.mobile-quick-nav').waitFor({state:'hidden'});
    await page.evaluate(()=>{const hero=document.querySelector('.cinematic-hero');scrollTo({top:scrollY+hero.getBoundingClientRect().bottom+40,behavior:'instant'})});
    const nav=page.getByRole('navigation',{name:'Quick navigation'});await nav.waitFor();await nav.getByRole('link',{name:'Contact',exact:true}).click();await page.waitForURL('**/contact');await checkFlow(page,'/contact');
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:'screenshots/mobile-flow/'+engine+'-'+theme+'-'+motion+'-contact.png'});
    const footer=page.locator('.signature-footer');await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await footer.getByRole('button',{name:'Explore',exact:true}).click();
    const columns=footer.locator('.footer-column');await columns.first().waitFor();
    assert.ok(await columns.evaluateAll(nodes=>{const rects=nodes.map(n=>n.getBoundingClientRect());return rects.every((r,i)=>rects.slice(i+1).every(o=>r.bottom<=o.top+1||o.bottom<=r.top+1||r.right<=o.left+1||o.right<=r.left+1))}),'Expanded footer groups must not overlap');
    await page.screenshot({path:'screenshots/mobile-flow/'+engine+'-'+theme+'-'+motion+'-expanded.png'});
    await footer.getByRole('link',{name:'Work',exact:true}).click();await page.waitForURL('**/work');await checkFlow(page,'/work');
    await page.goBack();await page.waitForURL('**/contact');await checkFlow(page,'/contact back');await page.goForward();await page.waitForURL('**/work');await checkFlow(page,'/work forward');
    await page.goto(origin+'/kravia#values');await checkFlow(page,'/kravia#values');await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.screenshot({path:'screenshots/mobile-flow/'+engine+'-'+theme+'-'+motion+'-footer.png'});
    await page.goto(origin+'/contact');await checkFlow(page,'direct /contact');
    await page.reload();await checkFlow(page,'/contact reload');
    await page.goto(origin+'/work');await checkFlow(page,'direct /work');await page.reload();await checkFlow(page,'/work reload');
    await page.goto(origin+'/kravia#values');await checkFlow(page,'direct /kravia#values');await page.reload();await checkFlow(page,'/kravia#values reload');
    assert.deepEqual(errors,[]);
    console.log('PASS mobile route flow',engine,theme,motion);await context.close();
   }
   const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await ctx.addInitScript(()=>sessionStorage.setItem('vm_welcome_seen_v1','1'));await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);const page=await ctx.newPage();await page.goto(origin+'/');await checkFlow(page,'desktop home',false);await ctx.close();
  }finally{await browser.close()}
 }
 console.log('PASS ordered main/footer, mobile header, SPA navigation, reloads and history on Chromium and WebKit');
}finally{await new Promise((resolve,reject)=>vite.httpServer.close(error=>error?reject(error):resolve()))}
