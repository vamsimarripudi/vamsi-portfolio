import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const app=read('src/App.jsx'),styles=read('src/App.css');
test('public portfolio keeps four functional visitor paths and useful routes',()=>{
  for(const id of ['founder','collaborate','products','builder'])assert.match(app,new RegExp("id:'"+id+"'"));
  for(const route of ['/resume','/contact','/work/pakkafollow','/now','/engineering','/writing'])assert.ok(app.includes("'"+route+"'"),'missing visitor route '+route);
  assert.match(app,/aria-pressed=\{selected===item.id\}/);
  assert.match(app,/aria-live="polite"/);
  assert.match(app,/function VisitorRoutes\(\)/);
});
test('quick navigation and live work are accessible without changing private routes',()=>{
  assert.match(app,/function MobileQuickNav\(\)/);
  assert.match(app,/aria-label="Quick navigation"/);
  assert.match(app,/id="now" className="now-ledger"/);
  assert.match(read('src/components/CinematicHome.jsx'),/Current focus: PakkaFollow/);
  assert.match(app,/In development/);
  assert.match(app,/Engineering · Event Management/);
  assert.match(app,/path="\/track\/\*"/);
});
test('color identity and reduced-motion safety are preserved',()=>{
  assert.match(styles,/:root\{--bg:#f7f6f2;--surface:#efeee9;--ink:#171816;--muted:#686a63;--line:#cfcec5;--accent:#db4c2f;--lime:#bedb57/);
  assert.match(styles,/prefers-reduced-motion:reduce/);
  assert.match(styles,/\.mobile-quick-nav a\.active/);
  assert.match(styles,/\.visitor-route-options button\.is-selected/);
  assert.match(styles,/focus-visible/);
});

test('mobile navigation is delayed on the hero, swipeable and no longer hamburger based',()=>{assert.ok(app.includes('data-mobile-nav-visible'));assert.ok(app.includes("hero.getBoundingClientRect().bottom"));assert.ok(app.includes('className="mobile-nav-track"'));assert.doesNotMatch(app,/className="menu-button"/);assert.ok(app.includes('aria-label="Get in touch"'));assert.doesNotMatch(app.slice(app.indexOf('function Footer(){'),app.indexOf('const mobileLinks=')),/PublicMotionSettings|Motion preference/)});

test('public route and footer occupy stable, ordered layout boundaries; mobile header omits duplicate contact control',()=>{assert.ok(app.includes('className="portfolio-page-flow"'));assert.ok(app.includes('className="portfolio-route-slot">{content}</div><Footer key={pathname}/>'));const css=readFileSync(new URL('../src/PortfolioRefinement.css',import.meta.url),'utf8');assert.match(css,/\.portfolio-page-flow>\.portfolio-route-slot\{order:0;/);assert.match(css,/\.portfolio-page-flow>\.signature-footer\{order:1;/);assert.match(css,/@media\(max-width:840px\)\{\s*#root \.site-header\.polished-header \.header-contact[^{}]*\{display:none!important\}/);});
