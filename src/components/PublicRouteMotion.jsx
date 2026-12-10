import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { MOTION_EVENT, readMotionMode } from './motionPreferences.js';

const allowed=new Set(['/','/about','/journey','/work','/now','/uses','/writing','/engineering','/resume','/lab','/contact','/changelog']);

export function PublicRouteMotion(){
  const {pathname}=useLocation();
  useEffect(()=>{
    let cleanup=()=>{};
    const run=()=>{
      cleanup();
      const mode=readMotionMode();
      document.documentElement.dataset.portfolioMotion=mode;
      if(mode==='minimal'||navigator.connection?.saveData||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      if(!allowed.has(pathname)&&!/^\/(work|writing)\/[a-z0-9-]+$/.test(pathname))return;
      const main=document.querySelector('#main');
      if(!main)return;
      const ctx=gsap.context(()=>{
        const nodes=pathname==='/'?Array.from(main.children).filter(n=>n.matches('section:not([data-reveal])')):main.querySelectorAll('.page-hero h1,.case-hero h1,.writing-hero h1,.article-page h1,.about-hero h1');
        if(nodes.length)gsap.fromTo(nodes,{y:mode==='cinematic'?18:8},{y:0,duration:mode==='cinematic' ? .7 : .35,stagger:.07,ease:'power3.out',clearProps:'transform'});
        if(pathname==='/'){
          main.querySelectorAll('.work-catalog article,.engineering-index article,.now-ledger article,.journey-strip article').forEach(card=>gsap.fromTo(card,{y:mode==='cinematic'?20:8},{y:0,duration:.55,ease:'power2.out',clearProps:'transform',scrollTrigger:{trigger:card,start:'top 94%',once:true}}));
        }
      },main);
      cleanup=()=>ctx.revert();
    };
    run();
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    window.addEventListener(MOTION_EVENT,run);media.addEventListener('change',run);
    return()=>{window.removeEventListener(MOTION_EVENT,run);media.removeEventListener('change',run);cleanup();delete document.documentElement.dataset.portfolioMotion};
  },[pathname]);
  return null;
}
