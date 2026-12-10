import {useEffect} from 'react';
import gsap from 'gsap';
import {readMotionMode} from './motionPreferences.js';
export function useExperienceMotion(ref,key){
 useEffect(()=>{if(!ref.current||matchMedia('(prefers-reduced-motion: reduce)').matches||readMotionMode()==='minimal'||navigator.connection?.saveData)return;const ctx=gsap.context(()=>gsap.fromTo(ref.current.querySelectorAll('h2,.experience-purpose-grid > button,.experience-form > label,.experience-success'),{y:9,opacity:.72},{y:0,opacity:1,duration:.35,stagger:.025,ease:'power2.out',clearProps:'transform,opacity'}),ref.current);return()=>ctx.revert()},[ref,key])
}
