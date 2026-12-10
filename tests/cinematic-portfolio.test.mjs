import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('cinematic homepage uses existing content and actual destinations',()=>{
 const app=read('src/App.jsx'),hero=read('src/components/CinematicHome.jsx');
 assert.ok(app.includes('<CinematicHome projects={projects} profile={profile}/>'));
 assert.ok(hero.includes('{projects.length}'));
 assert.ok(hero.includes('/corner/api/posts?limit=1'));
 assert.ok(hero.includes('credentials:\'omit\''));
 assert.ok(hero.includes('!post.demo'));
 assert.ok(hero.includes('encodeURIComponent(post.slug)'));
 for(const route of ['/about','/work','/corner','/now'])assert.ok(hero.includes(route));
 assert.ok(app.includes('<VisitorRoutes/>'));
 assert.ok(app.includes('<PortfolioDiwali />'));
 assert.ok(app.includes('path="/track/*"'));
 assert.ok(app.includes('path="/ev-survey"'));
});
test('cinematic motion has responsive and accessibility gates and cleanup',()=>{
 const hero=read('src/components/CinematicHome.jsx'),css=read('src/components/CinematicHome.css'),motion=read('src/components/PublicRouteMotion.jsx');
 for(const term of ['gsap.matchMedia','ScrollTrigger','prefers-reduced-motion','navigator.connection?.saveData','mm.revert()','observer.disconnect()','visibilitychange','AbortController'])assert.ok(hero.includes(term),term);
 for(const term of ['@media(max-width:840px)','@media(max-width:440px)','prefers-reduced-motion:reduce','focus-visible','data-portfolio-motion=minimal'])assert.ok(css.includes(term),term);
 assert.ok(read('src/components/motionPreferences.js').includes('localStorage'));
 assert.ok(motion.includes('ctx.revert()'));
 assert.ok(!motion.includes("'/track'"));
});

test('the reference landscape is a separate verified local WebP and public styling remains scoped',()=>{
 const image=readFileSync(new URL('../public/images/cinematic-hero.webp',import.meta.url));
 assert.equal(image.subarray(0,4).toString(),'RIFF');
 assert.equal(image.subarray(8,12).toString(),'WEBP');
 const home=read('src/components/CinematicHome.jsx'),motion=read('src/components/PublicRouteMotion.jsx'),css=read('src/components/PublicEditorial.css');
 assert.ok(home.includes('/images/cinematic-hero.webp'));
 assert.ok(home.includes('alt="" fetchPriority="high"'));
 assert.ok(motion.includes('Flip.from('));
 assert.ok(motion.includes('Flip.getState('));
 assert.ok(motion.includes('data-public-portfolio-marker'));
 assert.ok(css.includes(':root:has([data-public-portfolio-marker])'));
 assert.ok(css.includes('prefers-reduced-motion:reduce'));
 for(const path of ['about','journey','work','now','uses','writing','engineering','resume','lab','contact','changelog'])assert.ok(motion.includes("'/" + path + "'"));
 assert.ok(!motion.includes("'/track'"));
});
