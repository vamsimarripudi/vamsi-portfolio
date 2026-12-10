import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {THESIS,CHAPTERS,ROADMAP,TARGETS,QUESTION_GROUPS,ALL_QUESTIONS,PUBLIC_PRODUCTS,findQuestions,chapterId,AI_STEPS,BUSINESS_MODELS} from '../shared/founder-thesis.mjs';
import {PRODUCTS} from '../shared/experience.mjs';
import {staticRouteMeta} from '../src/seo.js';
test('ten substantive chapters, five stages and sixty reviewed questions have stable unique identifiers',()=>{
 assert.equal(CHAPTERS.length,10);assert.equal(ROADMAP.length,5);assert.equal(QUESTION_GROUPS.length,10);assert.equal(ALL_QUESTIONS.length,60);assert.equal(new Set(CHAPTERS.map(c=>c.id)).size,10);assert.equal(new Set(ALL_QUESTIONS.map(q=>q.id)).size,60);assert.equal(new Set(ALL_QUESTIONS.map(q=>q.question)).size,60);
 assert.ok(CHAPTERS.every(c=>c.paragraphs.length>=2&&c.paragraphs.join(' ').length>300));assert.ok(ALL_QUESTIONS.every(q=>q.answer.length>=85));assert.ok(ROADMAP.every(r=>r.priorities.length===3&&r.gate.length>50));assert.equal(AI_STEPS.length,5);assert.equal(BUSINESS_MODELS.length,5);
});
test('approved ambitions stay explicitly aspirational and not invented current achievements',()=>{
 assert.equal(THESIS.target,'₹500 crore');assert.equal(THESIS.targetDate,'November 2031');assert.match(THESIS.targetNote,/not the company’s present valuation/);assert.equal(THESIS.schoolTarget,'100 schools');assert.match(THESIS.schoolNote,/Not a statement of existing customers/);assert.equal(THESIS.incorporation,'1 July 2026');assert.equal(TARGETS.length,9);
 assert.ok(ROADMAP[0].year==='2026–2027'&&ROADMAP.at(-1).year==='2030–2031');assert.deepEqual(PUBLIC_PRODUCTS,PRODUCTS);assert.deepEqual(PUBLIC_PRODUCTS.map(p=>p.status),['Active','Public beta','Coming soon','Coming soon']);assert.ok(staticRouteMeta['/kravia']&&!staticRouteMeta['/kravia'].noindex);
});
test('local search supports categories, multiple keywords, whitespace and no results',()=>{
 assert.equal(findQuestions().length,60);assert.equal(findQuestions('','ai').length,6);assert.ok(findQuestions('  ₹500   crore ').some(q=>q.question.includes('₹500 crore')));assert.equal(findQuestions('zzzzunmatched').length,0);assert.equal(findQuestions('valuation','ai').length,0);assert.equal(chapterId('roadmap'),'roadmap');assert.equal(chapterId('unknown'),null);
});
test('thesis UI uses real brand asset, deep links, accessible controls, complete print and motion preferences',()=>{
 const source=readFileSync(new URL('../src/components/FounderThesis.jsx',import.meta.url),'utf8'),css=readFileSync(new URL('../src/components/FounderThesis.css',import.meta.url),'utf8'),seo=readFileSync(new URL('../scripts/prerender-seo.mjs',import.meta.url),'utf8');
 for(const text of ['/brand/kravia-official.png','aria-current','aria-expanded','<progress','window.print()','navigator.clipboard.writeText','MOTION_EVENT','prefers-reduced-motion','/contact?channel=kravia','thesis-print-only'])assert.ok(source.includes(text),text);
 assert.match(css,/@media print/);assert.match(css,/position:sticky/);assert.match(css,/\.thesis-print-only\{display:block!important\}/);assert.ok(seo.includes('QUESTION_GROUPS.map'));assert.ok(seo.includes('CHAPTERS.map'));
});

test('public professional identity is CTO without changing the approved five-year ambition',()=>{
 const app=readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8'),desk=readFileSync(new URL('../src/components/FounderDesk.jsx',import.meta.url),'utf8'),thesis=readFileSync(new URL('../src/components/FounderThesis.jsx',import.meta.url),'utf8'),meta=readFileSync(new URL('../src/seo.js',import.meta.url),'utf8');
 assert.match(app,/CTO at KRAVIA PRIVATE LIMITED/);assert.match(desk,/CTO’S DESK/);assert.match(thesis,/Ask the CTO/);assert.match(meta,/Vamsi Marripudi — CTO/);assert.ok(ALL_QUESTIONS.some(q=>q.question==='What is the CTO’s role?'));assert.equal(THESIS.target,'₹500 crore');assert.equal(THESIS.targetDate,'November 2031');assert.equal(ROADMAP.length,5);
 for(const source of [app,desk,thesis,meta])assert.doesNotMatch(source,/Founder Engineer|Ask the Founder|FOUNDER’S DESK/);
});
