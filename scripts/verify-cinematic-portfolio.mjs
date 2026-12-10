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
  await page.getByRole('button',{name:'Enter my world'}).click();
  await page.locator('.welcome-dialog').waitFor({state:'detached'});
  await page.getByRole('heading',{name:'Building useful things, sharing real stories.'}).waitFor();
  await page.getByRole('heading',{name:'Fixture: published story'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'Read story'}).getAttribute('href'),'/corner/post/fixture-published-story');
  // The desktop header retains its controls. Mobile moves them to the visitor dock.
  const consent=page.getByRole('button',{name:'Keep off',exact:true});
  if(await consent.isVisible())await consent.click();
  const mobile=viewport.width<=840,dockControls=page.getByRole('button',{name:'Visitor controls'});
  if(mobile){await dockControls.click();await page.locator('.experience-dock-menu').waitFor();assert.ok(await page.locator('.dock-mobile-tool').last().isVisible());}
  const search=mobile?page.locator('.experience-dock-menu').getByRole('button',{name:'Open command menu'}):page.locator('.site-header').getByRole('button',{name:'Open command menu'});
  assert.ok(await search.isVisible(),'search is reachable at '+viewport.width);
  await search.click();
  await page.getByRole('dialog').waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({state:'hidden'});
  if(!mobile)assert.ok(await page.locator('.site-header').getByRole('button',{name:/Theme:/}).isVisible());
  await page.locator('.cinematic-landscape.has-photo').waitFor();
  assert.ok(await page.locator('.cinematic-photo').evaluate(img=>img.complete&&img.naturalWidth===889));
  await page.waitForTimeout(1250);
  assert.equal(await page.locator('.cinematic-hero').evaluate(el=>getComputedStyle(el).alignItems),viewport.width>840?'center':'flex-end');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+viewport.width);
  await page.screenshot({path:'screenshots/cinematic/home-'+viewport.width+'.png',fullPage:false,animations:'disabled'});
  if(viewport.width===1440||viewport.width===390)await page.screenshot({path:'screenshots/cinematic/full-home-'+viewport.width+'.png',fullPage:true,animations:'disabled'});
  await page.getByRole('combobox',{name:'Motion preference'}).selectOption('minimal');
  assert.equal(await page.evaluate(()=>localStorage.getItem('portfolio-motion')),'minimal');
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.getByRole('combobox',{name:'Motion preference'}).inputValue(),'minimal');
  await page.getByRole('link',{name:'View my work'}).click();
  await page.waitForURL('**/work');
  await page.locator('[data-public-portfolio-marker]').waitFor({state:'attached'});
  await page.locator('main h1').waitFor();
  const dock=page.getByRole('button',{name:'Visitor controls'});await dock.waitFor();await dock.click();
  await page.waitForFunction(()=>document.querySelector('.experience-dock-button')?.getAttribute('aria-expanded')==='true');
  await page.locator('.experience-dock-menu select[aria-label="Dock motion preference"]').selectOption('cinematic');
  assert.equal(await page.evaluate(()=>localStorage.getItem('portfolio-motion')),'cinematic');await dock.click();
  await page.locator('[data-project-card="pakkafollow"] a[href="/work/pakkafollow"]').click();
  await page.waitForURL('**/work/pakkafollow');
  await page.getByRole('heading',{name:'PakkaFollow',exact:true}).waitFor();
  if(viewport.width===1440||viewport.width===390){
    await page.waitForTimeout(750);
    await page.screenshot({path:'screenshots/cinematic/project-'+viewport.width+'.png',fullPage:false,animations:'disabled'});
    for(const route of ['/about','/now','/uses','/writing','/writing/building-for-changing-context','/engineering','/lab','/resume','/contact','/changelog']){
      await page.goto(origin+route,{waitUntil:'domcontentloaded'});
      await page.locator('main h1').first().waitFor();
      assert.equal(await page.locator('[data-public-portfolio-marker]').count(),1,route);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow '+viewport.width);
      if(['/about','/now','/uses','/writing','/contact'].includes(route)){await page.waitForTimeout(700);await page.screenshot({path:'screenshots/cinematic/'+route.slice(1)+'-'+viewport.width+'.png',fullPage:false,animations:'disabled'})}
    }
  }

  assert.equal(errors.length,0,errors.join('\n'));
  await context.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const page=await context.newPage();
 await page.route('**/corner/api/posts?*',route=>route.fulfill({status:503,body:'unavailable'}));
 await page.goto(origin+'/');
 await page.getByRole('button',{name:'Enter my world'}).click();
 await page.getByRole('link',{name:'Explore Corner'}).waitFor();
 assert.equal(await page.locator('.cinematic-scroll svg').evaluate(el=>getComputedStyle(el).animationName),'none');
 assert.equal(await page.locator('.cinematic-line > span').first().evaluate(el=>getComputedStyle(el).transform),'none');
 await context.close();
 console.log('Cinematic browser acceptance passed');
}finally{await browser.close();await vite.close()}
