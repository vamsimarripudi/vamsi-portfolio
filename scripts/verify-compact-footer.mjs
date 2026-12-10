import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port,browser=await chromium.launch({headless:true,args:['--no-sandbox']});
await mkdir('screenshots/footer',{recursive:true});
try{
 for(const [width,height,theme,touch,motion] of [[1536,700,'dark',false,'no-preference'],[1280,590,'light',false,'reduce'],[820,900,'dark',true,'reduce'],[390,844,'light',true,'reduce'],[320,568,'dark',true,'reduce']]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:motion,hasTouch:touch});await ctx.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1')},theme);await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
  await page.goto(origin+'/');const footer=page.locator('.signature-footer'),details=footer.locator('#website-analytics-preferences'),directory=footer.locator('#signature-directory'),explore=footer.getByRole('button',{name:'Explore',exact:true});
  await details.waitFor({state:'attached'});await footer.waitFor();assert.equal(await directory.isVisible(),false);assert.equal(await explore.getAttribute('aria-expanded'),'false');
  const size=await footer.evaluate(el=>({height:Math.round(el.getBoundingClientRect().height),strip:Math.round(el.querySelector('.signature-strip').getBoundingClientRect().height),width:el.clientWidth,scrollWidth:el.scrollWidth}));
  assert.ok(size.scrollWidth<=size.width+1,'Footer overflow '+JSON.stringify(size));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document overflow');
  if(width>=1100){assert.ok(size.height<=140,'Desktop footer must be a signature strip: '+JSON.stringify(size));}
  if(width<=840)assert.ok(size.strip<=205,'Mobile strip must be compact: '+JSON.stringify(size));
  assert.equal(await footer.locator('.footer-column').count(),3);assert.equal(await footer.locator('.footer-links a').count(),15);assert.equal(await footer.locator('.footer-social a').count(),4);assert.equal(await footer.locator('select').count(),0);
  for(const name of ['Privacy','Cookies','Terms'])await footer.getByRole('link',{name,exact:true}).waitFor();
  if(touch)assert.ok(await footer.locator('.footer-social a').first().evaluate(el=>el.getBoundingClientRect().height>=44));
  await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.screenshot({path:'screenshots/footer/signature-'+width+'-'+theme+'.png'});
  await explore.click();await directory.waitFor({state:'visible'});assert.equal(await explore.getAttribute('aria-expanded'),'true');
  for(const name of ['Corporate DNA','Five-year vision','Business enquiries','Legal center'])await footer.getByRole('link',{name,exact:true}).waitFor();
  await details.locator('summary').click();assert.equal(await details.evaluate(el=>el.open),true);await details.getByRole('button',{name:'Keep website analytics off'}).click();assert.equal(await details.locator('[data-site-choice]').innerText(),'Off');await details.locator('summary').click();
  await page.screenshot({path:'screenshots/footer/expanded-'+width+'-'+theme+'.png'});await page.keyboard.press('Escape');assert.equal(await directory.isVisible(),false);
  await footer.getByRole('button',{name:'Open privacy preferences',exact:true}).click();const lens=page.locator('.privacy-lens');await lens.waitFor();await lens.getByRole('button',{name:'Close privacy preferences'}).click();await lens.waitFor({state:'detached'});
  await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await footer.getByRole('button',{name:'Back to top',exact:true}).click();await page.waitForFunction(()=>scrollY<2);
  assert.deepEqual(errors,[]);console.log('Signature Strip',width,theme,size);await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});await ctx.addInitScript(()=>sessionStorage.setItem('vm_welcome_seen_v1','1'));await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);const page=await ctx.newPage();await page.goto(origin+'/#website-analytics-preferences');await page.locator('#website-analytics-preferences[open]').waitFor();assert.equal(await page.locator('#signature-directory').isVisible(),true);await ctx.close();
 console.log('PASS Signature Strip: five viewports, compact default, 15 directory links, privacy and direct preference link, keyboard collapse and back-to-top.');
}finally{await browser.close();await vite.close()}
