import {chromium} from 'playwright';
import {createServer} from 'vite';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});
await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
await mkdir('screenshots/welcome',{recursive:true});
const fixture=async context=>{
 const page=await context.newPage(),errors=[],events=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.on('request',request=>{if(request.url().includes('/api/website/events'))events.push(request.url())});
 await page.route('**/corner/api/posts?*',route=>route.fulfill({json:{data:[]}}));
 return {page,errors,events};
};
const dialog=page=>page.locator('.welcome-dialog[open]');
const closed=page=>page.locator('.welcome-dialog').waitFor({state:'detached'});
const waitConsent=page=>page.locator('.website-analytics-consent').waitFor({state:'visible'});
try{
 for(const [width,height,hour,theme,action] of [[1440,900,3,'light','enter'],[820,1180,8,'light','escape'],[390,844,15,'dark','swipe'],[320,640,3,'light','close']]){
  const context=await browser.newContext({viewport:{width,height},timezoneId:'Asia/Kolkata',reducedMotion:'no-preference',hasTouch:width<841,isMobile:width<841,deviceScaleFactor:1});
  await context.addInitScript(t=>localStorage.setItem('theme',t),theme);
  const {page,errors,events}=await fixture(context);
  await page.clock.install({time:new Date(Date.UTC(2026,11,10,hour,0,0))});
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await dialog(page).waitFor();
  assert.equal(await dialog(page).evaluate(el=>el.matches(':modal')),true);
  const name=hour===3?'Good morning.':hour===8?'Good afternoon.':'Good evening.';
  assert.match(await page.locator('#welcome-title').innerText(),new RegExp(name.replace('.','\\.')));
  await page.locator('#website-analytics-preferences').waitFor({state:'attached'});
  assert.equal(await page.locator('.website-analytics-consent').count(),0,'Privacy prompt is deferred, not accepted');
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('vm_welcome_seen_v1')),'1');
  assert.equal(await page.evaluate(()=>document.cookie.includes('vm_site_analytics=')),false);
  assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute('data-welcome-active')),true);
  for(let i=0;i<6;i++){
   await page.keyboard.press('Tab');
   assert.ok(await dialog(page).evaluate(el=>el.contains(document.activeElement)),'Keyboard focus stays inside modal');
  }
  await page.keyboard.press('Shift+Tab');
  assert.ok(await dialog(page).evaluate(el=>el.contains(document.activeElement)));
  await page.keyboard.press('Control+k');
  assert.equal(await page.locator('.command-dialog').count(),0,'Command menu cannot open behind modal');
  await page.waitForTimeout(1700);
  assert.match(await dialog(page).evaluate(el=>getComputedStyle(el,'::backdrop').backdropFilter),/blur\(/);
  assert.ok(await page.locator('.welcome-card').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'No animated horizontal overflow '+width);
  assert.ok(await page.locator('.welcome-inner').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Welcome content fits horizontally '+width);
  const bounds=await page.locator('.welcome-card').boundingBox();
  assert.ok(bounds.x>=-1&&bounds.y>=-1&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=height+1,'Card fits '+width);
  await page.screenshot({path:'screenshots/welcome/welcome-'+width+'.png',animations:'disabled'});
  if(action==='enter')await page.getByRole('button',{name:'Enter my world'}).click();
  else if(action==='escape')await page.keyboard.press('Escape');
  else if(action==='close')await page.getByRole('button',{name:'Close welcome',exact:true}).click();
  else{
   const grip=await page.getByRole('button',{name:'Dismiss welcome sheet'}).boundingBox();
   await page.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2);
   await page.mouse.down();await page.mouse.move(grip.x+grip.width/2,grip.y+grip.height/2+90,{steps:7});await page.mouse.up();
  }
  await closed(page);
  assert.equal(await page.evaluate(()=>document.documentElement.hasAttribute('data-welcome-active')),false);
  assert.equal(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--welcome-depth')),'');
  await waitConsent(page);
  assert.equal(events.length,0,'Welcome dismissal did not transmit analytics');
  await page.getByRole('button',{name:'Keep off',exact:true}).click();
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('.hero-title').waitFor();
  assert.equal(await page.locator('.welcome-dialog').count(),0,'Same tab reload does not repeat welcome');
  // Mobile header is deliberately logo-only; the existing command palette
  // remains reachable through the visitor controls after the welcome closes.
  if(width<=840){
   const dock=page.getByRole('button',{name:'Visitor controls',exact:true});await dock.waitFor();await dock.click();
   const search=page.locator('.experience-dock-menu').getByRole('button',{name:'Open command menu',exact:true});
   await search.waitFor();await search.click();await page.locator('.command-dialog').waitFor();
   await page.keyboard.press('Escape');await page.locator('.command-dialog').waitFor({state:'hidden'});
  }else{
   assert.ok(await page.locator('.site-header').getByRole('button',{name:'Open command menu',exact:true}).isVisible());
  }
  assert.equal(errors.length,0,errors.join('\n'));
  await context.close();
 }
 for(const mode of ['reduced','minimal','balanced','zoom','short','frozen-clock']){
  const context=await browser.newContext({viewport:{width:mode==='short'?390:320,height:mode==='short'?360:640},reducedMotion:mode==='reduced'||mode==='zoom'?'reduce':'no-preference',bypassCSP:mode==='zoom'});
  if(mode==='minimal'||mode==='balanced')await context.addInitScript(m=>localStorage.setItem('portfolio-motion',m),mode);
  const {page,errors}=await fixture(context);
  await page.goto(origin+'/work/pakkafollow',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'PakkaFollow',exact:true}).waitFor();
  assert.equal(await page.locator('.welcome-dialog').count(),0,'Direct project link never opens welcome');
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('vm_welcome_seen_v1')),null);
  await page.goto(origin+'/writing/building-for-changing-context',{waitUntil:'domcontentloaded'});
  await page.locator('main h1').waitFor();
  assert.equal(await page.locator('.welcome-dialog').count(),0,'Direct article link never opens welcome');
  if(mode==='frozen-clock')await page.clock.setFixedTime(new Date('2026-12-10T08:00:00Z'));
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await dialog(page).waitFor();
  if(mode==='zoom')await page.addStyleTag({content:'html{font-size:200%!important}'});
  if(mode==='minimal'||mode==='reduced'||mode==='zoom'){
   assert.equal(await dialog(page).getAttribute('data-motion'),'minimal');
   assert.equal(await dialog(page).evaluate(el=>getComputedStyle(el,'::backdrop').animationName),'none');
  }
  if(mode==='balanced')assert.equal(await dialog(page).getAttribute('data-motion'),'balanced');
  const card=page.locator('.welcome-card');
  assert.ok(await card.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Reflows at '+mode);
  const enter=page.getByRole('button',{name:'Enter my world'});
  await enter.scrollIntoViewIfNeeded();
  assert.ok(await enter.isVisible());
  await page.screenshot({path:'screenshots/welcome/welcome-'+mode+'.png',animations:'disabled'});
  await enter.click();await closed(page);
  await waitConsent(page);
  assert.equal(errors.length,0,errors.join('\n'));
  await context.close();
 }
 console.log('PASS Welcome Ritual: four responsive layouts, three local greetings, keyboard/touch dismissal, session policy, consent separation, motion modes, 200% text and short viewport.');
}finally{await browser.close();await vite.close()}
