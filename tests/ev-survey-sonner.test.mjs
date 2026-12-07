import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('Sonner is pinned and scoped to the EV survey', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies.sonner, '2.0.8');
  const page = read('src/EVSurvey.jsx');
  assert.match(page, /import \{ Toaster, toast \} from 'sonner'/);
  assert.match(page, /<Toaster[\s\S]*?theme="dark"[\s\S]*?position="top-center"/);
  assert.match(page, /toastOptions=\{\{ className: 'evs-sonner-toast' \}\}/);
  assert.match(page, /import '\.\/EVSurveySonner\.css'/);
  assert.doesNotMatch(page, /window\.confirm\(/, 'native blocking confirmation must be replaced');
});

test('EV survey keeps inline accessible errors and uses transient Sonner feedback', () => {
  const page = read('src/EVSurvey.jsx');
  assert.match(page, /role="alert"/, 'errors must also remain in the form');
  assert.match(page, /toast\.warning\('Consent required'/);
  assert.match(page, /toast\.error\('Answer required'/);
  assert.match(page, /toast\.loading\('Sending your responses/);
  assert.match(page, /toast\.success\('Response recorded'/);
  assert.match(page, /toast\.error\('Could not send responses'/);
  assert.match(page, /toast\.warning\('Discard your answers\?'/);
  assert.match(page, /action: \{ label: 'Discard'/);
  assert.match(page, /cancel: \{ label: 'Keep'/);
  assert.match(page, /credentials: 'same-origin'/);
  assert.match(page, /if \(!response\.ok \|\| !result\.ok\) throw new Error/);
});

test('toast styling remains scoped, touch-friendly and respects reduced motion', () => {
  const css = read('src/EVSurveySonner.css');
  assert.match(css, /evs-sonner/);
  assert.match(css, /#43dac2/);
  assert.match(css, /@media\(max-width:650px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});
