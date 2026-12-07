import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SURVEY_QUESTIONS, SURVEY_VERSION } from '../shared/ev-survey.mjs';
import { EV_SURVEY_TITLES, surveyTitle, surveyChoiceLabel } from '../src/ev-survey-copy.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('EV-owner presentation copy is shorter without touching data keys or survey version', () => {
  assert.equal(SURVEY_VERSION, '2026-10-v2');
  assert.equal(Object.keys(EV_SURVEY_TITLES).length, SURVEY_QUESTIONS.length);
  for (const q of SURVEY_QUESTIONS) {
    assert.ok(surveyTitle(q).length > 10, q.id + ' is meaningful');
    assert.ok(surveyTitle(q).length <= q.title.length, q.id + ' has concise display copy');
  }
});

test('compact choice labels keep the original stored option values', () => {
  const q = SURVEY_QUESTIONS.find(q => q.id === 'follow_up_permission');
  assert.equal(surveyChoiceLabel(q, q.options[0]), 'Yes, one follow-up');
  assert.equal(surveyChoiceLabel(q, q.options[1]), 'No, thanks');
  assert.ok(q.options.includes('Yes, contact me once about this EV research'));
  assert.ok(q.options.includes('No, do not contact me'));
  const publicCharging = SURVEY_QUESTIONS.find(q => q.id === 'charging_main');
  assert.equal(surveyChoiceLabel(publicCharging, 'Mostly public chargers'), 'Public chargers');
  assert.equal(publicCharging.options.length, 5);
});

test('survey and trust dialog use their own teal/blue palette instead of the old orange', () => {
  for (const path of ['src/EVSurvey.css', 'src/EVSurveyTrust.css']) {
    const css = read(path);
    assert.match(css, /#43dac2/);
    assert.doesNotMatch(css, /#ff7554|#ff7756|#ff8966|rgba\(255,117,84/);
  }
  assert.match(read('src/EVSurvey.jsx'), /<details className="evs-help">/);
});
