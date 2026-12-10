import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localGreeting,hasSeenWelcome,rememberWelcome,WELCOME_SESSION_KEY} from '../src/components/welcomePolicy.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('welcome greeting changes according to local hour',()=>{
 for(const [hour,period] of [[0,'evening'],[4,'evening'],[5,'morning'],[11,'morning'],[12,'afternoon'],[16,'afternoon'],[17,'evening'],[23,'evening']])assert.equal(localGreeting(hour).period,period);
});
test('welcome is presentation-only once per tab, including storage failures',()=>{
 assert.equal(WELCOME_SESSION_KEY,'vm_welcome_seen_v1');
 assert.equal(hasSeenWelcome(),false);
 rememberWelcome();
 assert.equal(hasSeenWelcome(),true);
 const source=read('src/components/welcomePolicy.js');
 assert.ok(source.includes('sessionStorage.setItem(WELCOME_SESSION_KEY,\'1\')'));
 assert.doesNotMatch(source,/localStorage|document\.cookie|fetch\(|randomUUID/);
});
test('welcome uses top layer, GSAP split text and independent consent coordination',()=>{
 const app=read('src/App.jsx'),component=read('src/components/WelcomeRitual.jsx'),css=read('src/components/WelcomeRitual.css'),analytics=read('public/website-analytics.js');
 assert.ok(app.includes("{pathname==='/'&&<WelcomeRitual key=\"personal-welcome\"/>}"));
 for(const term of ['createPortal','showModal()','dialog.close()','SplitText.create','gsap.timeline','prefers-reduced-motion','aria-modal="true"','onCancel','pointercancel','vm:welcome-closed','/vm-mark.svg','rememberWelcome()'])assert.ok(component.toLowerCase().includes(term.toLowerCase()),term);
 for(const term of ['::backdrop','blur(18px)','@media(max-width:840px)','prefers-reduced-motion:reduce','data-welcome-active','max-height:100%','overflow:auto'])assert.ok(css.includes(term),term);
 assert.ok(analytics.includes("hasAttribute('data-welcome-active')"));
 assert.ok(analytics.includes("addEventListener('vm:welcome-closed',choicePrompt)"));
 assert.doesNotMatch(component,/fetch\(|sendBeacon\(|new Audio\(|document\.cookie/);
});

test('dismissal cannot get stuck if an animation clock is stalled',()=>{
 const source=read('src/components/WelcomeRitual.jsx');
 assert.ok(source.includes('window.setTimeout(finish,duration*1000+140)'));
 assert.ok(source.includes('clearTimeout(closeTimerRef.current)'));
 assert.ok(source.includes('catch{finish()}'));
});

test('welcome reflection cannot create a horizontal scroll area',()=>{const ui=read('src/components/WelcomeRitual.jsx'),css=read('src/components/WelcomeRitual.css');assert.match(ui,/className="welcome-effects"/);assert.match(css,/\.welcome-effects\{[^}]*overflow:hidden/);assert.match(css,/\.welcome-inner\{[^}]*overflow-x:hidden;overflow-y:auto/)});
