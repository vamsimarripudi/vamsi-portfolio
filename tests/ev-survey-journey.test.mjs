import test from 'node:test';
import assert from 'node:assert/strict';
import { SURVEY_QUESTIONS, SURVEY_VERSION, validateSurveyAnswers } from '../shared/ev-survey.mjs';
import {
  SURVEY_DISPLAY_QUESTIONS, SURVEY_ORDER_VERSION,
  stepFromSavedDraft, nextSurveyStep, previousSurveyStep,
} from '../src/ev-survey-journey.mjs';

const answers = { follow_up_permission: 'No, do not contact me' };

test('EV owner journey is vehicle-first while retaining all original question IDs and backend schema', () => {
  assert.equal(SURVEY_VERSION, '2026-10-v2');
  assert.equal(SURVEY_QUESTIONS[0].id, 'participant_name', 'original stored and CSV order remains untouched');
  assert.equal(SURVEY_DISPLAY_QUESTIONS[0].id, 'ev_model');
  assert.deepEqual(SURVEY_DISPLAY_QUESTIONS.slice(-3).map(q => q.id),
    ['participant_name', 'follow_up_permission', 'participant_phone']);
  assert.equal(SURVEY_DISPLAY_QUESTIONS.length, SURVEY_QUESTIONS.length);
  assert.deepEqual(new Set(SURVEY_DISPLAY_QUESTIONS.map(q => q.id)),
    new Set(SURVEY_QUESTIONS.map(q => q.id)));
});

test('old in-progress v2 drafts migrate by question ID rather than being discarded or losing answers', () => {
  const oldStep = SURVEY_QUESTIONS.findIndex(q => q.id === 'charging_failure');
  assert.equal(SURVEY_DISPLAY_QUESTIONS[stepFromSavedDraft({ step: oldStep })].id, 'charging_failure');
  assert.equal(stepFromSavedDraft({ step: -1 }), -1);
  assert.equal(stepFromSavedDraft({ step: SURVEY_QUESTIONS.length }), SURVEY_DISPLAY_QUESTIONS.length);
  assert.equal(stepFromSavedDraft({ step: 8, orderVersion: SURVEY_ORDER_VERSION }), 8);
});

test('the form never asks for a phone number after a participant declines contact', () => {
  const permissionIndex = SURVEY_DISPLAY_QUESTIONS.findIndex(q => q.id === 'follow_up_permission');
  const phoneIndex = SURVEY_DISPLAY_QUESTIONS.findIndex(q => q.id === 'participant_phone');
  assert.equal(permissionIndex + 1, phoneIndex);
  assert.equal(nextSurveyStep(permissionIndex, answers), SURVEY_DISPLAY_QUESTIONS.length);
  assert.equal(previousSurveyStep(SURVEY_DISPLAY_QUESTIONS.length, answers), permissionIndex);
  const optedIn = { follow_up_permission: 'Yes, contact me once about this EV research' };
  assert.equal(nextSurveyStep(permissionIndex, optedIn), phoneIndex);
  assert.equal(previousSurveyStep(SURVEY_DISPLAY_QUESTIONS.length, optedIn), phoneIndex);
  assert.equal(validateSurveyAnswers({ participant_phone: '9999999999', ...answers }).errors.participant_phone,
    'Remove the phone number because the owner declined follow-up.');
});

test('normal backward navigation is preserved, including the initial consent step', () => {
  assert.equal(previousSurveyStep(0, {}), -1);
  assert.equal(previousSurveyStep(5, {}), 4);
  assert.equal(nextSurveyStep(0, {}), 1);
});
