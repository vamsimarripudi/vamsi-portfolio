import gsap from 'gsap';
import SiteMeasurement from './SiteMeasurement.jsx';
import CinematicHome from './components/CinematicHome.jsx';
import ConversationStudio from './components/ConversationStudio.jsx';
import ExperienceDock from './components/ExperienceDock.jsx';
import { FounderDesk, KraviaProfile } from './components/FounderDesk.jsx';
import WelcomeRitual from './components/WelcomeRitual.jsx';
import { PublicRouteMotion } from './components/PublicRouteMotion.jsx';
import { MOTION_EVENT, readMotionMode } from './components/motionPreferences.js';
import PortfolioDiwali from './components/PortfolioDiwali.jsx';
import LegalCenter from './LegalCenter.jsx';
import { createElement, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { FiArrowRight as ArrowRight, FiArrowUpRight as ArrowUpRight, FiCheck as Check, FiCopy as Copy, FiGithub as Github, FiInstagram as Instagram, FiLinkedin as Linkedin, FiMail as Mail, FiMessageCircle as MessageCircle, FiHome as HomeIcon, FiBriefcase as Briefcase, FiLayers as Layers, FiUsers as Users, FiCode as Code, FiBookOpen as BookOpen, FiClock as Clock, FiFileText as FileText, FiTool as Tool, FiGrid as GridIcon, FiArrowUp as ArrowUp, FiChevronUp as ChevronUp, FiShield as Shield, FiMoon as Moon, FiSearch as Search, FiSun as Sun, FiX as X } from 'react-icons/fi';
import './App.css';
import './PortfolioFour.css';
import './PersonalPages.css';
import './PortfolioPolish.css';
import './PakkaFollowBrand.css';
import { AppErrorBoundary, NetworkWatcher, ToastProvider, useToast, UtilityPage } from './Resilience.jsx';
import { SITE_IDENTITY, SITE_URL, pageDescriptions, faqItems } from './seo.js';
import { PRIVACY, privacySections } from './privacy.js';
import LegalDocument from './LegalDocument.jsx';
import { termsSections } from './terms.js';
import { cookieInformationSections } from './cookies.js';
import BirthdayPage from './Birthday.jsx';
import TrackApp from './Track.jsx';
import EVSurvey from './EVSurvey.jsx';

const profile = { email: 'connect@vamsimarripudi.me', github: 'https://github.com/vamsimarripudi', linkedin: 'https://www.linkedin.com/in/vamsimarripudi/', instagram: 'https://www.instagram.com/vamsi.compile/', x: 'https://x.com/myselfvamsi27' };
const nav = [['Home','/'],['Work','/work'],['Now','/now'],['Engineering','/engineering'],['Writing','/writing'],['About','/about'],['Resume','/resume'],['Lab','/lab'],['Uses','/uses'],['KRAVIA','/kravia'],['Contact','/contact']];
const projects = [
  {
    slug:'pakkafollow',
    status:'In development · pre-launch',
    title:'PakkaFollow',
    type:'Independent product',
    year:'2026',
    featured:true,
    focus:'Client follow-ups',
    mark:'PAKKA',
    logo:'/brand/pakkafollow-icon.svg',
    summary:'An independent client follow-up workspace for freelancers, creators, and consultants—designed to keep commitments and next actions in view.',
    problem:'Client commitments and follow-ups can be scattered across messages and notes, leaving no clear view of what needs attention.',
    architecture:'A React/Vite frontend, Node.js/Express API, and Neon PostgreSQL database. Authentication, recurring subscriptions, and launch controls are undergoing verification.',
    decisions:[
      'Client messages are reviewed by the user before sending; the product does not contact clients automatically.',
      'Paid access requires a verified subscription entitlement.',
      'AI assistance and referral features remain behind separate release checks.'
    ],
    tech:['React','Node.js','Express','PostgreSQL'],
    website:'https://pakkafollow.vamsimarripudi.me/'
  },
  {slug:'event-management',status:'Selected project',title:'Event Management',summary:'An event-management project focused on organizing event-related workflows in one application.',problem:'A project record for an event-management application.',architecture:'Case-study details, technical decisions, and supporting media will be added from verified project information.',decisions:['Project listed from the supplied portfolio inventory.'],tech:[]},
];
const retiredProjectPaths=new Set(["/work/nxtwatch","/work/jobby-app","/work/backend-twitter-clone-db","/work/multistep-form","/work/quiz-game"]);
const capabilities = [
  ['Product Engineering','Turning product workflows into clear, maintainable web experiences.',['React','JavaScript','Responsive UI']],
  ['Frontend Engineering','Interfaces with intentional states, interaction feedback, and accessibility in mind.',['React','CSS','Design systems']],
  ['Backend & Systems','APIs, authentication, role-based access, and service boundaries that support product growth.',['Node.js','Express','REST APIs','JWT']],
  ['Cloud & Infrastructure','Deployments and operations across practical cloud and Linux foundations.',['AWS EC2','S3','Nginx','PM2']],
  ['AI Engineering','AI-assisted product workflows, summaries, translation, and integrations.',['OpenAI','Assistants','Automation']],
  ['Integration Engineering','Connecting workflows, data, and operational tools without losing product clarity.',['Webhooks','APIs','Email systems']]
];
const posts = [
  {slug:'building-for-changing-context',category:'Product systems',title:'Building for changing operational context',date:'August 12, 2026',excerpt:'Why useful operations product software preserves context instead of merely collecting activity.',body:'Operational software is most useful when the state of work remains understandable as it changes. Living profiles, activity timelines, and summaries belong to one connected system because they provide different views of the same evolving context.'},
  {slug:'auth-as-product-infrastructure',category:'Systems',title:'Authentication is product infrastructure',date:'August 12, 2026',excerpt:'Identity, permissions, and onboarding shape the product experience long before a dashboard appears.',body:'Authentication is not an edge feature. It establishes how people enter a product, how responsibilities are expressed, and how teams safely operate at different levels of access.'}
];
const visitorRoutes=[
  {id:'founder',label:'Business conversations',title:'Explore KRAVIA.',description:'Learn about the product company and connect with the right business enquiry channel.',primary:'Meet KRAVIA',primaryTo:'/kravia',secondary:'Company enquiries',secondaryTo:'/contact?channel=kravia'},
  {id:'collaborate',label:'Collaborating',title:'Start with the problem.',description:'See how I approach product decisions, system boundaries, and end-to-end delivery before discussing a project.',primary:'Engineering approach',primaryTo:'/engineering',secondary:'Start a conversation',secondaryTo:'/contact'},
  {id:'products',label:'Exploring products',title:'See what is being built.',description:'Explore PakkaFollow and the selected Event Management project.',primary:'PakkaFollow',primaryTo:'/work/pakkafollow',secondary:'Event Management',secondaryTo:'/work/event-management'},
  {id:'builder',label:'Fellow builder',title:'Go straight to the technical details.',description:'Browse practical system thinking, engineering experiments, and short technical notes.',primary:'Engineering',primaryTo:'/engineering',secondary:'Read writing',secondaryTo:'/writing'}
];
const nowSnapshot={
  lastUpdated:'November 5, 2026',
  items:[
    ['Building · PakkaFollow','PakkaFollow is a client follow-up workspace for freelancers, creators, and consultants. Development and pre-launch verification are ongoing.'],
    ['Engineering · Event Management','A selected project exploring organized event-related workflows. Technical details are shared only when verified.'],
    ['Learning','Product architecture, secure integrations, dependable backend workflows, and AI systems with clear boundaries.'],
    ['Exploring','Practical ways to make everyday work simpler without removing human control.']
  ]
};
const engineeringStages=[
  {id:'idea',label:'Idea',detail:'Start with the problem, constraints, and smallest useful outcome.',evidence:'Product direction and working notes'},
  {id:'product',label:'Product',detail:'Turn the problem into a clear workflow with deliberate states and decisions.',evidence:'Event Management project record'},
  {id:'interface',label:'Interface',detail:'Build responsive, accessible interaction patterns and component boundaries.',evidence:'React, JavaScript, responsive UI'},
  {id:'api',label:'API',detail:'Design contracts with validation, authentication, and understandable error states.',evidence:'Node.js, Express, REST APIs, JWT'},
  {id:'systems',label:'Systems',detail:'Connect service boundaries, integrations, and operational context without losing clarity.',evidence:'Backend and integration engineering'},
  {id:'data',label:'Data',detail:'Treat models, persistence, and consistency as part of product behavior.',evidence:'MongoDB, MySQL, CockroachDB'},
  {id:'infrastructure',label:'Infrastructure',detail:'Deploy with practical cloud and Linux foundations that keep products reachable.',evidence:'AWS EC2, S3, Nginx, PM2'},
  {id:'ship',label:'Ship',detail:'Release a usable system and make the important behavior observable.',evidence:'Featured work and project archive'},
  {id:'iterate',label:'Iterate',detail:'Use what is learned to improve the next decision, interface, and release.',evidence:'Writing, lab, and Now updates'}
];
const engineeringDomains=[
  {id:'product',label:'Product',detail:'Workflows, state, and useful outcomes.',tech:'Product engineering',project:'Event Management'},
  {id:'frontend',label:'Interface',detail:'Responsive UI, accessibility, and interaction feedback.',tech:'React, JavaScript, CSS',project:'PakkaFollow'},
  {id:'backend',label:'Backend',detail:'API boundaries, authentication, and service logic.',tech:'Node.js, Express, REST APIs',project:'PakkaFollow'},
  {id:'data',label:'Data',detail:'Models and persistence that support product state.',tech:'MongoDB, MySQL, CockroachDB',project:'PakkaFollow'},
  {id:'cloud',label:'Cloud',detail:'Practical deployment and operational foundations.',tech:'AWS EC2, S3, Nginx, PM2',project:'Engineering foundations'},
  {id:'integrations',label:'Integrations',detail:'Connected workflows through APIs, webhooks, and email systems.',tech:'Webhooks, APIs, Email systems',project:'AI workflows'},
  {id:'ai',label:'AI workflows',detail:'AI-assisted product flows explored with clear boundaries.',tech:'OpenAI, Assistants, Automation',project:'Lab exploration'}
];
const engineeringPrinciples=[['Understand before abstracting','A reusable pattern should earn its abstraction through a real constraint.'],['Interfaces are contracts','UI, APIs, and integrations are clearer when their inputs, outputs, and failure states are intentional.'],['Performance is product behavior','Fast, stable interaction is part of whether software feels useful.'],['Ship, observe, iterate','A release is a learning point, not the end of the engineering process.']];const changelog=[['August 12, 2026','Interactive engineering experience','Added the How I Build delivery path, system map, interactive architecture views, and safe JSON Lab transform.'],['August 12, 2026','Accessibility and resilient motion','Refined keyboard controls, focus behavior, reduced-motion alternatives, and compact navigation states.'],['August 12, 2026','Portfolio foundation','Established the current project hierarchy, public routes, metadata, sitemap, and content-ready case-study structure.']];
const journey = [['Current direction','Building product systems that connect AI-assisted workflows with dependable engineering foundations.'],['Product work','Developing product systems around operations, identity, insights, and collaboration.'],['Engineering foundations','Growing across frontend, backend APIs, cloud infrastructure, authentication, and developer experience.'],['Learning by shipping','Using real product constraints to guide technical decisions and continuous learning.']];
function useReveal(){useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const nodes=document.querySelectorAll('[data-reveal]');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}}),{threshold:.12});nodes.forEach(node=>observer.observe(node));return()=>observer.disconnect()},[])}
function usePageMeta(title,description){const {pathname}=useLocation();useEffect(()=>{const fullTitle=pathname==='/'?SITE_IDENTITY.homeTitle:`${SITE_IDENTITY.name} — ${title}`,canonical=`${SITE_URL}${pathname==='/'?'/':pathname}`,setMeta=(selector,content)=>{const node=document.head.querySelector(selector);if(node)node.setAttribute('content',content)};document.title=fullTitle;document.head.querySelector('link[rel="canonical"]')?.setAttribute('href',canonical);setMeta('meta[name="description"]',description);setMeta('meta[property="og:title"]',fullTitle);setMeta('meta[property="og:description"]',description);setMeta('meta[property="og:url"]',canonical);setMeta('meta[name="twitter:title"]',fullTitle);setMeta('meta[name="twitter:description"]',description)},[title,description,pathname])}
function StructuredData({data}){return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data)}}/>}function ScrollTop(){const {pathname}=useLocation();useEffect(()=>{ window.scrollTo({top:0,behavior:'instant'}); },[pathname]);return null}
function useReducedMotion(){const reducedNow=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||readMotionMode()==='minimal'||Boolean(navigator.connection?.saveData);const [reduced,setReduced]=useState(reducedNow);useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(query.matches||readMotionMode()==='minimal'||Boolean(navigator.connection?.saveData));query.addEventListener('change',update);window.addEventListener(MOTION_EVENT,update);return()=>{query.removeEventListener('change',update);window.removeEventListener(MOTION_EVENT,update)}},[]);return reduced}
function ScrollProgress(){const reduced=useReducedMotion(),[progress,setProgress]=useState(0);useEffect(()=>{if(reduced){setProgress(0);return}let frame;const update=()=>{frame=0;const height=document.documentElement.scrollHeight-innerHeight;setProgress(height>0?scrollY/height:0)};const onScroll=()=>{if(!frame)frame=requestAnimationFrame(update)};update();addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);return()=>{removeEventListener('scroll',onScroll);removeEventListener('resize',onScroll);if(frame)cancelAnimationFrame(frame)}},[reduced]);return <div className="scroll-progress" aria-hidden="true"><i style={{transform:`scaleX(${progress})`}}/></div>}
function MotionRole(){return <span className="motion-role">Backend Systems</span>}function MagneticLink({to,children}){const ref=useRef(null),reduced=useReducedMotion();const move=e=>{if(reduced||!matchMedia('(hover:hover)').matches)return;const rect=ref.current.getBoundingClientRect();ref.current.style.setProperty('--mag-x',`${(e.clientX-rect.left-rect.width/2)*.12}px`);ref.current.style.setProperty('--mag-y',`${(e.clientY-rect.top-rect.height/2)*.12}px`)};const reset=()=>{ref.current?.style.setProperty('--mag-x','0px');ref.current?.style.setProperty('--mag-y','0px')};return <Link ref={ref} to={to} className="arrow-link magnetic-link" onMouseMove={move} onMouseLeave={reset}>{children}<ArrowRight/></Link>}
function OrbitSystem(){return <div className="orbit-system" role="img" aria-label="Engineering domains: product, frontend, backend, systems, integrations, cloud, and AI workflows."><span className="orbit-center">VM</span><span className="orbit orbit-one"/><span className="orbit orbit-two"/><b className="orbit-label product">Product</b><b className="orbit-label frontend">Frontend</b><b className="orbit-label backend">Backend</b><b className="orbit-label systems">Systems</b><small className="orbit-node ai">AI workflows</small><small className="orbit-node cloud">Cloud</small><small className="orbit-node integrate">Integrations</small></div>}
function EngineeringPipeline(){return <div className="engineering-pipeline" aria-label="Engineering workflow: idea, design, build, connect, ship, iterate.">{['Idea','Design','Build','Connect','Ship','Iterate'].map((step,index)=><span key={step}><b>0{index+1}</b>{step}</span>)}</div>}function ContactVerb(){const words=['build','connect','collaborate'];const reduced=useReducedMotion();const [index,setIndex]=useState(0);useEffect(()=>{if(reduced)return;const timer=window.setInterval(()=>setIndex(value=>(value+1)%words.length),2600);return()=>window.clearInterval(timer)},[reduced,words.length]);return <span className="contact-verb" key={index}>{words[index]}</span>}
function ScrollStory(){const steps=[{number:'01',title:'Understand the constraint',summary:'Start with the person using the product, the decision they need to make, and the smallest useful result.',points:['Clarify the outcome','Map the real constraint','Choose a focused first release']},{number:'02',title:'Design the system',summary:'Connect the interface, API, data, and integrations through deliberate boundaries—not a pile of features.',points:['Define useful contracts','Model the important state','Make failure paths visible']},{number:'03',title:'Ship and improve',summary:'Release with observability, then use feedback and real product behavior to guide the next iteration.',points:['Test the critical path','Watch real behavior','Improve from evidence']}];const [active,setActive]=useState(0);const step=steps[active];return <section className="work-flow" aria-labelledby="work-flow-heading"><header><p className="eyebrow">01 / How I work</p><h2 id="work-flow-heading">Turn a constraint into a <em>useful system.</em></h2><p>Product and engineering decisions stay connected from the first question through a reliable release.</p></header><div className="work-flow-panel"><div className="work-flow-stages" aria-label="Engineering workflow stages">{steps.map((item,index)=><button type="button" className={active===index?'is-active':''} aria-pressed={active===index} onClick={()=>setActive(index)} key={item.number}><span>{item.number}</span><b>{item.title}</b><ArrowRight/></button>)}</div><article className="work-flow-detail" aria-live="polite"><p>Current focus / {step.number}</p><h3>{step.title}</h3><p>{step.summary}</p><ul>{step.points.map(point=><li key={point}>{point}</li>)}</ul></article></div></section>}function HowIBuild(){const [active,setActive]=useState(0),reduced=useReducedMotion(),ref=useRef(null);useEffect(()=>{if(reduced||!ref.current)return;const nodes=[...ref.current.querySelectorAll('[data-build-stage]')];const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)setActive(Number(entry.target.dataset.buildStage))}),{threshold:.7});nodes.forEach(node=>observer.observe(node));return()=>observer.disconnect()},[reduced]);const stage=engineeringStages[active];return <section className="how-build" ref={ref} aria-labelledby="how-build-title"><header><p className="eyebrow">How I build / interactive system</p><h2 id="how-build-title">From an idea to a system people can use.</h2><p>A product path that keeps decisions connected as the work moves from a need to a release.</p></header><div className="how-build-layout"><div className="build-path" role="list" aria-label="Engineering delivery path">{engineeringStages.map((item,index)=><button type="button" role="listitem" data-build-stage={index} className={active===index?'is-active':''} onClick={()=>setActive(index)} key={item.id}><span>0{index+1}</span><b>{item.label}</b><i aria-hidden="true"/></button>)}</div><aside className="build-detail" aria-live="polite"><p>Active stage / 0{active+1}</p><h3>{stage.label}</h3><p>{stage.detail}</p><small>Evidence: {stage.evidence}</small></aside></div></section>}
function SystemMap(){const [active,setActive]=useState(0);const domain=engineeringDomains[active];return <section className="system-map" aria-labelledby="system-map-title"><header><p className="eyebrow">Engineering system map</p><h2 id="system-map-title">Connected domains, not isolated skills.</h2></header><div className="system-map-layout"><div className="map-field" role="list" aria-label="Engineering domains"><span className="map-center" aria-hidden="true">VM</span>{engineeringDomains.map((item,index)=><button type="button" role="listitem" className={`map-node node-${index} ${active===index?'is-active':''}`} key={item.id} onClick={()=>setActive(index)} onFocus={()=>setActive(index)} aria-pressed={active===index}>{item.label}</button>)}</div><aside className="map-detail" aria-live="polite"><p>Selected domain</p><h3>{domain.label}</h3><p>{domain.detail}</p><dl><div><dt>Tools</dt><dd>{domain.tech}</dd></div><div><dt>Related evidence</dt><dd>{domain.project}</dd></div></dl></aside></div></section>}
function Principles(){const [active,setActive]=useState(0);const [title,detail]=engineeringPrinciples[active];return <section className="principles" aria-labelledby="principles-title"><header><p className="eyebrow">Engineering principles</p><h2 id="principles-title">A few rules that keep the work grounded.</h2></header><div className="principle-list">{engineeringPrinciples.map(([item,copy],index)=><button type="button" key={item} className={active===index?'is-active':''} onClick={()=>setActive(index)} onFocus={()=>setActive(index)}><span>0{index+1}</span><strong>{item}</strong><em>{active===index?copy:''}</em></button>)}</div><p className="principle-detail" aria-live="polite"><b>{title}</b>{detail}</p></section>}
function JsonLab(){const sample='{\n  "event": "deployment",\n  "status": "ready",\n  "owner": "Vamsi"\n}';const [input,setInput]=useState(sample),[output,setOutput]=useState(''),[error,setError]=useState('');const transform=()=>{try{const value=JSON.parse(input);const fields=Object.keys(value);setOutput(JSON.stringify({received:value,summary:`${value.event||'Event'} is ${value.status||'processed'}${value.owner?` for ${value.owner}`:''}.`,fields,normalized:true},null,2));setError('')}catch{setOutput('');setError('Use valid JSON to run this safe local transformation.')}};return <section className="json-lab" aria-labelledby="json-lab-title"><header><p className="eyebrow">Lab demo / safe local transform</p><h2 id="json-lab-title">Input, transform, output.</h2><p>A small local data-flow experiment. It never executes visitor code or calls an external API.</p></header><div className="json-workbench"><label>Input JSON<textarea value={input} onChange={event=>setInput(event.target.value)} spellCheck="false"/></label><div className="transform-control"><span>Safe transform</span><button type="button" className="button-link" onClick={transform}>Transform <ArrowRight/></button></div><label>Output JSON<textarea value={output} readOnly placeholder="Run the transformation to inspect the normalized output." spellCheck="false"/></label></div>{error&&<p className="form-error" role="alert">{error}</p>}</section>}
function ApiFlowLab(){const steps=[['Request','A user action prepares a defined request.'],['Validate','Required fields and shape are checked locally.'],['Authorize','Identity and permission checks protect the boundary.'],['Handle','A service applies the intended product rule.'],['Respond','A stable result or an understandable error returns.']];const [active,setActive]=useState(-1),[running,setRunning]=useState(false),timer=useRef(null);useEffect(()=>()=>window.clearTimeout(timer.current),[]);const run=()=>{window.clearTimeout(timer.current);setActive(0);setRunning(true);let index=0;const advance=()=>{index+=1;if(index>=steps.length){setRunning(false);return}setActive(index);timer.current=window.setTimeout(advance,520)};timer.current=window.setTimeout(advance,520)};return <section className="api-flow-lab" aria-labelledby="api-flow-title"><header><p className="eyebrow">Lab demo / local request flow</p><h2 id="api-flow-title">A request should have an understandable path.</h2><p>This is a visual model of a safe API boundary. It runs entirely in the browser and never sends a network request.</p></header><div className="api-flow-run"><button type="button" className="button-link" onClick={run} disabled={running}>{running?'Processing sample':'Send sample request'} <ArrowRight/></button><p aria-live="polite">{active<0?'Ready to demonstrate a local request flow.':running?`${steps[active][0]} is active.`:'Response returned locally.'}</p></div><ol className="api-flow-steps">{steps.map(([label,detail],index)=><li key={label} className={index===active?'is-active':index<active?'is-complete':''}><span>0{index+1}</span><div><h3>{label}</h3><p>{detail}</p></div></li>)}</ol></section>}function ArrowLink({to,children,external=false}){const P=external?'a':Link;return <P className="arrow-link" {...(external?{href:to,target:'_blank',rel:'noreferrer'}:{to})}>{children}<ArrowRight/></P>}
function Section({eyebrow,title,children}){return <section className="section" data-reveal><div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2></div>{children}</section>}
function ProjectCard({project,number}){const technologies=project.tech??project.stack??[],title=project.title??project.name??'Project record',description=project.summary??project.description??'A project record from the portfolio.',type=project.type??'Project record',meta=[project.status,project.year].filter(Boolean).join(' · ');const onPointerMove=(event)=>{if(event.pointerType!=='mouse')return;const bounds=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty('--spot-x',`${event.clientX-bounds.left}px`);event.currentTarget.style.setProperty('--spot-y',`${event.clientY-bounds.top}px`)};return <article data-project-card={project.slug} className={`project-card ${project.featured?'is-featured':''}`} onPointerMove={onPointerMove}><div className="project-art" style={{'--project-color':project.color??'var(--accent)'}}><span className="project-window"/><span className="project-orb"/><span className="project-label">{type}</span></div><div className="project-content"><span className="project-number">{number}</span><div><p className="eyebrow">{meta}</p><div className="pakkafollow-project-title">{project.logo&&<img src={project.logo} alt="" className="pakkafollow-brand-project" width="46" height="46" loading="lazy" decoding="async"/>}<h3 data-flip-id={'project-title-'+project.slug}>{title}</h3></div><p>{description}</p>{technologies.length>0&&<ul className="tag-list">{technologies.map(item=><li key={item}>{item}</li>)}</ul>}{project.featured&&<dl className="p4-work-facts"><div><dt>The problem</dt><dd>{project.problem}</dd></div><div><dt>Engineering focus</dt><dd>{project.focus??'Product and delivery workflows'}</dd></div></dl>}</div><Link to={`/work/${project.slug}`} className="arrow-link">Explore technical case study <ArrowUpRight/></Link></div></article>}function Theme({theme,cycleTheme}){return <button type="button" className="icon-button" onClick={cycleTheme} aria-label={`Theme: ${theme}. Change theme.`}>{theme==='dark'?<Moon aria-hidden="true"/>:<Sun aria-hidden="true"/>}</button>}
function CommandPalette({open,setOpen}){const navigate=useNavigate(),input=useRef(null),panel=useRef(null),previous=useRef(null),[query,setQuery]=useState(''),[active,setActive]=useState(0);const actions=useMemo(()=>[...nav.map(([label,href])=>({label:`Go to ${label}`,href,hint:'Navigate'})),...projects.map(project=>({label:`Open ${project.title}`,href:`/work/${project.slug}`,hint:'Project'})),...posts.map(post=>({label:post.title,href:`/writing/${post.slug}`,hint:'Article'})),{label:'Vamsi’s Corner',href:'/corner',hint:'Published stories',external:true},{label:'The KRAVIA Thesis',href:'/kravia',hint:'CTO · vision · AI'},{label:'KRAVIA five-year roadmap',href:'/kravia#roadmap',hint:'KRAVIA thesis'},{label:'KRAVIA targets and ambitions',href:'/kravia#targets',hint:'KRAVIA thesis'},{label:'Ask the CTO',href:'/kravia#questions',hint:'Company questions'},{label:'View resume',href:'/resume',hint:'Document'},{label:'Copy email',action:'copy',hint:'Action'},{label:'Open GitHub',href:profile.github,external:true,hint:'External'},{label:'Open LinkedIn',href:profile.linkedin,external:true,hint:'External'}],[ ]);const options=useMemo(()=>{const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);return actions.filter(item=>terms.every(term=>item.label.toLowerCase().includes(term)||item.hint.toLowerCase().includes(term))).sort((a,b)=>a.label.toLowerCase().startsWith(query.toLowerCase())?-1:b.label.toLowerCase().startsWith(query.toLowerCase())?1:0)},[actions,query]);useEffect(()=>setActive(0),[query,open]);useEffect(()=>{if(!open)return;previous.current=document.activeElement;const timer=setTimeout(()=>input.current?.focus(),0);const key=event=>{if(event.key==='Escape'){event.preventDefault();setOpen(false)}if(event.key==='ArrowDown'){event.preventDefault();setActive(value=>Math.min(value+1,options.length-1))}if(event.key==='ArrowUp'){event.preventDefault();setActive(value=>Math.max(value-1,0))}if(event.key==='Enter'&&options[active]){event.preventDefault();panel.current?.querySelectorAll('.command-list button')[active]?.click()}if(event.key==='Tab'){const controls=panel.current?.querySelectorAll('input,button:not([disabled])');if(!controls?.length)return;const first=controls[0],last=controls[controls.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}};document.body.classList.add('dialog-open');addEventListener('keydown',key);return()=>{clearTimeout(timer);document.body.classList.remove('dialog-open');removeEventListener('keydown',key);(previous.current?.isConnected&&previous.current.getClientRects?.().length?previous.current:document.querySelector('.experience-dock-button:not([hidden])'))?.focus?.({preventScroll:true})}},[open,active,options,setOpen]);useEffect(()=>{const key=event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();setOpen(value=>!value)}};addEventListener('keydown',key);return()=>removeEventListener('keydown',key)},[setOpen]);if(!open)return null;const choose=async item=>{if(item.action==='copy'){try{await navigator.clipboard.writeText(profile.email)}catch{window.location.href=`mailto:${profile.email}`}setOpen(false);return}setOpen(false);item.external?window.open(item.href,'_blank','noopener,noreferrer'):navigate(item.href)};return <div className="dialog-backdrop" onMouseDown={()=>setOpen(false)}><div ref={panel} className="command-dialog phase3-command" role="dialog" aria-modal="true" aria-labelledby="command-title" onMouseDown={event=>event.stopPropagation()}><p id="command-title" className="sr-only">Site command menu</p><div className="command-input"><Search/><label className="sr-only" htmlFor="command-search">Search pages, projects, and actions</label><input id="command-search" ref={input} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search pages, projects, actions"/><kbd>Esc</kbd></div><div className="command-list">{options.length?options.map((item,index)=><button key={item.label} className={active===index?'is-active':''} onMouseEnter={()=>setActive(index)} onClick={()=>choose(item)}><span>{item.label}</span><small>{item.hint}</small></button>):<p>No matching pages, projects, or actions.</p>}</div><div className="command-help"><span>↑↓ Navigate</span><span>↵ Open</span><span>Esc Close</span></div></div></div>}function Header({command,setCommand,theme,cycleTheme}){return <><a className="skip-link" href="#main">Skip to content</a><header className="site-header polished-header liquid-glass-header"><Link to="/" className="wordmark cinematic-wordmark" aria-label="Vamsi Marripudi home"><img src="/vm-mark.svg" alt="" width="36" height="36"/><span>Vamsi Marripudi</span></Link><nav className="desktop-nav" aria-label="Primary"><NavLink end to="/">Home</NavLink><NavLink to="/about">About</NavLink><NavLink to="/work">Work</NavLink><a href="/corner">Corner</a><NavLink to="/now">Now</NavLink><NavLink to="/kravia">KRAVIA</NavLink></nav><div className="header-actions"><Link className="header-contact" to="/contact" aria-label="Get in touch" title="Get in touch"><MessageCircle aria-hidden="true"/></Link><button type="button" className="command-button" onClick={()=>setCommand(true)} aria-label="Open command menu" title="Find a page"><Search aria-hidden="true"/><span className="sr-only">Search</span><kbd>Ctrl K</kbd></button><Theme theme={theme} cycleTheme={cycleTheme}/></div></header><CommandPalette open={command} setOpen={setCommand}/></>}function ContactBlock(){
  const [copied,setCopied]=useState(false);
  const toast=useToast();
  const copy=async()=>{try{await navigator.clipboard?.writeText(profile.email);setCopied(true);toast.success({id:'email-copied',title:'Email copied',description:'The enquiry address is ready to paste.'});setTimeout(()=>setCopied(false),1800)}catch{toast.error({id:'email-copy-failed',title:'Couldn’t copy the email',description:'Use the mail link instead.'});window.location.href=`mailto:${profile.email}`}};
  return <section className="contact-block contact-panel" aria-labelledby="contact-panel-title"><div><p className="eyebrow">06 / Contact</p><h2 id="contact-panel-title">Have a useful problem to solve?</h2><p>Product discussions, technical collaboration and meaningful conversations.</p></div><div className="contact-panel-actions"><MagneticLink to="/contact">Start a conversation</MagneticLink><button className="copy-email" type="button" onClick={copy}>{copied?<Check/>:<Copy/>}{copied?'Email copied':profile.email}</button></div></section>;
}function VisitorRoutes(){
  const [selected,setSelected]=useState('founder');
  const active=visitorRoutes.find(item=>item.id===selected)??visitorRoutes[0];
  const icons={founder:Briefcase,collaborate:Users,products:Layers,builder:Code};
  return <section className="visitor-routes visitor-routes-compact" aria-labelledby="visitor-routes-title">
    <div className="visitor-routes-heading"><div><p className="eyebrow">QUICK ACCESS</p><h2 id="visitor-routes-title">What brings you here?</h2></div></div>
    <div className="visitor-routes-layout">
      <div className="visitor-route-options" role="group" aria-label="Choose a reason for visiting">{visitorRoutes.map(item=><button type="button" key={item.id} aria-pressed={selected===item.id} aria-controls="visitor-route-outcome" className={selected===item.id?'is-selected':''} onClick={()=>setSelected(item.id)}>{createElement(icons[item.id],{'aria-hidden':true})}<strong>{item.label}</strong></button>)}</div>
      <div id="visitor-route-outcome" className="visitor-route-outcome" aria-live="polite" aria-atomic="true" key={active.id}><div className="visitor-outcome-copy"><h3>{active.title}</h3><p>{active.description}</p></div><div className="visitor-route-actions"><Link className="visitor-route-primary" to={active.primaryTo}>{active.primary}<ArrowRight aria-hidden="true"/></Link><Link className="visitor-route-secondary" to={active.secondaryTo}>{active.secondary}<ArrowUpRight aria-hidden="true"/></Link></div></div>
    </div>
  </section>;
}
function EditorialIntro(){return <section className="home-editorial" aria-labelledby="editorial-title"><p className="eyebrow">01 / Practice</p><div><h2 id="editorial-title">Products become useful when the interface, system, and delivery all agree.</h2><p>I work across the practical decisions that connect an idea to a dependable experience: product flow, frontend behavior, APIs, data, and the details that help software ship.</p><div className="editorial-terms" aria-label="Engineering focus"><span>Product thinking</span><span>Interface systems</span><span>Backend boundaries</span><span>Connected delivery</span></div></div></section>}
function SelectedWork(){const lead=projects[0];const supporting=projects.slice(1);return <section className="work-catalog" aria-labelledby="work-catalog-title"><header className="catalog-header"><p className="eyebrow">02 / Selected work</p><div><h2 id="work-catalog-title">Work with a clear reason to exist.</h2><p>Selected projects are presented as evidence of the product and engineering problems they explore—not as a wall of screenshots.</p></div></header><article className="work-lead" data-project-card={lead.slug} data-reveal><p className="work-index">01</p><div className="work-lead-copy"><p className="eyebrow">Current independent product</p><h3 data-flip-id={'project-title-'+lead.slug}>{lead.title}</h3><p>{lead.summary}</p><dl><div><dt>Focus</dt><dd>{lead.focus??'Product engineering'}</dd></div><div><dt>Status</dt><dd>{lead.status}</dd></div></dl><ArrowLink to={`/work/${lead.slug}`}>Explore the project</ArrowLink></div><div className={`work-lead-mark ${lead.logo?'has-pakkafollow-brand':''}`} aria-hidden="true"><span>{lead.mark??'WORK'}</span>{lead.logo?<img className="pakkafollow-brand-work" src={lead.logo} alt="" width="112" height="112" loading="lazy" decoding="async"/>:<i/>}<b>01</b></div></article><div className="work-supporting" aria-label="More selected projects">{supporting.map((project,index)=><Link key={project.slug} to={`/work/${project.slug}`} className="work-supporting-item" data-project-card={project.slug} data-reveal><span>0{index+2}</span><div><h3 data-flip-id={'project-title-'+project.slug}>{project.title}</h3><p>{project.summary}</p></div><ArrowUpRight aria-hidden="true"/></Link>)}</div><ArrowLink to="/work">View all work</ArrowLink></section>}
function EngineeringIndex(){return <section className="engineering-index" aria-labelledby="engineering-index-title"><header className="catalog-header"><p className="eyebrow">03 / Engineering</p><div><h2 id="engineering-index-title">A working practice, not a tool inventory.</h2><p>Areas of focus are grouped by the decisions they support, with the technologies kept in their real context.</p></div></header><div className="engineering-index-list">{capabilities.slice(0,4).map(([title,description,tools],index)=><Link key={title} to="/engineering" className="engineering-index-item" data-reveal><span>0{index+1}</span><h3>{title}</h3><p>{description}</p><small>{tools.slice(0,3).join(' / ')}</small><ArrowRight aria-hidden="true"/></Link>)}</div></section>}
function NowLedger(){return <section id="now" className="now-ledger" aria-labelledby="now-ledger-title"><header className="catalog-header"><p className="eyebrow">04 / Now</p><div><h2 id="now-ledger-title">Current focus, kept specific.</h2><p>A small, maintainable record of what is being built, studied, and explored.</p></div></header><div className="now-ledger-list">{nowSnapshot.items.slice(0,3).map(([label,text],index)=><article key={label} data-reveal><span>0{index+1}</span><h3>{label}</h3><p>{text}</p>{index===0&&<Link to="/work/pakkafollow" className="now-ledger-link">View PakkaFollow <ArrowUpRight aria-hidden="true"/></Link>}</article>)}</div><div className="ledger-footer"><p>Last updated: {nowSnapshot.lastUpdated}</p><ArrowLink to="/now">Read the current snapshot</ArrowLink></div></section>}
function JourneyStrip(){return <section className="journey-strip" aria-labelledby="journey-strip-title"><header className="catalog-header"><p className="eyebrow">05 / Journey</p><div><h2 id="journey-strip-title">Built through successive layers of practice.</h2><p>The professional direction is shaped by learning foundations, shipping projects, and moving toward connected product systems.</p></div></header><ol>{journey.map(([title,text],index)=><li key={title} data-reveal><span>0{index+1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol><ArrowLink to="/about">About me</ArrowLink></section>}
function Home(){
  useReveal();
  usePageMeta('CTO',pageDescriptions['/']);
  return <main id="main">
    <PortfolioDiwali />
    <CinematicHome projects={projects} profile={profile}/>
    <FounderDesk/>
    <VisitorRoutes/>
    <EditorialIntro/>
    <SelectedWork/>
    <EngineeringIndex/>
    <NowLedger/>
    <JourneyStrip/>
    <ContactBlock/>
  </main>;
}
function Page({label,title,intro,metaTitle,children,className=''}){const {pathname}=useLocation();const legalReading=className.split(/\s+/).some(value=>['legal-page','founder-thesis-page'].includes(value));useReveal();usePageMeta(metaTitle||title,pageDescriptions[pathname]||intro);return <><StructuredData data={{'@context':'https://schema.org','@type':'WebPage',name:title,description:pageDescriptions[pathname]||intro,url:`https://vamsimarripudi.me${pathname}`}}/><main id="main" className={className ? "page " + className : "page"}><header className="page-hero" data-reveal={legalReading?undefined:''}><p className="eyebrow">{label}</p><h1>{title}</h1><p>{intro}</p></header><div data-reveal={legalReading?undefined:''}>{children}</div></main></>}function Now(){return <Page label="Now" title="What I’m working on." intro="A concise snapshot of the current build, the next idea, and ongoing engineering work."><div className="now-page now-page-refined">{nowSnapshot.items.map(([label,text],index)=><article key={label} className={index===0?'now-item is-highlighted':'now-item'}><div className="now-item-label"><span>0{index+1}</span><p>{label}</p></div><div><h2>{text}</h2>{index===0&&<Link className="now-item-link" to="/work/pakkafollow">Explore PakkaFollow <ArrowUpRight aria-hidden="true"/></Link>}{index===1&&<Link className="now-item-link" to="/work">See product work <ArrowRight aria-hidden="true"/></Link>}</div></article>)}<p className="last-updated">Last updated: {nowSnapshot.lastUpdated}</p></div></Page>}function WorkArchive({records}){
  const [query,setQuery]=useState('');
  const [order,setOrder]=useState('recent');
  const visible=useMemo(()=>{
    const needle=query.trim().toLowerCase();
    const matching=records.filter(p=>!needle||[p.title,p.summary,p.slug,...(p.tech||[])].some(text=>String(text).toLowerCase().includes(needle)));
    return order==='title'?[...matching].sort((a,b)=>a.title.localeCompare(b.title)):matching;
  },[records,query,order]);
  return <section className="p4-work-explorer" aria-label="Explore selected project records">
    <div className="p4-explorer-toolbar">
      <label className="p4-explorer-search">
        <Search aria-hidden="true"/>
        <span className="sr-only">Find a project by name or technology</span>
        <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a selected project" autoComplete="off"/>
      </label>
      <label className="p4-explorer-order"><span>Sort</span>
        <select value={order} onChange={e=>setOrder(e.target.value)}>
          <option value="recent">Portfolio order</option><option value="title">Project name</option>
        </select>
      </label>
    </div>
    <p className="p4-explorer-count" role="status" aria-live="polite">{visible.length} {visible.length===1?'project':'projects'} shown</p>
    <div className="project-grid archive-grid">{visible.map((p,i)=><ProjectCard key={p.slug} project={p} number={String(i+2).padStart(2,'0')}/>)}</div>
    {visible.length===0&&<p className="p4-explorer-empty">No matching projects. Try another name or technology.</p>}
  </section>;
}
function Work(){
  const featured=projects.slice(0,1),archive=projects.slice(1);
  return <Page label="Work" title="Products, systems, and the choices behind them." intro="Two selected projects: PakkaFollow and Event Management. Launch status is stated where relevant.">
    <section className="work-group">
      <p className="eyebrow">Current independent product · In development</p>
      <div className="project-grid work-grid">{featured.map((p,i)=><ProjectCard key={p.slug} project={p} number={`0${i+1}`}/>)}</div>
    </section>
    <section className="archive-section">
      <p className="eyebrow">Selected project</p>
      <h2>Event Management</h2>
      <p>Technical details are shown only when supporting information is available.</p>
      <WorkArchive records={archive}/>
    </section>
  </Page>
}
function Case(){useReveal();const {pathname}=useLocation(),project=projects.find(item=>pathname===`/work/${item.slug}`);usePageMeta(project?.title||'Project not found',project?.summary||'The requested project record is not available.');if(!project)return retiredProjectPaths.has(pathname)?<Navigate to="/work" replace/>:<NotFound/>;const schema={"@context":"https://schema.org","@type":"CreativeWork",name:project.title,description:project.summary,url:`https://vamsimarripudi.me/work/${project.slug}`,creator:{"@type":"Person",name:"Vamsi Marripudi"}};return <><StructuredData data={schema}/><main id="main" className="case-study"><Link className="back-link" to="/work">Back to work</Link><div className="case-hero" data-reveal><p className="eyebrow">Case study / {project.status}</p><h1 data-flip-id={'project-title-'+project.slug}>{project.title}</h1><p>{project.summary}</p>{project.website&&<a className="arrow-link" href={project.website} target="_blank" rel="noopener noreferrer">Visit product website <ArrowUpRight/></a>}<div className={`project-art case-art ${project.logo?'pakkafollow-case-art':''}`} aria-hidden="true">{project.logo?<img src={project.logo} alt="" className="pakkafollow-brand-case" width="150" height="150" decoding="async"/>:<><div className={`project-shape ${project.slug}`}/><span>{project.title.slice(0,2).toUpperCase()}</span></>}</div></div><div className="case-grid" data-reveal><article><p className="eyebrow">Problem</p><p>{project.problem}</p></article><article><p className="eyebrow">Architecture</p><p>{project.architecture}</p></article><article className="case-decisions"><p className="eyebrow">Key decisions</p>{project.decisions.map((decision,index)=><p key={decision}><span>0{index+1}</span>{decision}</p>)}</article>{project.tech.length>0&&<article><p className="eyebrow">Technologies used</p><div className="techs">{project.tech.map(tech=><span key={tech}>{tech}</span>)}</div></article>}<article><p className="eyebrow">Scope note</p><p>This project record presents only information currently verified for public sharing. Unverified outcomes, metrics, and implementation claims are intentionally omitted.</p></article></div><ArchitectureMap project={project}/></main></>}function ArchitectureMap({project}){const [active,setActive]=useState(0);const nodes=[['Interface','The product surface where people work through responsive, accessible UI.'],['API boundary','The contract layer for validation, identity, and understandable application states.'],['Data model','The persistence layer that keeps product state and workflows coherent.']];return <section className="architecture-map" aria-labelledby="architecture-map-title"><p className="eyebrow">Architecture view</p><h2 id="architecture-map-title">A clear path through the system.</h2><p>This diagram represents the documented engineering layers for {project.title}; it is intentionally conceptual where implementation specifics are not yet public.</p><div className="architecture-flow" role="list">{nodes.map(([label],index)=><button type="button" role="listitem" key={label} className={active===index?'is-active':''} onClick={()=>setActive(index)} onFocus={()=>setActive(index)}><span>0{index+1}</span><b>{label}</b></button>)}</div><p className="architecture-detail" aria-live="polite">{nodes[active][1]}</p></section>}function Engineering(){return <Page label="Engineering" title="How I approach systems." intro="The focus is not a tool inventory. It is the product and engineering decisions that make systems useful, understandable, and maintainable."><HowIBuild/><SystemMap/><Principles/><div className="capability-page">{capabilities.map(([title,description,tools],i)=><article key={title}><span>0{i+1}</span><h2>{title}</h2><p>{description}</p><div className="techs">{tools.map(t=><small key={t}>{t}</small>)}</div></article>)}</div></Page>}function Lab(){const items=[['AI workflows','Hypothesis: AI-assisted summaries and translation can support product workflows when the boundary stays clear.'],['Operational context','Hypothesis: interfaces for timelines, profiles, and changing state make operational work easier to understand.'],['Integration patterns','Hypothesis: API and automation patterns can connect work without hiding system boundaries.'],['Developer experience','Hypothesis: small tooling improvements compound into more reliable product delivery.']];return <Page label="Lab" title="A practical engineering notebook." intro="Small experiments, local demonstrations, and hypotheses that inform the larger product work."><JsonLab/><ApiFlowLab/><section className="lab-list lab-notebook" aria-label="Lab experiments">{items.map(([title,text],i)=><article key={title}><span>0{i+1}</span><p>Experiment</p><h2>{title}</h2><p>{text}</p></article>)}</section></Page>}function Writing(){
  useReveal();
  usePageMeta('Writing','Developer notes by Vamsi Marripudi on full-stack engineering, frontend architecture, backend systems, databases, APIs, AI workflows, and lessons learned while building.');
  const featured=posts[0];
  const topics=['Frontend architecture','Backend systems','Databases','APIs & authentication','AI engineering','Developer experience'];
  return <><StructuredData data={{'@context':'https://schema.org','@type':'CollectionPage',name:'Writing by Vamsi Marripudi',description:'Developer notes on full-stack engineering and building software systems.',url:SITE_URL+'/writing',author:{'@type':'Person',name:'Vamsi Marripudi',url:SITE_URL+'/about'}}}/>
  <main id="main" className="writing-personal">
    <div className="personal-mesh" aria-hidden="true"/>
    <section className="writing-hero" data-reveal>
      <div className="writing-hero-copy">
        <p className="eyebrow">Writing / Developer notebook</p>
        <h1>Notes from the <em>build.</em></h1>
        <p>I write to make technical decisions clearer: what I tried, why a system is shaped a certain way, what failed, and what I would carry into the next build.</p>
        <div className="writing-topic-row" aria-label="Writing topics">{topics.map(topic=><span key={topic}>{topic}</span>)}</div>
      </div>
      <aside className="writing-author-card" aria-label="About the author">
        <div className="writing-author-photo"><img src="/images/vamsi-about.svg" alt="Vamsi Marripudi"/></div>
        <div><p className="eyebrow">Written by</p><h2>Vamsi Marripudi</h2><p>Full-stack developer working across interfaces, APIs, data, infrastructure, and AI-backed workflows.</p></div>
        <Link to="/about">About me <ArrowUpRight aria-hidden="true"/></Link>
      </aside>
    </section>

    {featured&&<section className="writing-featured" data-reveal aria-labelledby="writing-featured-title">
      <div className="writing-featured-index"><span>01</span><i/></div>
      <article>
        <p className="eyebrow">Latest note · {featured.category} · {featured.date}</p>
        <h2 id="writing-featured-title">{featured.title}</h2>
        <p>{featured.excerpt}</p>
        <Link className="writing-read-link" to={'/writing/'+featured.slug}>Read the note <ArrowRight aria-hidden="true"/></Link>
      </article>
      <div className="writing-signal" aria-hidden="true"><span/><span/><span/><span/><b>VM</b></div>
    </section>}

    <section className="writing-library" data-reveal aria-labelledby="writing-library-title">
      <header><div><p className="eyebrow">Notebook / Archive</p><h2 id="writing-library-title">Engineering thoughts, kept useful.</h2></div><p>Short notes, not filler. Each one starts from a real engineering question, system boundary, or lesson worth remembering.</p></header>
      <div className="writing-cards">{posts.map((p,index)=><article key={p.slug} className="writing-note-card">
        <span className="writing-note-number">{String(index+1).padStart(2,'0')}</span>
        <p className="eyebrow">{p.category} · {p.date}</p>
        <h3>{p.title}</h3>
        <p>{p.excerpt}</p>
        <Link to={'/writing/'+p.slug}>Read note <ArrowUpRight aria-hidden="true"/></Link>
      </article>)}</div>
    </section>

    <section className="writing-philosophy" data-reveal>
      <p className="eyebrow">Why I write</p>
      <h2>Good code solves the problem. Good notes preserve the reasoning.</h2>
      <p>Writing forces me to separate assumptions from facts, explain trade-offs, and leave a better trail for the next version of a system—and for the next version of myself as a developer.</p>
      <div className="writing-philosophy-links"><Link to="/engineering">Engineering approach <ArrowRight/></Link><a href={profile.github} target="_blank" rel="noreferrer">GitHub <Github/></a></div>
    </section>
  </main></>;
}
function Post(){const {pathname}=useLocation(),post=posts.find(p=>pathname.includes(p.slug));if(!post)return <NotFound/>;return <main id="main" className="article-page"><span className="editorial-reading-progress" aria-hidden="true"/><Link className="back-link" to="/writing">Back to writing</Link><article><p className="eyebrow">{post.category}  &middot;  {post.date}  &middot;  1 min read</p><h1>{post.title}</h1><p className="article-lede">{post.excerpt}</p><p>{post.body}</p></article></main>}
function About(){
  useReveal();
  usePageMeta('About','About Vamsi Marripudi, a full-stack developer building end-to-end web systems across frontend, backend, databases, cloud infrastructure, and AI workflows.');
  const stack=[
    ['Frontend','React, TypeScript, JavaScript, Next.js, Redux Toolkit, responsive CSS'],
    ['Backend','Node.js, Express, REST APIs, authentication, webhooks and service integrations'],
    ['Data','PostgreSQL, Neon, MongoDB, relational modelling and practical data workflows'],
    ['Systems','Git, GitHub, Linux, CI/CD, deployment workflows and production debugging'],
    ['AI','OpenAI APIs, AI-assisted workflows, structured outputs and application integrations']
  ];
  const learning=['Java + Spring Boot + DSA','TypeScript and Next.js depth','WebRTC and realtime systems','HTTP/3 and modern web transport','Jenkins and dependable CI/CD'];
  const principles=[
    ['01','Understand before abstracting','I prefer understanding the real workflow and constraints before introducing reusable layers.'],
    ['02','Own the whole path','A frontend decision can become a backend or data problem. I like seeing the system end to end.'],
    ['03','Make failure visible','Loading, empty, error, permission and recovery states are part of the product—not edge cases.'],
    ['04','Keep learning by shipping','I learn fastest when ideas are forced through implementation, testing, deployment and real feedback.']
  ];
  const profileSchema={'@context':'https://schema.org','@type':'ProfilePage',name:'About Vamsi Marripudi',url:SITE_URL+'/about',mainEntity:{'@type':'Person',name:'Vamsi Marripudi',url:SITE_URL+'/',jobTitle:'Chief Technology Officer (CTO)',description:'Full-stack developer working across frontend, backend systems, databases, infrastructure and AI workflows.',sameAs:[profile.github,profile.linkedin]}};
  return <><StructuredData data={profileSchema}/><main id="main" className="about-personal">
    <div className="personal-mesh about-mesh" aria-hidden="true"/>
    <section className="about-hero">
      <div className="about-hero-copy" data-reveal>
        <p className="eyebrow">About / CTO · Full-stack developer</p>
        <h1>Vamsi Marripudi.<br/><em>I build across the whole stack.</em></h1>
        <p className="about-lede">I’m CTO at KRAVIA PRIVATE LIMITED and a full-stack developer focused on turning ideas into working systems—from the interface someone touches to the API, database, integrations and deployment underneath it.</p>
        <p className="about-story-intro">My engineering path started with an Electronics and Communication Engineering background and moved deeper into software through hands-on building. I prefer learning by shipping complete flows, finding where systems break, and improving them with evidence rather than assumptions.</p>
        <div className="about-actions">
          <Link className="button-link" to="/resume">View résumé <ArrowRight/></Link>
          <a className="about-text-link" href={profile.github} target="_blank" rel="noreferrer"><Github/> GitHub</a>
          <a className="about-text-link" href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin/> LinkedIn</a>
        </div>
        <div className="about-status-strip">
          <span><b>Role</b>Full-stack Developer</span>
          <span><b>Mode</b>Build · Learn · Iterate</span>
          <span><b>Focus</b>End-to-end systems</span>
        </div>
      </div>

      <figure className="about-portrait-shell" data-reveal>
        <div className="about-orbit about-orbit-one" aria-hidden="true"/>
        <div className="about-orbit about-orbit-two" aria-hidden="true"/>
        <div className="about-photo-frame"><img src="/images/vamsi-about.svg" alt="Vamsi Marripudi seated in a sunlit outdoor setting." fetchPriority="high"/></div>
        <figcaption><span>VAMSI MARRIPUDI</span><strong>FULL-STACK DEVELOPER</strong></figcaption>
        <span className="about-float-chip chip-react">React</span>
        <span className="about-float-chip chip-node">Node.js</span>
        <span className="about-float-chip chip-data">PostgreSQL</span>
      </figure>
    </section>

    <FounderDesk/>
    <section className="about-manifesto" data-reveal>
      <p className="eyebrow">How I think about development</p>
      <div><h2>The product is not the screen.<br/>It is the <em>whole system</em> behaving correctly.</h2><p>I care about the handoff between layers: what the interface promises, what the API accepts, how data is modelled, how permissions are enforced, how failures recover, and whether the deployed system is still understandable six months later.</p></div>
    </section>

    <section className="about-stack" data-reveal aria-labelledby="about-stack-title">
      <header><p className="eyebrow">Stack / Working knowledge</p><h2 id="about-stack-title">Tools are useful when the boundaries are clear.</h2></header>
      <div className="about-stack-grid">{stack.map(([group,detail],index)=><article key={group}><span>0{index+1}</span><h3>{group}</h3><p>{detail}</p></article>)}</div>
    </section>

    <section className="about-principles" data-reveal aria-labelledby="about-principles-title">
      <header><p className="eyebrow">Working principles</p><h2 id="about-principles-title">The rules I try to keep when complexity increases.</h2></header>
      <div>{principles.map(([number,title,detail])=><article key={title}><span>{number}</span><h3>{title}</h3><p>{detail}</p></article>)}</div>
    </section>

    <section className="about-learning" data-reveal>
      <div><p className="eyebrow">Currently learning</p><h2>I don’t want the stack to stop at what I already know.</h2><p>I’m deliberately expanding into stronger backend architecture, typed application development, realtime systems, transport fundamentals and more disciplined delivery pipelines.</p></div>
      <ol>{learning.map((item,index)=><li key={item}><span>{String(index+1).padStart(2,'0')}</span>{item}</li>)}</ol>
    </section>

    <section className="about-close" data-reveal>
      <div><p className="eyebrow">Personal engineering profile</p><h2>Build useful things. Understand them deeply. Keep improving.</h2></div>
      <div><p>That is the standard I’m trying to compound over time—one interface, API, deployment, bug and lesson at a time.</p><Link to="/contact">Start a conversation <ArrowUpRight/></Link><a href={'mailto:'+profile.email}><Mail/> {profile.email}</a></div>
    </section>
  </main></>;
}
function Journey(){return <About/>}
function Changelog(){return <Page label="Changelog" title="The site is a system in progress." intro="A concise record of verified improvements to this public engineering profile."><ol className="changelog-list">{changelog.map(([date,title,detail],index)=><li key={title}><span>0{index+1}</span><div><p className="eyebrow">{date}</p><h2>{title}</h2><p>{detail}</p></div></li>)}</ol></Page>}function Resume(){return <Page label="Resume" title="A web resume, not only a file." intro="CTO at KRAVIA PRIVATE LIMITED, focused on product engineering, full-stack development, backend systems, and scalable digital products."><div className="resume-layout"><section><p className="eyebrow">Current direction</p><h2>Building product systems with attention to interfaces, services, workflows, and operational realities.</h2></section><section><p className="eyebrow">Selected work</p>{projects.map(p=><Link key={p.slug} to={`/work/${p.slug}`} className="resume-work">{p.title}<ArrowRight/></Link>)}</section><section><p className="eyebrow">Capabilities</p><p>{capabilities.map(([t])=>t).join('  &middot;  ')}</p></section><section><p className="eyebrow">Education & certifications</p><p>Details are intentionally limited to verified public information. Add institution, qualification, and certification records when ready to publish.</p></section></div><a className="button-link" href="/Vamsi-CV.pdf" target="_blank" rel="noreferrer">Download PDF resume <ArrowUpRight/></a></Page>}
function Uses(){const tools=[['Development','React, JavaScript, Node.js, Express'],['Cloud','AWS EC2, S3, Nginx, PM2, Linux'],['Data','MongoDB, MySQL, CockroachDB'],['AI','OpenAI, AI assistants, translation workflows'],['Design','Figma, design systems, UX engineering'],['Collaboration','Git, GitHub']];return <Page label="Uses" title="Tools I use to build." intro="A deliberately short list of tools that are part of current engineering and product work."><div className="uses-grid">{tools.map(([group,list])=><article key={group}><p>{group}</p><h2>{list}</h2></article>)}</div></Page>}
function Contact(){return <Page label="Conversation Studio" title="Every conversation has a purpose." intro="Connect personally with Vamsi, or start a business conversation with KRAVIA."><ConversationStudio profile={profile}/></Page>}
function Kravia(){return <Page className="founder-thesis-page" label="CTO’s desk · 2026–2031" title="Building what matters." metaTitle="The KRAVIA Thesis" intro="Why we started KRAVIA, what we believe about artificial intelligence, our corporate values and business impact, and the company we intend to build over the next five years."><KraviaProfile/></Page>}
function Privacy(){
  return <Page className="legal-page" label="Legal document" title="Privacy notice" metaTitle="Privacy Notice" intro="A clear account of what this personal site collects, why it is used, and how to ask a privacy question.">
    <LegalDocument kind="privacy" sections={privacySections} version={PRIVACY.version} lastUpdated={PRIVACY.lastUpdated} operator={PRIVACY.operator} site={PRIVACY.siteUrl.replace('https://','')} footerTitle="Privacy contact" footer={<p>For a privacy question or request, email <a href={'mailto:' + PRIVACY.contactEmail + '?subject=' + encodeURIComponent('Privacy request')}>{PRIVACY.contactEmail}</a> with <strong>Privacy request</strong> in the subject.</p>}/>
  </Page>;
}
function Terms(){
  const entries=termsSections.map(([title,body])=>({title,body}));
  return <Page className="legal-page" label="Legal document" title="Terms of use" metaTitle="Terms of Use" intro="Clear expectations for using this public portfolio and its contact paths.">
    <LegalDocument kind="terms" sections={entries} footerTitle="Related information" footer={<p>Read the <Link to="/privacy">Privacy Notice</Link> for contact-form and browser-preference details, or <Link to="/contact">start a conversation</Link> when you have a professional enquiry.</p>}/>
  </Page>;
}
function Cookies(){return <Page className="legal-page" label="Website information" title="Cookies and analytics" metaTitle="Cookies and analytics information" intro="A factual guide to this portfolio's browser storage and optional first-party analytics; it is not a newly approved product agreement.">
  <LegalDocument kind="cookies" sections={cookieInformationSections} operator="Vamsi Marripudi" site="vamsimarripudi.me" footerTitle="Your privacy choices" footer={<p>Change optional website analytics in the <Link to="/#website-analytics-preferences">website preferences</Link>. The private owner reporting area is at <Link to="/track">/track</Link>. Read the <Link to="/privacy">Privacy Notice</Link> for the existing privacy terms.</p>}/>
</Page>}
function FAQ(){return <Page label="FAQ" title="A few useful answers, without the filler." metaTitle="FAQ" intro="Practical information about Vamsi Marripudi, this portfolio, and the public contact path."><section className="faq-list" aria-label="Frequently asked questions">{faqItems.map(([question,answer],index)=><details key={question} open={index===0}><summary>{question}</summary><p>{answer}</p></details>)}</section></Page>}
function NotFound(){return <UtilityPage kind="not-found"/>}function Footer(){
 const {hash}=useLocation(),navigate=useNavigate(),[expanded,setExpanded]=useState(hash==='#website-analytics-preferences');
 const directory=useRef(null),explore=useRef(null);
 const collapse=()=>{setExpanded(false);explore.current?.focus({preventScroll:true})};
 const toggle=()=>{if(expanded){collapse();return}setExpanded(true);requestAnimationFrame(()=>{const first=directory.current?.querySelector('.footer-links a');first?.focus({preventScroll:true});directory.current?.scrollIntoView({block:'start',behavior:'instant'})})};
 useEffect(()=>{
   if(!expanded||!directory.current||readMotionMode()==='minimal'||matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return;
   const animation=gsap.fromTo(directory.current,{opacity:.55,y:5},{opacity:1,y:0,duration:.26,ease:'power2.out',clearProps:'opacity,transform'});
   return()=>{animation.kill();if(directory.current)gsap.set(directory.current,{clearProps:'opacity,transform'})};
 },[expanded]);
 useEffect(()=>{
   if(hash!=='#website-analytics-preferences')return;
   setExpanded(true);
   const reveal=()=>{const panel=document.getElementById('website-analytics-preferences');if(!panel)return false;panel.open=true;requestAnimationFrame(()=>panel.scrollIntoView({block:'center',behavior:'instant'}));return true};
   if(reveal())return;
   const observer=new MutationObserver(()=>{if(reveal())observer.disconnect()});if(directory.current)observer.observe(directory.current,{childList:true,subtree:true});return()=>observer.disconnect();
 },[hash]);
 const privacy=()=>{
   window.dispatchEvent(new Event('vm:open-privacy'));
   if(document.querySelector('.privacy-lens'))return;
   const panel=document.getElementById('website-analytics-preferences');
   if(panel){setExpanded(true);panel.open=true;requestAnimationFrame(()=>{panel.querySelector('summary')?.focus({preventScroll:true});panel.scrollIntoView({block:'center',behavior:'instant'})})}
   else navigate('/cookies');
 };
 return <footer className="site-footer polished-footer signature-footer" data-site-section="footer" onKeyDown={event=>{if(event.key==='Escape'&&expanded){event.preventDefault();collapse()}}}>
  <div className="footer-directory" id="signature-directory" ref={directory} hidden={!expanded}>
   <nav aria-label="Portfolio links" className="footer-column"><strong>Portfolio</strong><div className="footer-links"><Link to="/about">About</Link><Link to="/work">Work</Link><Link to="/engineering">Engineering</Link><Link to="/writing">Writing</Link><a href="/corner">Corner</a></div></nav>
   <nav aria-label="KRAVIA links" className="footer-column"><strong>KRAVIA</strong><div className="footer-links"><Link to="/kravia">Company</Link><Link to="/kravia#values">Corporate DNA</Link><Link to="/kravia#roadmap">Five-year vision</Link><Link to="/contact?channel=kravia">Business enquiries</Link></div></nav>
   <nav aria-label="Resources and policies" className="footer-column"><strong>Resources</strong><div className="footer-links"><Link to="/now">Now</Link><Link to="/resume">Résumé</Link><Link to="/uses">Uses</Link><Link to="/lab">Lab</Link><Link to="/faq">FAQ</Link><Link to="/legal">Legal center</Link></div></nav>
   <div className="site-preferences-slot" data-website-preferences/>
  </div>
  <div className="signature-strip">
   <div className="signature-main">
    <Link to="/" className="footer-brand" aria-label="Vamsi Marripudi home"><img src="/vm-mark.svg" alt="" width="28" height="28"/><span className="signature-identity"><strong>Vamsi Marripudi</strong><small>CTO · KRAVIA</small></span></Link>
    <button type="button" ref={explore} className="signature-explore" aria-expanded={expanded} aria-controls="signature-directory" onClick={toggle}>Explore <ChevronUp aria-hidden="true"/></button>
    <div className="footer-social" aria-label="Social profiles"><a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><Github aria-hidden="true"/></a><a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn"><Linkedin aria-hidden="true"/></a><a href={profile.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram — @vamsi.compile" title="Instagram"><Instagram aria-hidden="true"/></a><a href={'mailto:'+profile.email} aria-label="Email" title="Email"><Mail aria-hidden="true"/></a><button type="button" className="footer-back-top" onClick={()=>window.scrollTo({top:0,behavior:readMotionMode()==='minimal'||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})} aria-label="Back to top" title="Back to top"><ArrowUp aria-hidden="true"/></button></div>
   </div>
   <div className="footer-bottom"><small className="footer-copyright">&copy; {new Date().getFullYear()} Vamsi Marripudi</small><nav aria-label="Footer"><Link to="/privacy">Privacy</Link><Link to="/cookies">Cookies</Link><Link to="/terms">Terms</Link><button type="button" className="signature-privacy" onClick={privacy} aria-label="Open privacy preferences" title="Privacy preferences"><Shield aria-hidden="true"/></button></nav></div>
  </div>
 </footer>
}
const mobileLinks=[['Home','/',HomeIcon],['Work','/work',Briefcase],['KRAVIA','/kravia',Layers],['About','/about',Users],['Corner','/corner',BookOpen],['Contact','/contact',MessageCircle],['Now','/now',Clock],['Engineering','/engineering',Code],['Writing','/writing',FileText],['Résumé','/resume',FileText],['Lab','/lab',Tool],['Uses','/uses',GridIcon]];
function MobileQuickNav(){
 const {pathname}=useLocation(),[visible,setVisible]=useState(false),track=useRef(null);
 const enabled=['/','/work','/now','/resume','/engineering','/writing','/about','/journey','/lab','/uses','/contact','/kravia','/faq','/legal','/privacy','/terms','/cookies','/changelog'].includes(pathname)||pathname.startsWith('/work/')||pathname.startsWith('/writing/');
 useEffect(()=>{
   let frame=0;const media=matchMedia('(max-width:840px)'),root=document.documentElement;
   const sync=()=>{frame=0;const hero=document.querySelector('.cinematic-hero');const header=document.querySelector('.site-header');const show=enabled&&media.matches&&(pathname!=='/'||Boolean(hero&&hero.getBoundingClientRect().bottom<=Math.max(0,header?.getBoundingClientRect().bottom||0)+1));setVisible(show);root.toggleAttribute('data-mobile-nav-visible',show)};
   const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
   const resize=typeof ResizeObserver!=='undefined'?new ResizeObserver(schedule):null;const hero=document.querySelector('.cinematic-hero');if(hero)resize?.observe(hero);
   sync();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);media.addEventListener('change',schedule);
   return()=>{cancelAnimationFrame(frame);resize?.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);root.removeAttribute('data-mobile-nav-visible')};
 },[pathname,enabled]);
 useEffect(()=>{if(!visible||!track.current)return;const active=track.current.querySelector('a.active');if(active){const container=track.current;container.scrollLeft=Math.max(0,active.offsetLeft-container.offsetLeft-(container.clientWidth-active.clientWidth)/2)}},[visible,pathname]);
 if(!enabled)return null;
 return <nav className="mobile-quick-nav" aria-label="Quick navigation" hidden={!visible}><div className="mobile-nav-track" ref={track}>{mobileLinks.map(([label,to,icon])=>to==='/corner'?<a key={to} href={to}>{createElement(icon,{'aria-hidden':true})}<span>{label}</span></a>:<NavLink key={to} to={to} end={to==='/'}>{createElement(icon,{'aria-hidden':true})}<span>{label}</span></NavLink>)}</div></nav>
}
// Stable DOM regions prevent keyed footer/dock remounts from being interleaved
// with changing route fragments. Private and utility routes keep their own layout.
function PublicPortfolioShell({pathname,children}){
 const [command,setCommand]=useState(false),[theme,setTheme]=useState(()=>{
   try{return localStorage.getItem('theme')||'system'}catch{return 'system'}
 });
 useEffect(()=>setCommand(false),[pathname]);
 useEffect(()=>{
   const media=matchMedia('(prefers-color-scheme: dark)');
   const apply=()=>{const dark=theme==='dark'||(theme==='system'&&media.matches),resolved=dark?'dark':'light';document.documentElement.dataset.theme=resolved;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#121310':'#f7f6f2');try{localStorage.setItem('theme',theme)}catch{/* Session only when storage is restricted. */}};
   apply();media.addEventListener('change',apply);return()=>media.removeEventListener('change',apply);
 },[theme]);
 const cycleTheme=()=>setTheme(t=>t==='light'?'dark':t==='dark'?'system':'light');
 return <div className="portfolio-shell">
   <SiteMeasurement/><ScrollTop/><ScrollProgress/><Header command={command} setCommand={setCommand} theme={theme} cycleTheme={cycleTheme}/><MobileQuickNav/><PublicRouteMotion/>
   <div className="portfolio-route-content" key="route-content">{children}</div>
   <div className="portfolio-footer-region" key="footer-region"><Footer key={pathname}/></div>
   <ExperienceDock key={pathname} onOpenSearch={()=>setCommand(true)} theme={theme} onChangeTheme={cycleTheme}/>
   {pathname==='/'&&<WelcomeRitual/>}{pathname==='/kravia'&&<WelcomeRitual key="kravia-invitation" variant="kravia"/>}
 </div>
}
function AppShell(){
  const {pathname}=useLocation();
  const utilityPaths=['/not-found','/offline','/error','/maintenance','/rate-limited'];
  const knownPaths=['/','/now','/work','/engineering','/lab','/writing','/about','/journey','/resume','/uses','/contact','/kravia','/legal','/privacy','/terms','/cookies','/faq','/changelog','/ev-survey'];
  const knownDynamic=projects.some(project=>pathname===`/work/${project.slug}`)||posts.some(post=>pathname===`/writing/${post.slug}`);
  const utility=utilityPaths.includes(pathname)||(!knownPaths.includes(pathname)&&!knownDynamic);
  const routes=<Routes><Route path="/" element={<Home/>}/><Route path="/now" element={<Now/>}/><Route path="/work" element={<Work/>}/><Route path="/work/:slug" element={<Case/>}/><Route path="/engineering" element={<Engineering/>}/><Route path="/lab" element={<Lab/>}/><Route path="/writing" element={<Writing/>}/><Route path="/writing/:slug" element={<Post/>}/><Route path="/about" element={<About/>}/><Route path="/journey" element={<Journey/>}/><Route path="/resume" element={<Resume/>}/><Route path="/uses" element={<Uses/>}/><Route path="/contact" element={<Contact/>}/><Route path="/kravia" element={<Kravia/>}/><Route path="/legal" element={<LegalCenter/>}/><Route path="/privacy" element={<Privacy/>}/><Route path="/terms" element={<Terms/>}/><Route path="/cookies" element={<Cookies/>}/><Route path="/faq" element={<FAQ/>}/><Route path="/changelog" element={<Changelog/>}/><Route path="/birthday" element={<BirthdayPage/>}/><Route path="/birthday/:shareId" element={<BirthdayPage/>}/><Route path="/ev-survey" element={<EVSurvey/>}/><Route path="/track/*" element={<TrackApp/>}/><Route path="/not-found" element={<UtilityPage kind="not-found"/>}/><Route path="/offline" element={<UtilityPage kind="offline"/>}/><Route path="/error" element={<UtilityPage kind="error"/>}/><Route path="/maintenance" element={<UtilityPage kind="maintenance"/>}/><Route path="/rate-limited" element={<UtilityPage kind="rate-limited"/>}/><Route path="*" element={<NotFound/>}/></Routes>;
  return utility?routes:<PublicPortfolioShell pathname={pathname}>{routes}</PublicPortfolioShell>;
}
export default function App(){return <ToastProvider><AppErrorBoundary><NetworkWatcher/><AppShell/></AppErrorBoundary></ToastProvider>}
