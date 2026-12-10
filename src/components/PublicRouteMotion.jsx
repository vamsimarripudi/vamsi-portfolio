import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export const MOTION_EVENT='portfolio:motion-preference';
const KEY='portfolio-motion';
const modes=['cinematic','balanced','minimal'];

export function readMotionMode(){
  try{const value=localStorage.getItem(KEY);return modes.includes(value)?value:'cinematic'}catch{return 'cinematic'}
}
export function writeMotionMode(value){
  if(!modes.includes(value))return;
  try{localStorage.setItem(KEY,value)}catch{/* browser storage unavailable */}
  document.documentElement.dataset.portfolioMotion=value;
  window.dispatchEvent(new Event(MOTION_EVENT));
}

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
