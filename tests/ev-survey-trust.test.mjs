import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('EV survey displays an honest security and privacy explanation without pretending to be end-to-end encrypted', () => {
  const trust = read('src/EVSurveyTrust.jsx');
  assert.match(trust, /Encrypted in transit/);
  assert.match(trust, /HTTPS protects answers/);
  assert.match(trust, /not end-to-end encryption/);
  assert.match(trust, /No OTP or payment/);
  assert.match(trust, /Phone only with your permission/);
  assert.match(trust, /to="\/privacy"/);
  assert.match(trust, /to="\/"/);
  assert.doesNotMatch(trust, /fully encrypted|100% secure|guaranteed safe/i);
});

test('first-visit trust overlay can be dismissed and reopened without changing consent or questionnaire', () => {
  const survey = read('src/EVSurvey.jsx');
  const overlay = read('src/EVSurveyTrust.jsx');
  assert.match(survey, /sessionStorage\.getItem\(TRUST_EXPLAINED_KEY\)/);
  assert.match(survey, /sessionStorage\.setItem\(TRUST_EXPLAINED_KEY, '1'\)/);
  assert.match(survey, /aria-label="Security & privacy"/);
  assert.match(survey, /<EVSurveyTrust open=\{trustOpen\} onDismiss=\{dismissTrust\}\/>/);
  assert.match(overlay, /showModal\(\)/);
  assert.match(overlay, /onCancel=\{\(event\) => \{ event\.preventDefault\(\); onDismiss\(\); \}\}/);
  assert.match(survey, /const beginSurvey = \(\) => \{/);
  assert.match(survey, /if \(!draft\.consent\)/);
  assert.match(survey, /patch\(\{ step: 0 \}\)/);
});

test('overlay has accessible name and responsive, reduced-motion CSS', () => {
  const overlay = read('src/EVSurveyTrust.jsx');
  const css = read('src/EVSurveyTrust.css');
  assert.match(overlay, /aria-labelledby="evs-trust-title"/);
  assert.match(overlay, /aria-describedby="evs-trust-summary"/);
  assert.match(overlay, /aria-label="Close security information"/);
  assert.match(css, /@media\(max-width:560px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /::backdrop/);
});
