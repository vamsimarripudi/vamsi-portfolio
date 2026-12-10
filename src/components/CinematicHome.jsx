import { createElement, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SiX } from 'react-icons/si';
import { FiArrowDown, FiArrowRight, FiArrowUpRight, FiBookOpen, FiCode, FiGithub, FiHeart, FiInstagram, FiLinkedin, FiMail, FiUser, FiZap } from 'react-icons/fi';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { readMotionMode, MOTION_EVENT, writeMotionMode } from './motionPreferences.js';
import './CinematicHome.css';

gsap.registerPlugin(ScrollTrigger);

const chapters = [
  {title:'About me',subtitle:'My story and journey',to:'/about',Icon:FiUser,tone:'blue'},
  {title:'Work & projects',subtitle:'What I build',to:'/work',Icon:FiCode,tone:'green'},
  {title:'Vamsi’s Corner',subtitle:'Stories and reflections',to:'/corner',Icon:FiBookOpen,tone:'purple'},
  {title:'Now',subtitle:'What I’m working on',to:'/now',Icon:FiZap,tone:'gold'},
];

function Landscape(){
  const [loaded,setLoaded]=useState(false);
  return <div className={"cinematic-landscape"+(loaded?" has-photo":"")} aria-hidden="true">
    <div className="cinematic-sky" data-depth=".06"/>
    <div className="cinematic-sun" data-depth=".10"/>
    <svg className="cinematic-ridge cinematic-ridge--far" data-depth=".16" viewBox="0 0 1440 680" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="cinema-far" x2="0" y2="1"><stop stopColor="#8297a4"/><stop offset="1" stopColor="#c4c7b9"/></linearGradient></defs>
      <path fill="url(#cinema-far)" d="M0 358 Q80 339 149 358 T290 345 Q359 299 433 335 T583 349 Q657 310 726 330 T854 294 Q932 264 1000 303 T1138 287 Q1264 250 1340 282 L1440 270 V680 H0Z"/>
      <path fill="#8599a0" opacity=".54" d="M0 408 Q100 375 195 394 T363 369 Q459 355 527 389 T680 360 Q785 318 868 353 T1020 327 Q1115 296 1212 341 T1440 302 V680H0Z"/>
    </svg>
    <div className="cinematic-mist" data-depth=".22"><i/><i/><i/></div>
    <svg className="cinematic-ridge cinematic-ridge--near" data-depth=".32" viewBox="0 0 1440 680" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="cinema-near" x2="0" y2="1"><stop stopColor="#58777a"/><stop offset="1" stopColor="#213d38"/></linearGradient></defs>
      <path fill="#648086" d="M0 476 Q88 415 169 446 T319 439 Q393 393 495 422 T657 402 Q743 365 825 414 T980 384 Q1111 339 1203 391 T1440 335 V680H0Z"/>
      <path fill="url(#cinema-near)" d="M0 550 Q119 470 207 488 T362 475 Q441 434 545 469 T700 445 Q805 402 905 458 T1060 425 Q1192 386 1303 421 L1440 369 V680H0Z"/>
      <path fill="#24463d" opacity=".92" d="M0 590 Q117 554 213 561 T407 545 Q531 492 644 526 T852 501 Q966 458 1090 495 T1280 467 L1440 430 V680H0Z"/>
      {Array.from({length:64},(_,i)=>{const x=i*23;const y=544+28*Math.sin(i*.45);return <path key={i} d={'M'+x+' '+(y+20)+'l7 -'+(16+i%9)+' 8 '+(16+i%9)+'z'} fill={i%2?'#2e5142':'#355c49'} opacity=".52"/>})}
    </svg>
    <svg className="cinematic-ridge cinematic-ridge--foreground" data-depth=".48" viewBox="0 0 1440 680" preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id="cinema-rock" x2="0" y2="1"><stop stopColor="#897963"/><stop offset="1" stopColor="#292e2a"/></linearGradient></defs>
      <path fill="url(#cinema-rock)" d="M730 680 Q822 613 924 601 L1052 556 1190 537 1440 581 V680Z"/>
      <path fill="#b39a79" opacity=".38" d="M880 645L1052 575 1190 537 1340 562 1170 562 1050 607Z"/>
      <path fill="#303e30" d="M1440 0 H1410 L1375 69 1320 87 1290 113 1349 97 1394 88 1410 122 1440 132Z"/>
      {Array.from({length:22},(_,i)=><ellipse key={i} cx={1440-i*8} cy={25+(i*31)%101} rx={16+i%5} ry="6" fill={i%3===0?'#667148':'#354d35'} transform={'rotate('+(-30+i%6*12)+' '+(1440-i*8)+' '+(25+(i*31)%101)+')'}/>)}
      <path d="M1306 680Q1299 612 1249 570M1314 680Q1332 626 1381 605M1289 646Q1265 611 1222 609" stroke="#263c2e" strokeWidth="5" fill="none"/>
      {Array.from({length:14},(_,i)=><ellipse key={i} cx={1228+i*12} cy={599+(i*17)%49} rx="15" ry="7" fill={i%2?'#4b6841':'#2d513b'} transform={'rotate('+(-40+i%5*19)+' '+(1228+i*12)+' '+(599+(i*17)%49)+')'}/>)}
    </svg>
    <img className="cinematic-photo" src="/images/cinematic-hero.webp" width="889" height="434" alt="" fetchPriority="high" decoding="async" data-depth=".30" onLoad={()=>setLoaded(true)} onError={()=>setLoaded(false)}/>
    <div className="cinematic-photo-light" data-depth=".12"/>
    <div className="cinematic-grain"/>
  </div>;
}

