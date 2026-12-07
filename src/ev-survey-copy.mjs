// Presentation-only copy: preserve shared question keys, options and survey version.
export const EV_SURVEY_TITLES = Object.freeze({
  participant_name: 'What should we call you?',
  follow_up_permission: 'Can we contact you once?',
  participant_phone: 'Phone for follow-up',
  ev_model: 'Which EV do you drive?',
  ownership: 'How long have you owned it?',
  city: 'Where do you usually drive?',
  charging_main: 'Where do you charge most?',
  biggest_problem: 'Your biggest EV frustration?',
  last_incident: 'What happened last time?',
  experienced_problems: 'Which issues have you faced?',
  issue_frequency: 'How often in the last 3 months?',
  charging_failure: 'Has a charger disrupted a trip?',
  quote_confusion: 'Ever received a confusing repair quote?',
  warranty_experience: 'Any warranty difficulties?',
  cost_range: 'What did your worst issue cost?',
  time_lost: 'How much time did you lose?',
  how_resolved: 'How did you try to solve it?',
  info_gap: 'What is hardest to verify?',
  paid_help: 'Have you paid for EV help?',
  primary_issue: 'Which ONE issue would you fix?',
  review_value: 'Would an independent repair review help?',
  pay_for_review: 'Would you pay to review an unclear quote?',
  max_price: 'What would you pay for that review?',
  trust_needs: 'What would earn your trust?',
  interview_notes: 'Anything else to share?',
});

const CHOICE_LABELS = {
  follow_up_permission: {
    'Yes, contact me once about this EV research': 'Yes, one follow-up',
    'No, do not contact me': 'No, thanks',
  },
  charging_main: {
    'At home, private parking': 'Home charger',
    'At my apartment or shared parking': 'Apartment / shared',
    'Mostly public chargers': 'Public chargers',
    'A mix of home and public': 'Home + public',
  },
  experienced_problems: {
    'Faulty or unavailable public charger': 'Charger unavailable',
    'Charging payment or app problem': 'Charging app / payment',
    'Inaccurate range estimate': 'Range estimate',
    'Trip delayed or cancelled': 'Trip delayed / cancelled',
    'Unclear repair or service charges': 'Unclear repair cost',
    'Warranty confusion or dispute': 'Warranty dispute',
    'Service centre or parts delay': 'Service / parts delay',
    'Battery health or resale uncertainty': 'Battery / resale doubts',
  },
  info_gap: {
    'Real charger availability': 'Working chargers',
    'Actual driving range': 'Real driving range',
    'Fair repair costs': 'Fair repair prices',
    'Warranty coverage or exclusions': 'Warranty coverage',
    'Qualified repair support': 'Reliable repair help',
    'Battery health or resale evidence': 'Battery / resale proof',
  },
  primary_issue: {
    'Reliable public charging': 'Working public chargers',
    'Charging costs and payments': 'Charging costs / payment',
    'Accurate range and trip planning': 'Range & trip planning',
    'Repair and service transparency': 'Clear repair prices',
    'Warranty and claim support': 'Warranty help',
    'Battery health and resale trust': 'Battery & resale trust',
  },
  pay_for_review: {
    'Maybe, depending on the case': 'Maybe, depends on case',
    'I would not need this': 'I would not need it',
  },
  max_price: {
    '₹699 or more': '₹699+',
  },
};
export const surveyTitle = question => EV_SURVEY_TITLES[question.id] || question.title;
export const surveyChoiceLabel = (question, value) => CHOICE_LABELS[question.id]?.[value] || value;
