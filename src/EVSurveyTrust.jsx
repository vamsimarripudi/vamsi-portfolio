import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiExternalLink, FiLock, FiShield, FiUserCheck, FiX } from 'react-icons/fi';
import './EVSurveyTrust.css';

// Facts in this dialog describe the existing survey workflow. They do not
// imply end-to-end encryption, a security certification, or official affiliation.
const assurances = [
  {
    title: 'Encrypted in transit',
    description: 'HTTPS protects answers while they travel between your browser and this website.',
    icon: <FiLock aria-hidden="true" />,
  },
  {
    title: 'Private research responses',
    description: 'Individual submissions are available only through the protected owner research workspace.',
    icon: <FiShield aria-hidden="true" />,
  },
  {
    title: 'No OTP or payment',
    description: 'We do not ask for passwords, OTPs, bank details, Aadhaar or vehicle registration numbers.',
    icon: <FiCheckCircle aria-hidden="true" />,
  },
  {
    title: 'You control your details',
    description: 'Your name is optional. A phone number is requested only if you agree to one research follow-up.',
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
        <span className="evs-trust-hero-icon" aria-hidden="true"><FiLock /></span>
        <p className="evs-trust-eyebrow">EV OWNER EXPERIENCE STUDY</p>
        <h2 id="evs-trust-title">Your responses,<br/><em>handled carefully.</em></h2>
        <p id="evs-trust-summary">
          This is independent research by Vamsi Marripudi. Here is what we protect,
          what we collect, and how you can verify this survey before taking part.
        </p>
      </div>
      <div className="evs-trust-assurances">
        {assurances.map(({ title, description, icon }) => <div className="evs-trust-assurance" key={title}>
          <span className="evs-trust-assurance-icon">{icon}</span>
          <div><strong>{title}</strong><p>{description}</p></div>
        </div>)}
      </div>
      <p className="evs-trust-fineprint">
        HTTPS protects data in transit; this is not a claim of end-to-end encryption.
        Participation is voluntary, and individual answers are not published.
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
