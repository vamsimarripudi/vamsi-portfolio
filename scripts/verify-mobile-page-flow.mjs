import {chromium,webkit,devices} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
await mkdir('screenshots/mobile-flow',{recursive:true});
async function check(page,route,label,mobile=true){
 // Wait for the React commit, not merely the URL (the history URL changes first).
 await page.waitForFunction(r=>location.pathname===r&&document.querySelector('.portfolio-page-flow')?.dataset.pagePath===r,route);
 const routeContent={'/':'.cinematic-hero','/contact':'.conversation-studio','/work':'[data-project-card="pakkafollow"]','/kravia':'.thesis-cover'}[route];
 if(routeContent)await page.locator('#main '+routeContent).first().waitFor();
 await page.locator('#main').waitFor();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 await page.locator('.signature-footer').waitFor();
 await page.waitForFunction(()=>{
  const main=document.querySelector('#main'),footer=document.querySelector('.signature-footer');
  return main&&footer&&main.getBoundingClientRect().height>0;
 });
 const result=await page.evaluate(()=>{
  const main=document.querySelector('#main'),footer=document.querySelector('.signature-footer'),header=document.querySelector('.polished-header'),flow=document.querySelector('.portfolio-page-flow'),contact=header.querySelector('.header-contact');
  return {mainCount:document.querySelectorAll('#main').length,footerCount:document.querySelectorAll('.signature-footer').length,dockCount:document.querySelectorAll('.experience-dock').length,ordered:!!(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING),contained:flow.contains(main)&&flow.contains(footer),mainTop:main.getBoundingClientRect().top,mainBottom:main.getBoundingClientRect().bottom,footerTop:footer.getBoundingClientRect().top,headerBottom:header.getBoundingClientRect().bottom,contactVisible:getComputedStyle(contact).display!=='none',contactGlyph:getComputedStyle(contact.querySelector('svg')).display!=='none',searchVisible:header.querySelector('.command-button').getBoundingClientRect().width>0,themeVisible:header.querySelector('.icon-button').getBoundingClientRect().width>0,overflow:document.documentElement.scrollWidth>innerWidth+1};
 });
 assert.equal(result.mainCount,1,label);assert.equal(result.footerCount,1,label);assert.equal(result.dockCount,1,label);
 assert.ok(result.ordered&&result.contained,label+' main must precede footer '+JSON.stringify(result));
 assert.ok(result.footerTop>=result.mainBottom-2,label+' footer must be below content '+JSON.stringify(result));
 assert.equal(result.contactVisible,!mobile,label+' redundant mobile header button');if(!mobile)assert.ok(result.contactGlyph,label+' desktop contact glyph');
 assert.ok(result.searchVisible&&result.themeVisible,label+' search/theme stay available');
 assert.equal(result.overflow,false,label+' document overflow');
 console.log('Mobile page flow',label,result);
}
try{
 for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await engine.launch({headless:true});
  try{
   for(const [width,height,theme] of [[390,664,'dark'],[320,568,'light'],[430,790,'light']]){
    const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},screen:{width,height},reducedMotion:'reduce',colorScheme:theme});
    await context.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1')},theme);
    await context.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/same key|duplicate key/i.test(m.text()))errors.push(m.text())});
    await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
    await page.goto(origin+'/');await check(page,'/',name+' '+width+' initial home');await page.screenshot({path:'screenshots/mobile-flow/'+name+'-'+width+'-home.png'});
    await page.evaluate(()=>{const hero=document.querySelector('.cinematic-hero');scrollTo({top:scrollY+hero.getBoundingClientRect().bottom+80,behavior:'instant'})});
    const nav=page.getByRole('navigation',{name:'Quick navigation'});await nav.waitFor({state:'visible'});
    await nav.getByRole('link',{name:'Contact',exact:true}).click();await check(page,'/contact',name+' '+width+' home → contact');await page.screenshot({path:'screenshots/mobile-flow/'+name+'-'+width+'-contact.png'});
    // Real client-side navigation, not page.goto: the reported bug occurs after
    // changing routes with a mounted footer and a mounted interaction dock.
    await page.locator('.polished-header .wordmark').click();await check(page,'/',name+' '+width+' contact → home');
    const footer=page.locator('.signature-footer');await footer.getByRole('button',{name:'Explore',exact:true}).click();await footer.locator('.footer-directory[data-directory-in-view]').waitFor();assert.ok(await footer.locator('.footer-directory>.footer-column').evaluateAll(nodes=>nodes.slice(1).every((node,i)=>node.getBoundingClientRect().top>=nodes[i].getBoundingClientRect().bottom-1)),'Directory groups must not overlap');await page.screenshot({path:'screenshots/mobile-flow/'+name+'-'+width+'-directory.png'});await footer.locator('.footer-links').getByRole('link',{name:'Work',exact:true}).click();await check(page,'/work',name+' '+width+' home → work');
    await nav.getByRole('link',{name:'KRAVIA',exact:true}).click();await check(page,'/kravia',name+' '+width+' work → KRAVIA');
    await page.goBack();await check(page,'/work',name+' '+width+' history back');await page.goForward();await check(page,'/kravia',name+' '+width+' history forward');
    await page.locator('.polished-header .icon-button').click();await check(page,'/kravia',name+' '+width+' theme switch');
    assert.deepEqual(errors,[]);await context.close();
   }
   const desktop=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce'});await desktop.addInitScript(()=>sessionStorage.setItem('vm_welcome_seen_v1','1'));await desktop.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);const page=await desktop.newPage();await page.goto(origin+'/');await check(page,'/',name+' desktop',false);await page.getByRole('link',{name:'Get in touch',exact:true}).click();await check(page,'/contact',name+' desktop contact',false);await desktop.close();
  }finally{await browser.close()}
 }
 console.log('PASS mobile route order and header controls in Chromium and WebKit; SPA navigation, history and theme switches.');
}finally{await vite.close()}