function useStory(){
  const [story,setStory]=useState({state:'loading',post:null});
  useEffect(()=>{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),6500);
    let disposed=false;
    fetch('/corner/api/posts?limit=1',{signal:controller.signal,credentials:'omit',headers:{Accept:'application/json'}})
      .then(response=>{if(!response.ok)throw Error('Story feed unavailable');return response.json()})
      .then(body=>{
        if(disposed)return;
        const post=Array.isArray(body?.data)?body.data[0]:null;
        if(post&&typeof post.slug==='string'&&/^[a-z0-9-]+$/i.test(post.slug)&&typeof post.title==='string'&&!post.demo)
          setStory({state:'ready',post});
        else setStory({state:'empty',post:null});
      })
      .catch(()=>{if(!disposed)setStory({state:'unavailable',post:null})})
      .finally(()=>clearTimeout(timeout));
    return()=>{disposed=true;clearTimeout(timeout);controller.abort()};
  },[]);
  return story;
}

function StoryCard(){
  const {state,post}=useStory();
  const [imageFailed,setImageFailed]=useState(false);
  const cover=Array.isArray(post?.media)?post.media.find(m=>typeof m.mime_type==='string'&&m.mime_type.startsWith('image/')&&typeof m.storage_key==='string'&&m.storage_key.length>0&&m.storage_key.length<512):null;
  const date=post?.published_at?new Date(post.published_at):null;
  const validDate=date&&!Number.isNaN(date.getTime());
  return <article className="cinematic-story" data-cinema-card>
    <div className="cinematic-story-art" aria-hidden="true">{cover&&!imageFailed?<img src={'/corner/media/'+encodeURIComponent(cover.storage_key)} alt="" loading="lazy" decoding="async" onError={()=>setImageFailed(true)}/>:<><span/><FiBookOpen/></>}</div>
    <div className="cinematic-story-copy">
      <span className="cinematic-category">{post?.category||'Published stories'}</span>
      <h3>{post?.title||'A space for real stories.'}</h3>
      <p>{post?(post.excerpt||post.summary||'Read the full story at Vamsi’s Corner.'):(state==='loading'?'Loading the latest published story…':'Explore the published collection at Vamsi’s Corner.')}</p>
      {validDate&&<time dateTime={date.toISOString()}>{new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(date)}</time>}
      <a href={post?'/corner/post/'+encodeURIComponent(post.slug):'/corner'}>{post?'Read story':'Explore Corner'} <FiArrowUpRight aria-hidden="true"/></a>
    </div>
  </article>;
}

function MotionControl({mode,setMode}){
  return <label className="cinematic-motion-control"><span>Motion</span><select value={mode} onChange={e=>{writeMotionMode(e.target.value);setMode(e.target.value)}} aria-label="Motion preference"><option value="cinematic">Cinematic</option><option value="balanced">Balanced</option><option value="minimal">Minimal</option></select></label>;
}

