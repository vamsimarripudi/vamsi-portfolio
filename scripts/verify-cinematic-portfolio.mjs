import { chromium } from 'playwright';
import { createServer } from 'vite';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
const vite=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'});
await vite.listen();
const origin='http://127.0.0.1:'+vite.httpServer.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
await mkdir('screenshots/cinematic',{recursive:true});
try{
 for(const viewport of [{width:1440,height:900},{width:820,height:1180},{width:390,height:844},{width:320,height:640}]){
  const context=await browser.newContext({viewport,reducedMotion:'no-preference',hasTouch:viewport.width<841,isMobile:viewport.width<841,deviceScaleFactor:1});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/corner/api/posts?*',route=>route.fulfill({json:{data:[{slug:'fixture-published-story',title:'Fixture: published story',category:'Life',excerpt:'A deterministic browser test fixture.',published_at:'2026-10-26T12:00:00Z',media:[]}]}}));
  await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Building useful things, sharing real stories.'}).waitFor();
  await page.getByRole('heading',{name:'Fixture: published story'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Read story'}).getAttribute('href'),'/corner/post/fixture-published-story');
  await page.waitForTimeout(1250);
  assert.equal(await page.locator('.cinematic-hero').evaluate(el=>getComputedStyle(el).alignItems),viewport.width>840?'center':'flex-end');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+viewport.width);
  await page.screenshot({path:'screenshots/cinematic/home-'+viewport.width+'.png',fullPage:true,animations:'disabled'});
  await page.getByRole('combobox',{name:'Motion preference'}).selectOption('minimal');
  assert.equal(await page.evaluate(()=>localStorage.getItem('portfolio-motion')),'minimal');
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.getByRole('combobox',{name:'Motion preference'}).inputValue(),'minimal');
  await page.getByRole('link',{name:'View my work'}).click();
  await page.waitForURL('**/work');
  assert.equal(errors.length,0,errors.join('\n'));
  await context.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const page=await context.newPage();
 await page.route('**/corner/api/posts?*',route=>route.fulfill({status:503,body:'unavailable'}));
 await page.goto(origin+'/');
 await page.getByRole('link',{name:'Explore Corner'}).waitFor();
 assert.equal(await page.locator('.cinematic-scroll svg').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.equal(await page.locator('.cinematic-line > span').first().evaluate(el=>getComputedStyle(el).transform),'none');
 await context.close();
 console.log('Cinematic browser acceptance passed');
}finally{await browser.close();await vite.close()}
