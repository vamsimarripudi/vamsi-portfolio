import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Toaster, sileo } from 'sileo';
import { FiArrowLeft, FiArrowRight, FiCheck, FiCheckCircle, FiChevronRight, FiClock, FiInfo, FiLock, FiRotateCcw, FiShield } from 'react-icons/fi';
import { SURVEY_QUESTIONS, SURVEY_VERSION, validateSurveyAnswers } from '../shared/ev-survey.mjs';
import './EVSurvey.css';
import EVSurveyTrust from './EVSurveyTrust.jsx';
import { surveyChoiceLabel, surveyTitle } from './ev-survey-copy.mjs';
import { SURVEY_DISPLAY_QUESTIONS, SURVEY_ORDER_VERSION, stepFromSavedDraft, nextSurveyStep, previousSurveyStep } from './ev-survey-journey.mjs';
import './EVSurveyLean.css';
import './EVSurveySileo.css';

const STORAGE_KEY = 'vm-ev-owner-interview-v2';
const EXPIRY = 7 * 24 * 60 * 60 * 1000;
const TRUST_EXPLAINED_KEY = 'vm-ev-survey-trust-explained-v1';
function trustExplainedThisSession() {
  try { return sessionStorage.getItem(TRUST_EXPLAINED_KEY) === '1'; } catch { return false; }
}
const freshDraft = () => ({ step: -1, answers: {}, consent: false, submissionId: crypto.randomUUID() });

function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.version === SURVEY_VERSION && Date.now() - saved.savedAt < EXPIRY &&
      Number.isInteger(saved.step) && saved.step >= -1 && saved.step <= SURVEY_QUESTIONS.length &&
      typeof saved.answers === 'object' && saved.answers && typeof saved.submissionId === 'string') {
      return { step: stepFromSavedDraft(saved), answers: saved.answers, consent: saved.consent === true, submissionId: saved.submissionId };
    }
  } catch { /* Unavailable browser storage is not a blocker. */ }
  return freshDraft();
}

function valueLabel(value) { return Array.isArray(value) ? value.join(', ') : (value || 'Skipped'); }
function Option({ selected, children, onClick, label, multiple = false }) {
  return <button type="button" className={'evs-choice' + (selected ? ' is-selected' : '')} aria-label={label} aria-pressed={selected} onClick={onClick}>
    <span className={'evs-choice-mark' + (multiple ? ' evs-square' : '')}>{selected && <FiCheck aria-hidden="true"/>}</span>
    <span>{children}</span>
    <FiChevronRight className="evs-choice-chevron" aria-hidden="true"/>
  </button>;
}

function QuestionInput({ question, answer, onChange, onAdvance, error }) {
  const textareaRef = useRef(null);
  useLayoutEffect(() => {
    if (question.type !== 'long' || !textareaRef.current) return;
    const field = textareaRef.current;
    const resize = () => {
      field.style.height = 'auto';
      // Keep a short initial field; grow with multiline answers, then scroll inside.
      const cap = Math.max(94, Math.min(240, Math.floor(window.innerHeight * .32)));
      const natural = field.scrollHeight + 2;
      field.style.height = Math.min(Math.max(96, natural), cap) + 'px';
      field.style.overflowY = natural > cap ? 'auto' : 'hidden';
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [question.id, question.type, answer]);
  if (question.type === 'single') return <div className="evs-options" role="group" aria-label={question.title} aria-describedby={error ? "evs-validation-error" : undefined}>{question.options.map((option) =>
    <Option key={option} label={option} selected={answer === option} onClick={() => onChange(option)}>{surveyChoiceLabel(question, option)}</Option>
  )}</div>;
  if (question.type === 'multi') return <><p className="evs-inline-help">Choose all that apply.</p><div className="evs-options" role="group" aria-label={question.title} aria-describedby={error ? "evs-validation-error" : undefined}>{question.options.map((option) =>
    <Option key={option} label={option} multiple selected={Array.isArray(answer) && answer.includes(option)} onClick={() => {
      const before = Array.isArray(answer) ? answer : [];
      const exclusive = ['None of these', 'Nothing is particularly difficult'];
      if (before.includes(option)) onChange(before.filter(item => item !== option));
      else if (exclusive.includes(option)) onChange([option]);
      else onChange([...before.filter(item => !exclusive.includes(item)), option]);
    }}>{surveyChoiceLabel(question, option)}</Option>
  )}</div></>;
  return question.type === 'long'
    ? <textarea id={'evs-'+question.id} className="evs-textfield evs-textarea" ref={textareaRef} aria-invalid={Boolean(error)} aria-describedby={error ? "evs-validation-error" : undefined} rows={3} maxLength={1500} placeholder={question.placeholder || 'Your answer'} value={answer || ''} onChange={event => onChange(event.target.value)}/>
    : <input id={'evs-'+question.id} className="evs-textfield" aria-invalid={Boolean(error)} aria-describedby={error ? "evs-validation-error" : undefined} type={question.type === 'phone' ? 'tel' : 'text'} inputMode={question.type === 'phone' ? 'tel' : undefined} autoComplete={question.type === 'phone' ? 'tel-national' : 'off'} enterKeyHint="next" onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); onAdvance(); } }} maxLength={question.type === 'phone' ? 20 : 120} placeholder={question.placeholder || 'Your answer'} value={answer || ''} onChange={event => onChange(event.target.value)}/>;
}

