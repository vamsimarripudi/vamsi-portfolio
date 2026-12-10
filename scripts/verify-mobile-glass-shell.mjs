import {chromium,webkit,devices} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;await mkdir('screenshots/mobile-glass',{recursive:true});
const assertOrder=async page=>{
 await page.locator('.portfolio-route-content #main').waitFor({state:'visible'});await page.locator('.portfolio-footer-region .signature-footer').waitFor({state:'attached'});
 const layout=await page.evaluate(()=>{const shell=document.querySelector('.portfolio-shell'),main=shell.querySelector('.portfolio-route-content'),footer=shell.querySelector('.portfolio-footer-region'),header=shell.querySelector('.liquid-glass-header');return {mainBeforeFooter:Boolean(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING),headerBeforeMain:Boolean(header.compareDocumentPosition(main)&Node.DOCUMENT_POSITION_FOLLOWING),footerTop:footer.getBoundingClientRect().top,mainBottom:main.getBoundingClientRect().bottom,mainTop:main.getBoundingClientRect().top,headerWidth:header.getBoundingClientRect().width,overflow:document.documentElement.scrollWidth-innerWidth}});
 assert.equal(layout.mainBeforeFooter,true,'DOM order '+JSON.stringify(layout));assert.equal(layout.headerBeforeMain,true);assert.ok(layout.footerTop>=layout.mainBottom-1,'Footer must follow routed content '+JSON.stringify(layout));assert.ok(layout.overflow<=1,'Horizontal overflow '+JSON.stringify(layout));return layout;
};
try{
 for(const [engine,type,device,theme] of [['webkit',webkit,devices['iPhone 13'],'dark'],['webkit',webkit,devices['iPhone SE'],'light'],['chromium',chromium,{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1},'light'],['chromium',chromium,{viewport:{width:1440,height:900}},'dark']]){
  const browser=await type.launch(engine==='chromium'?{headless:true,args:['--no-sandbox']}:{headless:true});const context=await browser.newContext({...device,reducedMotion:'reduce'}),errors=[];const mobile=(device.viewport?.width||1440)<=840;
  try{
   await context.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1')},theme);
   await context.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
   await page.goto(origin+'/');await page.getByRole('heading',{name:'Building useful things, sharing real stories.'}).waitFor();const size=await assertOrder(page);
   const header=page.locator('.liquid-glass-header'),mark=header.getByRole('link',{name:'Vamsi Marripudi home'});await mark.waitFor();assert.equal(await mark.locator('img').getAttribute('src'),'/vm-mark.svg');
   if(mobile){
    assert.ok(size.headerWidth<=54);assert.equal(await header.locator('.header-actions').isVisible(),false);assert.equal(await header.locator('.cinematic-wordmark span').isVisible(),false);assert.equal(await page.locator('.mobile-quick-nav').isVisible(),false);
    await page.screenshot({path:'screenshots/mobile-glass/'+engine+'-'+device.viewport.width+'-'+theme+'-home.png'});
    const dock=page.getByRole('button',{name:'Visitor controls'});await dock.click();await page.locator('.experience-dock-menu').waitFor();await page.locator('.experience-dock-menu').getByRole('button',{name:'Open command menu'}).click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});
    await dock.click();const themeButton=page.locator('.experience-dock-menu').getByRole('button',{name:/Theme:/});await themeButton.click();assert.notEqual(await page.evaluate(()=>localStorage.getItem('theme')),theme);await page.locator('.experience-dock-menu').getByRole('link',{name:'Start a conversation'}).click();
   }else{
    const contact=header.getByRole('link',{name:'Get in touch'});assert.ok(await contact.locator('svg').isVisible());await contact.click();
   }
   await page.waitForURL('**/contact');await page.getByRole('heading',{name:'Every conversation has a purpose.'}).waitFor();await assertOrder(page);await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));if(mobile){await page.locator('.mobile-quick-nav:not([hidden])').waitFor();await page.waitForFunction(()=>{const n=document.querySelector('.mobile-quick-nav'),d=document.querySelector('.experience-dock-button');return n&&d&&d.getBoundingClientRect().bottom<=n.getBoundingClientRect().top-3});}await page.screenshot({path:'screenshots/mobile-glass/'+engine+'-'+device.viewport.width+'-'+theme+'-contact.png'});
   // Same-document route changes, back/forward history and footer links were
   // missing in the old Chromium-only acceptance coverage.
   await header.getByRole('link',{name:'Vamsi Marripudi home'}).click();await page.waitForURL(origin+'/');await assertOrder(page);
   await page.goBack();await page.waitForURL('**/contact');await assertOrder(page);await page.goForward();await page.waitForURL(origin+'/');await assertOrder(page);
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));const footer=page.locator('.signature-footer');await footer.getByRole('button',{name:'Explore',exact:true}).click();await footer.locator('.footer-directory').waitFor();const regions=await footer.locator('.footer-column').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom}}));for(let i=0;i<regions.length;i++)for(let j=i+1;j<regions.length;j++){const a=regions[i],b=regions[j];assert.ok(a.right<=b.x+1||b.right<=a.x+1||a.bottom<=b.y+1||b.bottom<=a.y+1,'Footer groups overlap '+JSON.stringify(regions))}await footer.getByRole('link',{name:'Company',exact:true}).click();await page.waitForURL('**/kravia');await assertOrder(page);await page.goto(origin+'/contact');await assertOrder(page);
   await page.setViewportSize({width:320,height:568});await assertOrder(page);assert.equal(await header.locator('.header-actions').isVisible(),false);await page.setViewportSize({width:1024,height:768});await assertOrder(page);assert.ok(await header.locator('.header-contact svg').isVisible());assert.deepEqual(errors,[]);
   console.log('PASS mobile glass shell',engine,device.viewport.width,theme);
  }finally{await context.close();await browser.close()}
 }
}finally{await vite.close()}
