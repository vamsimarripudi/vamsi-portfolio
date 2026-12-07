import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('Sileo 0.1.6 replaces Sonner with no duplicate toast dependency', () => {
  const pkg = JSON.parse(read('package.json'));
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(pkg.dependencies.sileo, '0.1.6');
  assert.equal(pkg.dependencies.sonner, undefined);
  assert.equal(lock.packages['node_modules/sileo'].version, '0.1.6');
  assert.equal(lock.packages['node_modules/sonner'], undefined);
  assert.equal(existsSync(new URL('../src/EVSurveySonner.css', import.meta.url)), false);
});

test('EV survey has one Sileo toaster with validation, loading, error, success and safe discard', () => {
  const page = read('src/EVSurvey.jsx');
  assert.match(page, /import \{ Toaster, sileo \} from 'sileo'/);
  assert.match(page, /<Toaster[\s\S]*?position=\{toastPosition\}/);
  assert.match(page, /import '\.\/EVSurveySileo\.css'/);
  assert.match(page, /sileo\.warning|notify\('warning'/);
  assert.match(page, /notify\('error', 'Answer required'/);
  assert.match(page, /sileo\.promise\(/);
  assert.match(page, /loading: \{ title: 'Sending your responses/);
  assert.match(page, /success: \{ title: 'Response recorded'/);
  assert.match(page, /error: \{ title: 'Could not send responses'/);
  assert.match(page, /sileo\.action\(/);
  assert.match(page, /title: 'Discard',\s*onClick:/);
  assert.doesNotMatch(page, /toast\.|from 'sonner'|evs-error|window\.confirm\(/);
});

test('validation exposes accessible field descriptions without a second visible error panel', () => {
  const page = read('src/EVSurvey.jsx');
  const css = read('src/EVSurveySileo.css');
  assert.match(page, /aria-invalid=\{Boolean\(error\)\}/);
  assert.match(page, /aria-describedby=\{error \? "evs-validation-error"/);
  assert.match(page, /className="evs-sr-only" id="evs-validation-error"/);
  assert.match(css, /\.evs-sr-only\s*\{/);
  assert.match(css, /clip-path: inset\(50%\)/);
  assert.match(css, /\[data-sileo-viewport\]/);
  assert.match(css, /@media\(max-width:650px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test('Sileo text contrast and responsive position keep notifications out of the question area', () => {
  const page = read('src/EVSurvey.jsx');
  const css = read('src/EVSurveySileo.css');
  assert.match(page, /matchMedia\('\(min-width: 981px\)'\)/);
  assert.match(page, /'bottom-left' : 'top-center'/);
  assert.match(page, /position=\{toastPosition\}/);
  assert.match(page, /position: toastPosition/);
  assert.match(css, /\[data-sileo-viewport\] \[data-sileo-description\]/);
  assert.match(css, /color: #e6f5fa !important/);
  assert.match(css, /@media\(min-width:981px\)/);
  assert.match(css, /--sileo-width: min\(304px, 22vw\)/);
});