function useScene(root,mode){
  useEffect(()=>{
    const el=root.current;
    if(!el||mode==='minimal'||navigator.connection?.saveData)return;
    const mm=gsap.matchMedia();
    let pointerCleanup=()=>{};
    mm.add({desktop:'(min-width: 841px) and (pointer: fine)',mobile:'(max-width: 840px), (pointer: coarse)',reduce:'(prefers-reduced-motion: reduce)'},context=>{
      const {desktop,reduce}=context.conditions;
      if(reduce)return;
      const full=mode==='cinematic';
      const hero=el.querySelector('.cinematic-hero');
      const layers=Array.from(el.querySelectorAll('[data-depth]'));
      const intro=gsap.timeline({defaults:{ease:'power3.out',duration:full ? .8 : .45}});
      intro.fromTo(el.querySelectorAll('.cinematic-line > span'),{yPercent:85,opacity:.35},{yPercent:0,opacity:1,stagger:.12})
        .fromTo(el.querySelectorAll('[data-cinema-enter]'),{y:16,opacity:.35},{y:0,opacity:1,stagger:.075},'-=.45');
      layers.forEach(layer=>gsap.to(layer,{yPercent:Number(layer.dataset.depth)*(desktop?26:10),ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:full ? .75 : true}}));
      gsap.to(el.querySelector('.cinematic-content'),{y:desktop?-30:-12,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
      el.querySelectorAll('[data-cinema-card]').forEach(card=>gsap.fromTo(card,{y:24,opacity:.7},{y:0,opacity:1,duration:.7,ease:'power2.out',scrollTrigger:{trigger:card,start:'top 96%',once:true}}));
      const counter=el.querySelector('[data-cinema-number]');
      if(counter){
        const total=Number(counter.dataset.cinemaNumber);
        const value={n:0};
        gsap.to(value,{n:total,duration:full?1.1:.55,ease:'power2.out',onUpdate:()=>{counter.textContent=String(Math.round(value.n))},onComplete:()=>{counter.textContent=String(total)},scrollTrigger:{trigger:counter,start:'top 94%',once:true}});
      }
      if(full){
        const mist=gsap.to(el.querySelectorAll('.cinematic-mist i'),{xPercent:8,yPercent:-4,duration:9,stagger:1.5,repeat:2,yoyo:true,ease:'sine.inOut',paused:true});
        const light=gsap.to(el.querySelectorAll('.cinematic-sun,.cinematic-photo-light'),{scale:1.12,opacity:.65,duration:7,repeat:2,yoyo:true,ease:'sine.inOut',paused:true});
        let onscreen=false;
        const sync=()=>{const playing=onscreen&&!document.hidden;mist.paused(!playing);light.paused(!playing)};
        const observer=new IntersectionObserver(entries=>{onscreen=entries[0].isIntersecting;sync()});
        observer.observe(hero);
        document.addEventListener('visibilitychange',sync);
        if(desktop){
          const terrain=el.querySelector('.cinematic-landscape');
          const x=gsap.quickTo(terrain,'x',{duration:.7,ease:'power3.out'});
          const y=gsap.quickTo(terrain,'y',{duration:.7,ease:'power3.out'});
          const move=e=>{const b=hero.getBoundingClientRect();x(((e.clientX-b.left)/b.width-.5)*18);y(((e.clientY-b.top)/b.height-.5)*12)};
          const reset=()=>{x(0);y(0)};
          hero.addEventListener('pointermove',move,{passive:true});hero.addEventListener('pointerleave',reset);
          const buttons=Array.from(el.querySelectorAll('.cinematic-button'));
          const cleanButtons=buttons.map(button=>{
            const mx=gsap.quickTo(button,'x',{duration:.3,ease:'power3.out'});
            const my=gsap.quickTo(button,'y',{duration:.3,ease:'power3.out'});
            const hover=e=>{const b=button.getBoundingClientRect();mx((e.clientX-b.left-b.width/2)*.075);my((e.clientY-b.top-b.height/2)*.12)};
            const leave=()=>{mx(0);my(0)};
            button.addEventListener('pointermove',hover,{passive:true});button.addEventListener('pointerleave',leave);
            return()=>{button.removeEventListener('pointermove',hover);button.removeEventListener('pointerleave',leave)};
          });
          pointerCleanup=()=>{hero.removeEventListener('pointermove',move);hero.removeEventListener('pointerleave',reset);cleanButtons.forEach(fn=>fn())};
        }
        return()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);pointerCleanup();pointerCleanup=()=>{}};
      }
    },el);
    return()=>{mm.revert();pointerCleanup();const counter=el.querySelector('[data-cinema-number]');if(counter)counter.textContent=counter.dataset.cinemaNumber};
  },[root,mode]);
}

