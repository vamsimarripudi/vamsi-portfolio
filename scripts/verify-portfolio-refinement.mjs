import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port,browser=await chromium.launch({headless:true,args:['--no-sandbox']});
await mkdir('screenshots/refinement',{recursive:true});
const visible=async locator=>{await locator.waitFor({state:'visible'})};
const noOverflow=async page=>{assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document fits viewport');};
const checkWelcome=async(page,route,width,height,theme,motion)=>{
 await page.goto(origin+route);const dialog=page.locator('.welcome-dialog[open]');await visible(dialog);
 const card=dialog.locator('.welcome-card'),inner=dialog.locator('.welcome-inner');
 // Reproduce the active shimmer that created the horizontal scrollbar in production.
 for(let i=0;i<5;i++){if(i)await page.waitForTimeout(360);assert.ok(await card.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Card overflow during '+route+' '+width);assert.ok(await inner.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Content overflow '+route+' '+width)}
 if(motion==='no-preference')await page.waitForTimeout(350);
 const sizes=await inner.evaluate(e=>({width:e.clientWidth,height:e.clientHeight,scrollWidth:e.scrollWidth,scrollHeight:e.scrollHeight,mode:getComputedStyle(e).overflowY,scrollbar:getComputedStyle(e).scrollbarWidth}));
 assert.equal(sizes.scrollbar,'none');if(height>=568&&width>=320)assert.ok(sizes.scrollHeight<=sizes.height+2,'Unnecessary vertical scrolling '+JSON.stringify({route,width,height,theme,sizes}));
 const box=await card.boundingBox();assert.ok(box.x>=-1&&box.y>=-1&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'Welcome outside viewport');
 await page.screenshot({path:'screenshots/refinement/'+(route==='/'?'welcome':'invitation')+'-'+theme+'-'+width+'x'+height+'.png',animations:'disabled'});
 await dialog.getByRole('button',{name:route==='/'?'Enter my world':'Discover the KRAVIA vision',exact:true}).click();await dialog.waitFor({state:'detached'});
};
try{
 for(const [width,height,theme,motion] of [[1536,700,'dark','no-preference'],[1280,590,'dark','no-preference'],[1440,900,'light','reduce'],[390,844,'dark','reduce'],[320,568,'light','reduce']]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:motion,hasTouch:width<=840});await ctx.addInitScript(t=>localStorage.setItem('theme',t),theme);await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
  await checkWelcome(page,'/',width,height,theme,motion);await noOverflow(page);
  const contact=page.locator('.site-header .header-contact');if(width<=840){assert.equal(await contact.isVisible(),false);assert.equal(await page.locator('.site-header .header-actions a:visible').count(),0)}else{await visible(contact);await visible(contact.locator('svg'));assert.equal(await contact.innerText(),'')}
  assert.ok(await page.evaluate(()=>{const main=document.getElementById('main'),footer=document.querySelector('.signature-footer');return Boolean(main&&footer&&(main.compareDocumentPosition(footer)&Node.DOCUMENT_POSITION_FOLLOWING)&&footer.getBoundingClientRect().top>=main.getBoundingClientRect().bottom-1)}),'Footer follows all page content');
  assert.equal(await page.locator('.menu-button').count(),0);assert.equal(await page.locator('.polished-footer select').count(),0);
  const nav=page.locator('.mobile-quick-nav');if(width<=840){await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await nav.waitFor({state:'hidden'});await page.evaluate(()=>{const hero=document.querySelector('.cinematic-hero');window.scrollTo({top:window.scrollY+hero.getBoundingClientRect().bottom+48,behavior:'instant'})});await page.waitForFunction(()=>document.querySelector('.cinematic-hero').getBoundingClientRect().bottom<=1);await page.waitForFunction(()=>document.documentElement.hasAttribute('data-mobile-nav-visible'));await visible(nav);const track=nav.locator('.mobile-nav-track');assert.ok(await track.evaluate(e=>e.scrollWidth>e.clientWidth));await track.evaluate(e=>e.scrollLeft=e.scrollWidth);assert.ok(await track.evaluate(e=>e.scrollLeft>0));assert.equal(await track.evaluate(e=>getComputedStyle(e).scrollbarWidth),'none');await track.evaluate(e=>e.scrollLeft=0);await page.screenshot({path:'screenshots/refinement/mobile-navigation-'+width+'.png'});}else assert.equal(await nav.isVisible(),false);
  const quick=page.locator('.visitor-routes-compact');await quick.scrollIntoViewIfNeeded();await visible(quick);assert.equal(await quick.getByRole('button').count(),4);
  await quick.getByRole('button',{name:'Exploring products'}).click();await visible(quick.getByRole('link',{name:'Event Management'}));assert.equal(await quick.getByRole('button',{name:'Exploring products'}).getAttribute('aria-pressed'),'true');
  await quick.getByRole('button',{name:'Business conversations'}).click();await visible(quick.getByRole('link',{name:'Meet KRAVIA'}));
  await page.screenshot({path:'screenshots/refinement/quick-access-'+theme+'-'+width+'.png'});
  const records=await page.locator('[data-project-card]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.dataset.projectCard))]);assert.deepEqual(records,['pakkafollow','event-management']);
  const panel=page.locator('.contact-panel');await panel.scrollIntoViewIfNeeded();await visible(panel);assert.equal(await panel.evaluate(el=>getComputedStyle(el).opacity),'1','Contact must be immediately readable');
  const contrasts=await panel.evaluate(el=>{const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number),lum=s=>rgb(s).map(v=>{const n=v/255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),bg=lum(getComputedStyle(el).backgroundColor);return [...el.querySelectorAll('h2,p,.copy-email')].map(n=>{const fg=lum(getComputedStyle(n).color);return {text:n.textContent.slice(0,45),ratio:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)}})});
  assert.ok(contrasts.every(x=>x.ratio>=4.5),JSON.stringify(contrasts));
  await page.screenshot({path:'screenshots/refinement/contact-'+theme+'-'+width+'.png'});
  const footer=page.locator('.polished-footer');await footer.scrollIntoViewIfNeeded();assert.equal(await footer.locator('.footer-column').count(),3);assert.equal(await footer.locator('.footer-directory').isVisible(),false);assert.ok(await footer.getByRole('link',{name:'Privacy',exact:true}).isVisible());assert.equal(await footer.locator('#website-analytics-preferences').count(),1);await page.screenshot({path:'screenshots/refinement/footer-'+theme+'-'+width+'.png'});
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollbarWidth),'none');
  await page.goto(origin+'/work');await visible(page.locator('[data-project-card="pakkafollow"]'));assert.deepEqual(await page.locator('[data-project-card]').evaluateAll(nodes=>nodes.map(n=>n.dataset.projectCard)),['pakkafollow','event-management']);await noOverflow(page);
  await page.goto(origin+'/work/nxtwatch');await page.waitForURL('**/work');await visible(page.locator('[data-project-card="pakkafollow"]'));
  await checkWelcome(page,'/kravia',width,height,theme,motion);await noOverflow(page);assert.deepEqual(await page.locator('.thesis-product-node h3').allTextContents(),['VidyaLuma']);assert.equal(await page.locator('.thesis-chapter').count(),15);assert.equal(await page.locator('.thesis-question-results .thesis-question').count(),90);
  assert.match(await page.locator('.thesis-ambitions').innerText(),/₹500 crore/);assert.match(await page.locator('.thesis-ambitions').innerText(),/November 2031/);
  await page.goto(origin+'/contact?channel=kravia');await page.getByRole('button',{name:/Request a demo/}).click();assert.deepEqual(await page.locator('select[name=product] option').allTextContents(),['Choose an option','VidyaLuma','Not sure yet']);await noOverflow(page);
  assert.deepEqual(errors,[]);await ctx.close();
 }
 console.log('PASS Portfolio 4.5: five real viewports; animated welcome fit, no visible scrollbars, compact selectors, curated projects and corporate catalogue, WCAG contrast, footer, icon contact and delayed swipeable navigation.');
}finally{await browser.close();await vite.close()}