export default function EVSurvey() {
  const [draft, setDraft] = useState(loadDraft);
  const [trustOpen, setTrustOpen] = useState(() => !trustExplainedThisSession());
  const [toastPosition, setToastPosition] = useState(() =>
    window.matchMedia('(min-width: 981px)').matches ? 'bottom-left' : 'top-center');
  const headingRef = useRef(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const index = draft.step;
  const current = SURVEY_DISPLAY_QUESTIONS[index];
  const review = index === SURVEY_DISPLAY_QUESTIONS.length;
  const started = index >= 0;
  const progress = Math.round(Math.min(Math.max(index, 0), SURVEY_DISPLAY_QUESTIONS.length) / SURVEY_DISPLAY_QUESTIONS.length * 100);

  useEffect(() => {
    const body = document.body;
    const root = document.documentElement;
    const header = document.querySelector('.site-header');
    const syncFrame = () => {
      const bottom = header?.getBoundingClientRect().bottom || 0;
      root.style.setProperty('--evs-frame-top', Math.max(0, Math.ceil(bottom)) + 'px');
    };
    body.classList.add('ev-survey-active');
    syncFrame();
    const observer = header && 'ResizeObserver' in window ? new window.ResizeObserver(syncFrame) : null;
    observer?.observe(header);
    window.addEventListener('resize', syncFrame);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncFrame);
      body.classList.remove('ev-survey-active');
      root.style.removeProperty('--evs-frame-top');
    };
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 981px)');
    const syncPosition = () => setToastPosition(query.matches ? 'bottom-left' : 'top-center');
    query.addEventListener('change', syncPosition);
    return () => query.removeEventListener('change', syncPosition);
  }, []);

  useEffect(() => { if (started && !complete) headingRef.current?.focus({ preventScroll: true }); }, [index, started, complete]);
  useEffect(() => {
    if (complete) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...draft, version: SURVEY_VERSION, orderVersion: SURVEY_ORDER_VERSION, savedAt: Date.now() })); }
    catch { /* A working form does not require local storage. */ }
  }, [draft, complete]);

  const notify = (type, title, description) => {
    sileo.clear(toastPosition);
    sileo[type]({ title, description, duration: 3500, position: toastPosition });
  };
  const patch = (change) => {
    setError('');
    sileo.clear(toastPosition);
    setDraft(previous => ({ ...previous, ...change }));
  };
  const answer = (value) => patch({ answers: { ...draft.answers, [current.id]: value, ...(current.id === 'follow_up_permission' && value === 'No, do not contact me' ? { participant_phone: '' } : {}) } });
  const next = () => {
    const state = validateSurveyAnswers({ [current.id]: draft.answers[current.id], ...(current.id === 'participant_phone' ? { follow_up_permission: draft.answers.follow_up_permission } : {}) });
    if (state.errors[current.id]) {
      setError(state.errors[current.id]);
      notify('error', 'Answer required', state.errors[current.id]);
      return;
    }
    document.activeElement?.blur?.();
    patch({ step: nextSurveyStep(index, draft.answers) });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };
  const back = () => { document.activeElement?.blur?.(); patch({ step: previousSurveyStep(index, draft.answers) }); window.scrollTo({ top: 0, behavior: 'auto' }); };
  const submit = async () => {
    const checked = validateSurveyAnswers(draft.answers);
    if (!checked.ok) {
      const first = SURVEY_DISPLAY_QUESTIONS.findIndex(q => checked.errors[q.id]);
      patch({ step: first < 0 ? 0 : first });
      setError('Please complete this required answer.');
      notify('error', 'Check your answers', 'Complete the required response before sending.');
      return;
    }
    if (!draft.consent) {
      setError('Participant consent is required.');
      notify('warning', 'Consent required', 'Please agree before submitting.');
      return;
    }
    setBusy(true);
    setError('');
    sileo.clear(toastPosition);
    try {
      const referenceId = await sileo.promise(
        async () => {
          const response = await fetch('/api/ev-survey', {
            method: 'POST', credentials: 'same-origin', cache: 'no-store',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ surveyVersion: SURVEY_VERSION, submissionId: draft.submissionId, answers: checked.answers, consent: true, website: honeypot }),
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok || !result.ok) throw new Error(result.message || 'Could not submit this interview.');
          return result.referenceId;
        },
        {
          loading: { title: 'Sending your responses…', description: 'Please keep this tab open.' },
          success: { title: 'Response recorded', description: 'Saved privately. Thank you.' },
          error: { title: 'Could not send responses', description: 'Your answers remain on this device. Please retry.' },
          position: toastPosition,
        },
      );
      setComplete(referenceId);
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* No-op */ }
    } catch (submitError) {
      setError(submitError.message || 'Submission unavailable. Your answers are still on this device.');
    } finally { setBusy(false); }
  };
  const reset = () => { setComplete(''); setError(''); setHoneypot(''); setDraft(freshDraft()); };
  const discardDraft = () => {
    sileo.clear(toastPosition);
    sileo.action({
      title: 'Discard this draft?',
      description: 'Your answers stay unless you confirm.',
      position: toastPosition,
      duration: 9000,
      button: {
        title: 'Discard',
        onClick: () => {
          reset();
          notify('success', 'Draft discarded', 'The saved answers on this device were cleared.');
        },
      },
    });
  };
  const beginSurvey = () => {
    if (!draft.consent) {
      setError('Please confirm the participant agrees before beginning.');
      notify('warning', 'Consent required', 'Tick the checkbox to begin.');
      return;
    }
    patch({ step: 0 });
  };
  const dismissTrust = () => {
    try { sessionStorage.setItem(TRUST_EXPLAINED_KEY, '1'); } catch { /* Keep the dialog optional if session storage is disabled. */ }
    setTrustOpen(false);
  };

  return <main className="evs-page" id="main-content">
    <Toaster
      theme="dark"
      position={toastPosition}
      offset={{
        top: 'calc(var(--evs-frame-top, 84px) + 14px)',
        bottom: 'max(18px, env(safe-area-inset-bottom))',
        left: 'max(16px, env(safe-area-inset-left))',
      }}
      options={{ fill: '#0b2938', roundness: 14, duration: 3500 }}
    />
    <div className="evs-frame">
      <div className="evs-topline">
        <span>EV OWNER RESEARCH <span aria-hidden="true">/</span> INDIA</span>
        <button type="button" className="evs-top-private evs-security-trigger" aria-label="Security & privacy" aria-haspopup="dialog" onClick={() => setTrustOpen(true)}><FiLock aria-hidden="true"/><span className="evs-security-desktop">Security & privacy</span><span className="evs-security-mobile">Safety info</span></button>
      </div>

      <div className="evs-shell">
        <section className="evs-intro" aria-label="About the EV owner study">
          <div className="evs-story-copy">
            <p className="evs-kicker">INDEPENDENT RESEARCH</p>
            <h1>Your EV.<br/><em>Your say.</em></h1>
            <p className="evs-lede">Share what everyday EV ownership is really like.</p>
          </div>
          <div className="evs-intro-meta" aria-label="Survey details">
            <span><FiClock aria-hidden="true"/> 15–25 min</span>
            <span><FiShield aria-hidden="true"/> Private research</span>
          </div>
          <div className="evs-legal-links">
            <Link to="/privacy">Privacy</Link>
            <span aria-hidden="true">·</span>
            <a href="mailto:connect@vamsimarripudi.me?subject=EV%20Survey%20Privacy%20Request">Contact</a>
            {!complete && started && <><span aria-hidden="true">·</span><button type="button" onClick={discardDraft}><FiRotateCcw/> Discard draft</button></>}
          </div>
        </section>

        <section className="evs-workspace" aria-label="EV owner interview form">
          <div className={`evs-workspace-body${!started && !complete ? ' is-intro' : ''}`}>
            {complete ? <section className="evs-card evs-complete" aria-live="polite">
              <span className="evs-success-icon"><FiCheckCircle/></span>
              <p className="evs-kicker">INTERVIEW SUBMITTED</p>
              <h1>Thanks for sharing.</h1>
              <p>Your answers were saved privately. Keep this reference if you want to update or remove them.</p>
              <div className="evs-reference"><span>Interview reference</span><strong>{complete}</strong></div>
              <button type="button" className="evs-primary" onClick={reset}>New response <FiArrowRight/></button>
              <p className="evs-footnote">Only the researcher can see your responses.</p>
            </section> : !started ? <section className="evs-start">
              <div className="evs-panel-no">TAKE PART</div>
              <h2>Your experience matters.</h2>
              <p className="evs-start-lede">25 questions about your EV. No payments, OTPs or vehicle registration numbers.</p>

              <label className="evs-consent">
                <input type="checkbox" checked={draft.consent} aria-invalid={Boolean(error && !draft.consent)} aria-describedby={error && !draft.consent ? 'evs-validation-error' : undefined} onChange={event => patch({ consent: event.target.checked })}/>
                <span>I agree to take part in this research. <Link to="/privacy">Privacy notice</Link>.</span>
              </label>
              {error && <span className="evs-sr-only" id="evs-validation-error">{error}</span>}
              <div className="evs-start-footer">
                <button type="button" className="evs-primary" onClick={beginSurvey}>Start survey <FiArrowRight/></button>
              </div>
            </section> : <section className="evs-interview">
              <div className="evs-progress-top">
                <span>{review ? 'READY TO SEND' : current.section.toUpperCase()}</span>
                <span>{review ? 'REVIEW' : `${index + 1} / ${SURVEY_DISPLAY_QUESTIONS.length}`}</span>
              </div>
              <div className="evs-progress" role="progressbar" aria-label="Survey progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ width: progress + '%' }}/></div>
              {review ? <div className="evs-card evs-review">
                <p className="evs-kicker">FINAL REVIEW</p>
                <h1 tabIndex={-1} ref={headingRef}>Check your answers.</h1>
                <p className="evs-subcopy">Edit anything before you send.</p>
                <div className="evs-review-list">{SURVEY_DISPLAY_QUESTIONS.map((question, pos) => <div className="evs-review-row" key={question.id}><div><span>{String(pos+1).padStart(2,'0')} / {question.section}</span><p>{surveyTitle(question)}</p><strong>{valueLabel(draft.answers[question.id])}</strong></div><button type="button" onClick={() => patch({ step: pos })} aria-label={'Edit answer to '+question.title}>Edit</button></div>)}</div>
                {error && <span className="evs-sr-only" id="evs-validation-error">{error}</span>}
                <div className="evs-actions"><button className="evs-secondary" type="button" onClick={back}><FiArrowLeft/> Back</button><button className="evs-primary" type="button" onClick={submit} disabled={busy}>{busy ? 'Submitting securely…' : 'Send responses'} <FiCheck/></button></div>
              </div> : <div className="evs-card evs-question" key={current.id}>
                <div className="evs-question-scroll">
                  <div className="evs-question-heading">
                  <h1 tabIndex={-1} ref={headingRef}>{surveyTitle(current)}</h1>
                  {current.id === 'follow_up_permission' && <p className="evs-subcopy">One research follow-up only. No marketing.</p>}
                  {current.help && <details className="evs-help"><summary><FiInfo aria-hidden="true"/> More info</summary><p>{current.help}</p></details>}
                  {!current.required && <p className="evs-optional">{current.id === 'participant_phone' && draft.answers.follow_up_permission === 'Yes, contact me once about this EV research' ? 'Only with your permission' : 'Optional'}</p>}
                </div>
                <div className="evs-answer">
                  {(current.type === 'text' || current.type === 'long' || current.type === 'phone') && <label htmlFor={'evs-'+current.id} className="evs-answer-label">Your response</label>}
                  {current.id === 'participant_phone' && draft.answers.follow_up_permission !== 'Yes, contact me once about this EV research' ? <p className="evs-no-contact">No contact requested. Skip this step.</p> : <QuestionInput question={current} answer={draft.answers[current.id]} onChange={answer} onAdvance={next} error={error}/>}
                </div>
                {error && <span className="evs-sr-only" id="evs-validation-error">{error}</span>}
                </div>
                <div className="evs-actions"><button className="evs-secondary" type="button" onClick={back}><FiArrowLeft/> Back</button><span className="evs-auto-save">Saved on device</span><button type="button" className="evs-primary" onClick={next}>{index === SURVEY_DISPLAY_QUESTIONS.length - 1 || (current.id === 'follow_up_permission' && draft.answers.follow_up_permission === 'No, do not contact me') ? 'Review answers' : 'Next question'} <FiArrowRight/></button></div>
              </div>}

            </section>}
          </div>
        </section>
      </div>
    </div>
    <EVSurveyTrust open={trustOpen} onDismiss={dismissTrust}/>
    <input className="evs-honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={honeypot} onChange={event => setHoneypot(event.target.value)} name="website"/>
  </main>;
}