function spotlight(event){
  if(event.pointerType!=='mouse')return;
  const b=event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--cinema-x',event.clientX-b.left+'px');
  event.currentTarget.style.setProperty('--cinema-y',event.clientY-b.top+'px');
}

export default function CinematicHome({projects,profile}){
  const root=useRef(null);
  const [mode,setMode]=useState(readMotionMode);
  useEffect(()=>{const sync=()=>setMode(readMotionMode());window.addEventListener(MOTION_EVENT,sync);return()=>window.removeEventListener(MOTION_EVENT,sync)},[]);
  useScene(root,mode);
  const social=[[FiGithub,'GitHub',profile.github],[FiLinkedin,'LinkedIn',profile.linkedin],[FiInstagram,'Instagram',profile.instagram],[SiX,'X',profile.x],[FiMail,'Email','mailto:'+profile.email]];
  return <div className="cinematic-home" ref={root} data-motion={mode}>
    <section className="hero hero-identity cinematic-hero" aria-labelledby="cinematic-title">
      <Landscape/>
      <div className="cinematic-fade" aria-hidden="true"/>
      <div className="cinematic-content">
        <p className="cinematic-kicker" data-cinema-enter>Hi, I’m Vamsi Marripudi <span/></p>
        <h1 id="cinematic-title" className="hero-title"><span className="cinematic-line"><span>Building useful things,</span></span><span className="cinematic-line"><span>sharing <em>real stories.</em></span></span></h1>
        <p className="cinematic-intro" data-cinema-enter>CTO at KRAVIA, developer, writer and lifelong learner. I build products, write about technology and life, and share what I learn along the way.</p>
        <div className="cinematic-actions" data-cinema-enter>
          <Link className="cinematic-button cinematic-button--primary" to="/work"><FiCode/> View my work <FiArrowRight/></Link>
          <a className="cinematic-button cinematic-button--secondary" href="/corner"><FiBookOpen/> Read at Vamsi’s Corner <FiArrowRight/></a>
        </div>
        <div className="cinematic-social" data-cinema-enter>{social.map(([Icon,label,href])=><a key={label} href={href} aria-label={label} title={label} target={href.startsWith('mailto:')?undefined:'_blank'} rel="noreferrer">{createElement(Icon,{'aria-hidden':true})}</a>)}</div>
      </div>
      <a className="cinematic-scroll" href="#cinematic-explore" aria-label="Explore more"><FiArrowDown/><span>Explore</span></a>
      <MotionControl mode={mode} setMode={setMode}/>
    </section>
    <div className="cinematic-overview" data-cinema-card>
      <div className="cinematic-metric"><FiCode/><div><strong><span className="sr-only">{projects.length}</span><span aria-hidden="true" data-cinema-number={projects.length}>{projects.length}</span></strong><small>Published project records</small></div></div>
      <a href="/corner" className="cinematic-metric"><FiBookOpen/><div><strong>Stories</strong><small>Vamsi’s Corner</small></div></a>
      <Link to="/work/pakkafollow" className="cinematic-metric">{projects[0]?.logo?<img src={projects[0].logo} className="pakkafollow-brand-mark" width="30" height="30" alt=""/>:<FiZap/>}<div><strong>Building</strong><small>Current focus: PakkaFollow</small></div></Link>
      <div className="cinematic-metric"><FiHeart/><div><strong>A lot more</strong><small>To learn, build and share</small></div></div>
    </div>
    <section className="cinematic-explore" id="cinematic-explore" aria-label="Explore the portfolio">
      <div><header className="cinematic-section-heading"><FiCode/><div><h2>Explore</h2><p>A few places to get started.</p></div></header>
      <div className="cinematic-chapters">{chapters.map(({title,subtitle,to,Icon,tone})=>{const body=<><span className={'cinematic-chapter-icon '+tone}>{createElement(Icon,{'aria-hidden':true})}</span><div><strong>{title}</strong><small>{subtitle}</small></div><FiArrowRight className="cinematic-arrow"/></>;const props={className:'cinematic-chapter','data-cinema-card':true,onPointerMove:spotlight};return to==='/corner'?<a key={to} href={to} {...props}>{body}</a>:<Link key={to} to={to} {...props}>{body}</Link>})}</div></div>
      <div><header className="cinematic-section-heading"><FiBookOpen/><div><h2>From Vamsi’s Corner</h2><p>Latest thoughts, learnings and stories.</p></div><a href="/corner">All posts <FiArrowRight/></a></header><StoryCard/></div>
    </section>
  </div>;
}
