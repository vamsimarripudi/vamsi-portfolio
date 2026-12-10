import {chromium} from 'playwright';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port,browser=await chromium.launch({headless:true,args:['--no-sandbox']});
await mkdir('screenshots/footer',{recursive:true});
try{
 for(const [width,height,theme,touch] of [[1536,700,'dark',false],[1280,590,'light',false],[820,900,'dark',true],[390,844,'light',true],[320,568,'dark',true]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:touch});await ctx.addInitScript(t=>{localStorage.setItem('theme',t);sessionStorage.setItem('vm_welcome_seen_v1','1')},theme);await ctx.addCookies([{name:'vm_site_analytics',value:'deny',url:origin}]);
  const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/corner/api/posts?*',r=>r.fulfill({json:{data:[]}}));
  await page.goto(origin+'/');const footer=page.locator('.polished-footer'),details=footer.locator('#website-analytics-preferences');await details.waitFor();
  const size=await footer.evaluate(el=>({height:Math.round(el.getBoundingClientRect().height),directory:Math.round(el.querySelector('.footer-directory').getBoundingClientRect().height),width:el.clientWidth,scrollWidth:el.scrollWidth}));
  assert.ok(size.scrollWidth<=size.width+1,'Footer overflow '+JSON.stringify(size));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Document overflow');
  if(width>=1100){assert.ok(size.height<=260,'Desktop footer must be compact: '+JSON.stringify(size));assert.ok(size.directory<=166,'Desktop directory too tall: '+JSON.stringify(size));}
  assert.equal(await footer.locator('.footer-column').count(),3);assert.equal(await footer.locator('.footer-links a').count(),15);assert.equal(await footer.locator('.footer-social a').count(),4);
  assert.equal(await footer.locator('select').count(),0);
  for(const name of ['Privacy','Cookies','Terms','Corporate DNA','Five-year vision','Business enquiries','Legal center'])await footer.getByRole('link',{name,exact:true}).waitFor();
  assert.ok(await details.locator('[data-site-choice]').innerText()==='Off');
  if(touch)assert.ok(await footer.locator('.footer-social a').first().evaluate(el=>el.getBoundingClientRect().height>=44));
  await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.screenshot({path:'screenshots/footer/compact-'+width+'-'+theme+'.png'});
  await details.locator('summary').click();assert.equal(await details.evaluate(el=>el.open),true);await details.getByRole('button',{name:'Keep website analytics off'}).click();assert.equal(await details.locator('[data-site-choice]').innerText(),'Off');await details.locator('summary').click();
  await footer.getByRole('button',{name:'Back to top',exact:true}).click();await page.waitForFunction(()=>scrollY<2);
  assert.deepEqual(errors,[]);console.log('Compact footer',width,theme,size);await ctx.close();
 }
 console.log('PASS compact footer: five viewports, every link retained, responsive sizing, privacy controls and back-to-top.');
}finally{await browser.close();await vite.close()}
