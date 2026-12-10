import {Link} from 'react-router-dom';
import {FiArrowRight,FiCompass,FiBookOpen} from 'react-icons/fi';
import {FounderThesis} from './FounderThesis.jsx';
import './FounderExperience.css';
import './FounderThesis.css';
export function FounderDesk(){return <section className="founder-desk founder-desk-thesis" aria-label="CTO’s desk"><div><p className="experience-kicker">CTO’S DESK · THE KRAVIA THESIS</p><h2>Building what matters.</h2><p>Why I started KRAVIA, how we think about intelligence and proprietary products, and the five-year direction we intend to pursue.</p><div className="founder-desk-links"><Link to="/kravia"><FiBookOpen/> Read the company thesis <FiArrowRight/></Link><Link to="/kravia#roadmap"><FiCompass/> Explore 2026–2031 <FiArrowRight/></Link><Link to="/kravia#values">Corporate DNA <FiArrowRight/></Link></div></div><div className="founder-brand"><img src="/brand/kravia-official.png" alt="KRAVIA original company logo" width="128" height="128" loading="lazy"/><span>KRAVIA PRIVATE LIMITED</span><small>Independent product engineering</small><span className="founder-horizon">2026 — 2031 · THE FIVE-YEAR VISION</span></div></section>}
export function KraviaProfile(){return <FounderThesis/>}
