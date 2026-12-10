import {chromium,webkit,devices} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
await mkdir('screenshots/mobile-shell',{recursive:true});
const checkOrder=async(page,path)=>{
 await page.waitForFunction(()=>document.querySelectorAll('.signature-footer').length===1&&document.querySelectorAll('#main').length===1);
 const result=await page.evaluate(()=>{const content=document.querySelector('.portfolio-route-content'),main=document.querySelector('#main'),footer=document.querySelector('.signature-footer'),header=document.querySelector('.liquid-header');return {mainInside:content?.contains(main),after:Boolean(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING),top:Math.round(footer.getBoundingClientRect().top),bottom:Math.round(main.getBoundingClientRect().bottom),header:Math.round(header.getBoundingClientRect().height),scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,rootFooters:document.querySelectorAll('footer.signature-footer').length,nav:document.querySelectorAll('.mobile-quick-nav').length}});
 assert.ok(result.mainInside&&result.after&&result.top>=result.bottom-2,'Footer displaced '+path+' '+JSON.stringify(result));assert.ok(result.scrollWidth<=result.viewport+1);assert.equal(result.rootFooters,1);assert.equal(result.nav,1);assert.ok(result.header<=52);
 assert.equal(await page.locator('.liquid-header .header-actions').isVisible(),false);assert.equal(await page.locator('.liquid-header .desktop-nav').isVisible(),false);assert.ok(await page.locator('.liquid-header .wordmark img').isVisible());
 assert.ok(await page.locator('.liquid-header .wordmark').evaluate(el=>{const style=getComputedStyle(el);return (style.backdropFilter||style.webkitBackdropFilter||'').includes('blur')}));
};
try{
 for(const [engine,browserType,config,theme] of [['chromium',chromium,{...devices['iPhone 13'],defaultBrowserType:undefined},'dark'],['chromium-small',chromium,{viewport:{width:320,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:1},'light'],['webkit',webkit,{...devices['iPhone 13'],defaultBrowserType:undefined},'light']]){
 const browser=await browserType.launch({headless:true,...(engine.startsWith('chromium')?{args:['--no-sandbox']}:{})});
 try{
 const ctx=await browser.newContext({...config,reducedMotion:'reduce'});await ctx.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1')},theme);await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/same key|unique.*key|encountered two children/i.test(m.text()))errors.push(m.text())});
 await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));await page.goto(origin+'/');await page.locator('.cinematic-hero').waitFor();await checkOrder(page,'/');assert.equal(await page.locator('.mobile-quick-nav').isVisible(),false);
 await page.screenshot({path:'screenshots/mobile-shell/'+engine+'-home.png'});
 const dock=()=>page.getByRole('button',{name:'Visitor controls'});
 await dock().click();await page.locator('.experience-dock-menu').getByRole('button',{name:'Search website'}).click();await page.locator('.command-dialog').waitFor();await page.keyboard.press('Escape');await page.locator('.command-dialog').waitFor({state:'detached'});
 await dock().click();const prior=await page.evaluate(()=>localStorage.getItem('theme'));await page.locator('.experience-dock-menu').getByRole('button',{name:'Change theme'}).click();await page.waitForFunction(old=>localStorage.getItem('theme')!==old,prior);
 await dock().click();await page.locator('.experience-dock-menu').getByRole('link',{name:'Start a conversation'}).click();await page.waitForURL('**/contact');await page.locator('main h1').waitFor();await checkOrder(page,'/contact');await page.screenshot({path:'screenshots/mobile-shell/'+engine+'-contact.png'});
 // Reproduce SPA transitions and keyed footer replacement repeatedly, without reloading.
 for(let i=0;i<3;i++){
 await page.locator('.liquid-header .wordmark').click();await page.waitForURL(origin+'/');await page.locator('.cinematic-hero').waitFor();await checkOrder(page,'home cycle '+i);
 await page.evaluate(()=>window.scrollTo({top:window.scrollY+document.querySelector('.cinematic-hero').getBoundingClientRect().bottom+64,behavior:'instant'}));await page.locator('.mobile-quick-nav').waitFor({state:'visible'});
 await page.locator('.mobile-quick-nav').getByRole('link',{name:'Contact',exact:true}).click();await page.waitForURL('**/contact');await checkOrder(page,'contact cycle '+i);
 }
 await page.locator('.signature-explore').click();await page.locator('#signature-directory').waitFor({state:'visible'});await page.locator('#signature-directory').getByRole('link',{name:'Company',exact:true}).click();await page.waitForURL('**/kravia');await checkOrder(page,'kravia from footer');await page.locator('.thesis-cover').waitFor();
 await page.goBack();await page.waitForURL('**/contact');await checkOrder(page,'history back');await page.goForward();await page.waitForURL('**/kravia');await checkOrder(page,'history forward');await page.locator('.liquid-header .wordmark').click();await page.waitForURL(origin+'/');await checkOrder(page,'final home');
 assert.deepEqual(errors,[]);console.log('PASS mobile shell '+engine+' — repeated navigation, original logo, theme/search, physical order and no duplicate keys');await ctx.close();
 }finally{await browser.close()}
 }
}finally{await vite.close()}
