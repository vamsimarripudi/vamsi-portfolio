import {chromium,webkit,devices} from 'playwright';
import {preview} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const server=await preview({preview:{host:'127.0.0.1',port:0,strictPort:true},logLevel:'error'});
const origin='http://127.0.0.1:'+server.httpServer.address().port;
await mkdir('screenshots/mobile-flow',{recursive:true});
const engines=[{name:'webkit',type:webkit,contexts:[{label:'iphone13',...devices['iPhone 13']},{label:'iphone-small',...devices['iPhone SE'],viewport:{width:320,height:568}}]},{name:'chromium',type:chromium,contexts:[{label:'desktop',viewport:{width:1440,height:900}},{label:'mobile',viewport:{width:390,height:844},hasTouch:true,isMobile:true}]}];
async function assertFlow(page,label,mobile){
 await page.locator('#main').waitFor({state:'visible'});
 await page.locator('.signature-footer').waitFor({state:'attached'});
 await page.waitForFunction(()=>{const main=document.getElementById('main'),footer=document.querySelector('.signature-footer'),flow=document.querySelector('.portfolio-page-flow');return !!(main&&footer&&flow&&flow.querySelector('.portfolio-route-content').contains(main)&&footer.parentElement===flow&&main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING)});
 const state=await page.evaluate(()=>{const main=document.querySelector('#main'),footer=document.querySelector('.signature-footer'),header=document.querySelector('.site-header'),contact=header.querySelector('.header-contact');return {mainBottom:main.getBoundingClientRect().bottom,footerTop:footer.getBoundingClientRect().top,footerCount:document.querySelectorAll('.signature-footer').length,mainCount:document.querySelectorAll('#main').length,contactVisible:getComputedStyle(contact).display!=='none',svgVisible:getComputedStyle(contact.querySelector('svg')).display!=='none',width:document.documentElement.scrollWidth,viewport:innerWidth}});
 assert.equal(state.footerCount,1,label+' duplicate footer');assert.equal(state.mainCount,1,label+' duplicate content');assert.ok(state.footerTop>=state.mainBottom-1,label+' footer is before or overlapping content: '+JSON.stringify(state));assert.equal(state.contactVisible,!mobile,label+' header contact visibility');if(!mobile)assert.equal(state.svgVisible,true,label+' desktop contact icon');assert.ok(state.width<=state.viewport+1,label+' overflow');
}
try{
 for(const {name,type,contexts} of engines){
 const browser=await type.launch(name==='chromium'?{headless:true,args:['--no-sandbox']}:{headless:true});
 try{for(const {label,...options} of contexts){const mobile=options.viewport.width<=840,ctx=await browser.newContext({...options,reducedMotion:'reduce'});await ctx.addInitScript(()=>{sessionStorage.setItem('vm_welcome_seen_v1','1');sessionStorage.setItem('vm_kravia_welcome_seen_v1','1')});await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/same key|duplicate key|unique.*key/i.test(m.text()))errors.push(m.text())});
 await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
 for(const theme of ['dark','light']){
 await page.goto(origin+'/');await page.evaluate(t=>{localStorage.setItem('theme',t);document.documentElement.dataset.theme=t;window.scrollTo(0,0)},theme);await page.locator('.cinematic-hero').waitFor();await assertFlow(page,label+' home '+theme,mobile);await page.waitForFunction(()=>scrollY<2);assert.ok(await page.locator('.signature-footer').evaluate(el=>el.getBoundingClientRect().top>=innerHeight),'Footer must not appear in the opening viewport');
 await page.screenshot({path:'screenshots/mobile-flow/'+name+'-'+label+'-'+theme+'-home.png'});
 const contactLink=page.locator('.site-header .header-contact');
 if(mobile){await page.getByRole('button',{name:'Visitor controls'}).click();await page.locator('.experience-dock-menu').getByRole('link',{name:'Start a conversation'}).click()}else await contactLink.click();
 await page.waitForURL('**/contact');await page.getByRole('heading',{name:'Every conversation has a purpose.'}).waitFor();await assertFlow(page,label+' contact '+theme,mobile);await page.waitForFunction(()=>scrollY<2);await page.screenshot({path:'screenshots/mobile-flow/'+name+'-'+label+'-'+theme+'-contact.png'});
 await page.locator('.signature-footer').getByRole('button',{name:'Explore',exact:true}).click();await page.locator('#signature-directory').waitFor({state:'visible'});assert.ok(await page.locator('#signature-directory').evaluate(el=>{const groups=[...el.querySelectorAll('.footer-column')].map(n=>n.getBoundingClientRect());return groups.every((a,i)=>groups.every((b,j)=>i===j||a.right<=b.left+1||b.right<=a.left+1||a.bottom<=b.top+1||b.bottom<=a.top+1))}),label+' footer directory groups must not overlap');const work=page.locator('#signature-directory').getByRole('link',{name:'Work',exact:true});await work.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await work.click();await page.waitForURL('**/work');await page.getByRole('heading',{name:'Products, systems, and the choices behind them.',exact:true}).waitFor({state:'visible'});await page.locator('#signature-directory').waitFor({state:'hidden'});await assertFlow(page,label+' directory navigation '+theme,mobile);
 await page.locator('.site-header .wordmark').click();await page.waitForURL(origin+'/');await assertFlow(page,label+' home via logo '+theme,mobile);
 await page.goBack();await page.waitForURL('**/work');await assertFlow(page,label+' browser back '+theme,mobile);
 await page.goForward();await page.waitForURL(origin+'/');await assertFlow(page,label+' browser forward '+theme,mobile);
 await page.goto(origin+'/kravia#values');await page.locator('#values').waitFor();await assertFlow(page,label+' KRAVIA deep link '+theme,mobile);
 await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.locator('.signature-footer').getByRole('button',{name:'Back to top',exact:true}).click();await page.waitForFunction(()=>scrollY<2);await assertFlow(page,label+' back to top '+theme,mobile);
 }
 assert.deepEqual(errors,[],label+' browser errors');console.log('PASS production page flow',name,label);await ctx.close();
 }}finally{await browser.close()}
 }
}finally{await new Promise(resolve=>server.httpServer.close(resolve))}
