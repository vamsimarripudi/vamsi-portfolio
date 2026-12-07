import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiExternalLink, FiLock, FiShield, FiUserCheck, FiX } from 'react-icons/fi';
import './EVSurveyTrust.css';

// These are factual descriptions of the present survey, not E2E encryption claims.
const assurances = [
  {
    title: 'Encrypted in transit',
    description: 'HTTPS protects answers while they travel to this site.',
    icon: <FiLock aria-hidden="true" />,
  },
  {
    title: 'Private research responses',
    description: 'Only the researcher can view individual entries.',
    icon: <FiShield aria-hidden="true" />,
  },
  {
    title: 'No OTP or payment',
    description: 'No bank details, Aadhaar or vehicle plates.',
    icon: <FiCheckCircle aria-hidden="true" />,
  },
  {
    title: 'Your contact, your choice',
    description: 'Name is optional. Phone only with your permission.',
    icon: <FiUserCheck aria-hidden="true" />,
  },
];

export default function EVSurveyTrust({ open, onDismiss }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    return () => { if (dialog.open) dialog.close(); };
  }, [open]);

  return <dialog
    ref={dialogRef}
    className="evs-trust-dialog"
    aria-labelledby="evs-trust-title"
    aria-describedby="evs-trust-summary"
    onCancel={(event) => { event.preventDefault(); onDismiss(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onDismiss(); }}
  >
    <div className="evs-trust-card">
      <div className="evs-trust-card-top">
        <span className="evs-trust-mark"><FiShield aria-hidden="true" /> SECURITY & PRIVACY</span>
        <button className="evs-trust-close" type="button" onClick={onDismiss} aria-label="Close security information">
          <FiX aria-hidden="true" />
        </button>
      </div>
      <div className="evs-trust-hero">
        <span className="evs-trust-hero-icon" aria-hidden="true"><FiShield /></span>
        <p className="evs-trust-eyebrow">INDEPENDENT EV RESEARCH</p>
        <h2 id="evs-trust-title">Your data.<br/><em>Your choice.</em></h2>
        <p id="evs-trust-summary">A short, voluntary study by Vamsi Marripudi.</p>
      </div>
      <div className="evs-trust-assurances">
        {assurances.map(({ title, description, icon }) => <div className="evs-trust-assurance" key={title}>
          <span className="evs-trust-assurance-icon">{icon}</span>
          <div><strong>{title}</strong><p>{description}</p></div>
        </div>)}
      </div>
      <p className="evs-trust-fineprint">
        HTTPS protects answers in transit, not end-to-end encryption. Participation is voluntary.
      </p>
      <div className="evs-trust-actions">
        <button className="evs-trust-continue" type="button" onClick={onDismiss}>
          Continue to survey <FiArrowRight aria-hidden="true" />
        </button>
        <div className="evs-trust-links">
          <Link to="/privacy" onClick={onDismiss}>Read privacy notice</Link>
          <Link to="/" onClick={onDismiss}>Verify the website <FiExternalLink aria-hidden="true" /></Link>
        </div>
      </div>
    </div>
  </dialog>;
}
