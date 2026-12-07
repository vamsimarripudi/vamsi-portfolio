import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createStoriesService} from '../src/stories-service.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const contents=(name)=>fs.readFileSync(path.join(root,name),'utf8');
const fixturePost={id:'published-story-1',slug:'the-quiet-letter',title:'The Quiet Letter',excerpt:'A deeply human story.',body:'Once there was a town.\n\nA letter arrived.',state:'published',type:'journal',tags:['Fiction'],published_at:'2026-11-07T08:00:00Z',updated_at:'2026-11-07T09:00:00Z',version:1};
const stories=createStoriesService({store:{all:()=>[fixturePost],listMedia:()=>[]},journalSeries:{assignment:()=>null},siteUrl:'https://example.org/corner',basePath:'/corner'});
test('library and detail use the same shared Corner header, footer and basePage',()=>{
 const src=contents('src/stories-ui.mjs');
 assert.match(src,/import \{basePage,header,footer,searchDialog\} from '\.\/ui\.mjs'/);
 const lib=stories.html('/stories');const detail=stories.html('/stories/book/the-quiet-letter');
 for(const html of [lib,detail]){
  assert.match(html,/corner-public-header/);assert.match(html,/site-footer/);
  assert.match(html,/class="corner-comfort sb-/);
  assert.match(html,/stories-unified\.css/);
  assert.match(html,/stories-library\.js/);
 }
 assert.match(detail,/stories\/read\/the-quiet-letter/);
});
test('original book animation and sound design remain intact',()=>{
 const code=contents('public/stories-reader.js'),markup=stories.html('/stories/read/the-quiet-letter');
 assert.match(code,/pointerProgress\(/);assert.match(code,/drawLeaf\(/);
 assert.match(code,/paperAudio\.move\(/);assert.match(code,/paperAudio\.land\(/);
 assert.match(markup,/data-corner-icon="sound"/);
 assert.match(markup,/data-corner-icon="page"/);
 const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'public/stories-paper.mp3'))).digest('hex');
 assert.equal(actual,'54fb0207885f8cdf46169c177ee456d2934cf526ea8c9bab5c7b906ce1336b1f');
});
test('ambient washes use 36–42 second cycles and never run in focused reading',()=>{
 const css=contents('public/corner-living-motion.css');
 assert.match(css,/36s/);assert.match(css,/42s/);assert.match(css,/38s/);
 assert.match(css,/data-v6-reading="focus"/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/corner-motion-paused/);
 assert.match(css,/\.reader-leaf,\.story-reader \.reader-book/);
});
test('shared motion durations are exactly the approved values',()=>{
 const css=contents('public/corner-living-motion.css');
 for(const [name,time] of [['fast','180ms'],['card','260ms'],['chapter','340ms'],['book','550ms']])assert.match(css,new RegExp(`--corner-motion-${name}:${time}`));
});
test('Stories Studio only runs confirmation animations after API successes',()=>{
 const s=contents('public/stories-studio.js');
 assert.match(s,/corner:stories:confirmed/);
 assert.ok(s.includes("await request(base+'/'+encodeURIComponent(p.id)+'/'+which,'POST',body)"));
 assert.match(s,/if\(which==='publish'\)motionConfirmed\('published'\)/);
 assert.match(s,/if\(!state\.dirty\)motionConfirmed\('saved'\)/);
 const studio=contents('src/stories-studio-ui.mjs');
 assert.match(studio,/stories-unified\.css/);
 assert.match(studio,/corner-living-motion\.css/);
 assert.match(studio,/data-corner-icon="pen"/);
});
test('no external animation library or external service is introduced',()=>{
 const s=contents('public/corner-living-motion.js');
 assert.doesNotMatch(s,/\bfetch\s*\(|XMLHttpRequest|WebSocket|new URL\(/);
 assert.match(s,/IntersectionObserver/);
 assert.match(s,/visibilitychange/);
});
test('unified tokens match Corner and still preserve distinctive book jackets',()=>{
 const css=contents('public/stories-unified.css');
 for(const token of ['--bg','#f8f7f3','--ink','#1c211d','--accent','#b96349'])assert.ok(css.includes(token));
 assert.match(css,/\.sb-library \.sb-cover/);
 assert.match(css,/data-studio-theme="dark"/);
});
test('historical one-time motion installer is not shipped in the active source tree',()=>{
 const installer=path.join(root,'../tools/apply-motion-to-repo.mjs');
 assert.equal(fs.existsSync(installer),false,
   'One-time migration scripts must not remain executable from the shipping source tree');
});
test('reader physics, licensed sound, Studio services and book assets remain available',()=>{
 const required=[
  'src/stories-model.mjs','src/stories-service.mjs','src/stories-studio.mjs',
  'public/stories-studio.css','public/stories-library.js','public/stories-reader.js',
  'public/stories-reader.css','public/stories-motion.mjs','public/stories-paper.mp3'
 ];
 for(const relative of required){
  const target=path.join(root,relative);
  assert.ok(fs.existsSync(target),relative+' remains present');
  assert.ok(fs.statSync(target).size>0,relative+' must not be empty');
 }
 const reader=contents('public/stories-reader.js');
 assert.match(reader,/pointerProgress\(/);
 assert.match(reader,/drawLeaf\(/);
 assert.match(reader,/paperAudio\.land\(/);
 assert.match(contents('public/stories-studio.js'),/corner:stories:confirmed/);
 assert.match(contents('public/stories-reader.css'),/reader-leaf/);
 const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'public/stories-paper.mp3'))).digest('hex');
 assert.equal(actual,'54fb0207885f8cdf46169c177ee456d2934cf526ea8c9bab5c7b906ce1336b1f');
});
