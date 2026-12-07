// Presentation order only. Keep shared question IDs, options, version, and CSV schema unchanged.
import { SURVEY_QUESTIONS } from '../shared/ev-survey.mjs';

export const SURVEY_DISPLAY_QUESTIONS = Object.freeze([
  ...SURVEY_QUESTIONS.filter(q => q.section === 'Your EV'),
  ...SURVEY_QUESTIONS.filter(q => q.section === 'Real experiences'),
  ...SURVEY_QUESTIONS.filter(q => q.section === 'Service & expense'),
  ...SURVEY_QUESTIONS.filter(q => q.section === 'Current solutions'),
  ...SURVEY_QUESTIONS.filter(q => q.section === 'Product validation'),
  ...SURVEY_QUESTIONS.filter(q => q.section === 'Basic details'),
]);

export const SURVEY_ORDER_VERSION = 'vehicle-first-v1';
const noFollowUp = 'No, do not contact me';

export function stepFromSavedDraft(saved) {
  if (saved.step === -1 || saved.step === SURVEY_DISPLAY_QUESTIONS.length) return saved.step;
  if (saved.orderVersion === SURVEY_ORDER_VERSION) return saved.step;
  // Existing v2 drafts stored the old question index; resolve by ID to preserve answers.
  const oldQuestion = SURVEY_QUESTIONS[saved.step];
  return oldQuestion ? SURVEY_DISPLAY_QUESTIONS.findIndex(q => q.id === oldQuestion.id) : -1;
}

export function nextSurveyStep(index, answers) {
  const question = SURVEY_DISPLAY_QUESTIONS[index];
  if (question?.id === 'follow_up_permission' && answers.follow_up_permission === noFollowUp)
    return SURVEY_DISPLAY_QUESTIONS.length; // Do not ask for a phone after the user declined.
  return Math.min(index + 1, SURVEY_DISPLAY_QUESTIONS.length);
}

export function previousSurveyStep(index, answers) {
  if (index === SURVEY_DISPLAY_QUESTIONS.length && answers.follow_up_permission === noFollowUp)
    return Math.max(0, index - 2);
  return Math.max(-1, index - 1);
}
