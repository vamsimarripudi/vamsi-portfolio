import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { MOTION_EVENT, readMotionMode, writeMotionMode } from './motionPreferences.js';
import './PublicEditorial.css';

gsap.registerPlugin(ScrollTrigger,Flip);
const allowed=new Set(['/','/about','/journey','/work','/now','/uses','/writing','/engineering','/resume','/lab','/contact','/kravia','/changelog']);
const isPublic=pathname=>allowed.has(pathname)||/^\/(work|writing)\/[a-z0-9-]+$/.test(pathname);
let pendingFlip=null;
const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData||readMotionMode()==='minimal';

export function PublicMotionSettings(){
  const {pathname}=useLocation();
  const [mode,setMode]=useState(readMotionMode);
  useEffect(()=>{const sync=()=>setMode(readMotionMode());window.addEventListener(MOTION_EVENT,sync);return()=>window.removeEventListener(MOTION_EVENT,sync)},[]);
  if(!isPublic(pathname)||pathname==='/')return null;
  return <label className="editorial-motion-settings">Motion <select aria-label="Motion preference" value={mode} onChange={event=>{writeMotionMode(event.target.value);setMode(event.target.value)}}><option value="cinematic">Cinematic</option><option value="balanced">Balanced</option><option value="minimal">Minimal</option></select></label>;
}

export function PublicRouteMotion(){
  const {pathname}=useLocation();
  const publicRoute=isPublic(pathname);
  useEffect(()=>{
    if(!publicRoute)return;
    let cleanup=()=>{};
    const capture=event=>{
      if(reduceMotion()||readMotionMode()!=='cinematic'||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      const anchor=event.target instanceof Element?event.target.closest('a[href]'):null;
      if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
      const url=new URL(anchor.href,location.origin);
      if(url.origin!==location.origin||!/^\/work\/[a-z0-9-]+$/.test(url.pathname))return;
      const card=anchor.closest('[data-project-card]');
      const title=card?.querySelector('[data-flip-id]');
      if(title)pendingFlip={path:url.pathname,state:Flip.getState(title),time:performance.now()};
    };
    document.addEventListener('click',capture,true);
    const run=()=>{
      cleanup();
      const mode=readMotionMode();
      document.documentElement.dataset.portfolioMotion=mode;
      if(reduceMotion()){pendingFlip=null;return}
      const main=document.querySelector('#main');
      if(!main)return;
      const full=mode==='cinematic';
      const ctx=gsap.context(()=>{
        const title=pathname==='/'?null:main.querySelector('.page-hero h1,.case-hero h1,.writing-hero h1,.article-page h1,.about-hero h1');
        const flip=pendingFlip?.path===pathname&&performance.now()-pendingFlip.time<1600?pendingFlip:null;
        pendingFlip=null;
        if(title&&full&&flip&&title.hasAttribute('data-flip-id')){
          Flip.from(flip.state,{targets:title,scale:true,duration:.68,ease:'power3.inOut',absolute:false,prune:true});
        }else if(title){
          gsap.fromTo(title,{y:full?18:8,clipPath:full?'inset(0 0 18% 0)':'inset(0 0 0% 0)'},{y:0,clipPath:'inset(0 0 0% 0)',duration:full ? .64 : .3,ease:'power3.out',clearProps:'transform,clipPath'});
        }
        const intro=main.querySelectorAll('.page-hero > .eyebrow,.page-hero > p:not(.eyebrow),.case-hero > p,.about-hero .about-lede,.writing-hero-copy > p:not(.eyebrow),.article-lede');
        if(intro.length)gsap.fromTo(intro,{y:full?12:5},{y:0,stagger:.07,duration:.46,ease:'power2.out',clearProps:'transform'});
        const cardSelector=pathname==='/'?'.work-lead,.work-supporting-item,.engineering-index-item,.now-ledger-list article,.journey-strip li,.catalog-header':'.project-card,.work-group > .upcoming-product,.now-item,.uses-grid article,.resume-layout section,.case-grid article,.about-stack-grid article,.about-principles article,.about-learning li,.writing-note-card,.writing-featured,.capability-page article,.lab-list article,.contact-layout form,.architecture-map';
        const cards=Array.from(main.querySelectorAll(cardSelector)).filter(node=>!node.closest('.cinematic-home'));
        cards.forEach((card,index)=>{
          gsap.fromTo(card,{y:full?18:7},{y:0,duration:full ? .56 : .3,delay:full?(index%3)*.035:0,ease:'power2.out',clearProps:'transform',scrollTrigger:{trigger:card,start:'top 96%',once:true}});
        });
        if(full&&matchMedia('(min-width:841px) and (pointer:fine)').matches){
          const photo=main.querySelector('.about-photo-frame img');
          if(photo)gsap.fromTo(photo,{scale:1.035,yPercent:-2},{scale:1,yPercent:2,ease:'none',scrollTrigger:{trigger:photo,start:'top bottom',end:'bottom top',scrub:.6}});
        }
        const progress=main.querySelector('.editorial-reading-progress');
        if(progress)gsap.fromTo(progress,{scaleX:0},{scaleX:1,ease:'none',scrollTrigger:{trigger:main,start:'top top',end:'bottom bottom',scrub:true}});
      },main);
      cleanup=()=>ctx.revert();
    };
    run();
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener(MOTION_EVENT,run);media.addEventListener('change',run);
    return()=>{document.removeEventListener('click',capture,true);window.removeEventListener(MOTION_EVENT,run);media.removeEventListener('change',run);cleanup();delete document.documentElement.dataset.portfolioMotion};
  },[pathname,publicRoute]);
  return publicRoute?<span hidden data-public-portfolio-marker/>:null;
}
