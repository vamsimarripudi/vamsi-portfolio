import { NewYearEntry } from './NewYearEntry.jsx';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FiArrowRight, FiMoon, FiSun, FiSunrise, FiX } from 'react-icons/fi';
import gsap from 'gsap';
import { MOTION_EVENT, readMotionMode } from './motionPreferences.js';
import { hasSeenWelcome, localGreeting, rememberWelcome, rememberKraviaWelcome, shouldShowKraviaWelcome } from './welcomePolicy.js';
import {INVITATION} from '../../shared/kravia-charter.mjs';
import './WelcomeRitual.css';


const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches||readMotionMode()==='minimal'||Boolean(navigator.connection?.saveData);

export default function WelcomeRitual({variant='personal'}){
  const welcome = <StandardWelcome variant={variant} />;
  return variant === 'personal' ? <NewYearEntry>{welcome}</NewYearEntry> : welcome;
}

function StandardWelcome({variant}){
  const corporate=variant==='kravia',route=corporate?'/kravia':'/';
  const [open,setOpen]=useState(()=>corporate?shouldShowKraviaWelcome(window.location.hash):!hasSeenWelcome());
  const [greeting]=useState(()=>localGreeting());
  const dialogRef=useRef(null),cardRef=useRef(null),titleRef=useRef(null),actionRef=useRef(null),revealRef=useRef(null);
  const entranceRef=useRef(null),exitRef=useRef(null),closingRef=useRef(false),dragRef=useRef(null),closeTimerRef=useRef(null);
  const finish=useCallback(()=>{clearTimeout(closeTimerRef.current);closeTimerRef.current=null;setOpen(false)},[]);
  const dismiss=useCallback(()=>{
    const dialog=dialogRef.current,card=cardRef.current;
    if(!dialog?.open||closingRef.current)return;
    closingRef.current=true;
    if(reduced()){finish();return}
    dialog.dataset.phase='closing';
    const full=readMotionMode()==='cinematic';
    const duration=full ? .48 : .24;
    // Dismissal is never contingent on the animation engine or its clock.
    closeTimerRef.current=window.setTimeout(finish,duration*1000+140);
    try{
      entranceRef.current?.progress(1).kill();
      exitRef.current=gsap.timeline({onComplete:finish,defaults:{duration,ease:'power2.inOut'}})
        .to(card,{scale:.93,y:12,opacity:0,clipPath:full?'circle(0% at 50% 50%)':'inset(0% round 24px)'},0)
        .to(revealRef.current,{'--welcome-opening':'150vmax',opacity:0},0)
        .to(document.documentElement,{'--welcome-depth':1},0);
    }catch{finish()}
  },[finish]);

  useLayoutEffect(()=>{
    if(!open)return;
    const dialog=dialogRef.current;
    if(!dialog||typeof dialog.showModal!=='function')return;
    const previous=document.activeElement,root=document.documentElement;
    closingRef.current=false;
    dialog.dataset.phase='open';
    dialog.dataset.motion=reduced()?'minimal':readMotionMode();
    root.dataset.welcomeActive='true';
    try{dialog.showModal()}catch{delete root.dataset.welcomeActive;return}
    if(corporate)rememberKraviaWelcome();else rememberWelcome();
    titleRef.current?.focus({preventScroll:true});
    return()=>{
      clearTimeout(closeTimerRef.current);closeTimerRef.current=null;
      if(dialog.open)dialog.close();
      delete root.dataset.welcomeActive;
      root.style.removeProperty('--welcome-depth');
      window.dispatchEvent(new Event('vm:welcome-closed'));
      requestAnimationFrame(()=>{
        if(root.hasAttribute('data-welcome-active')||window.location.pathname!==route)return;
        const target=previous instanceof HTMLElement&&previous!==document.body&&previous.isConnected&&!dialog.contains(previous)
          ?previous:document.querySelector('#main h1');
        if(target instanceof HTMLElement){if(target.matches('h1')&&!target.hasAttribute('tabindex'))target.tabIndex=-1;target.focus({preventScroll:true})}
      });
    };
  },[open,corporate,route]);

  useLayoutEffect(()=>{
    if(!open)return;
    const dialog=dialogRef.current,card=cardRef.current;
    if(!dialog?.open||!card)return;
    const root=document.documentElement,media=window.matchMedia('(prefers-reduced-motion: reduce)');
    let split=null,context=null,removePointer=()=>{},cancelled=false,SplitText;
    // Some embedded browsers reject the Unicode matcher inside SplitText.
    // The page and the native dialog work independently of this optional effect.
    const cleanupMotion=()=>{
      entranceRef.current?.kill();entranceRef.current=null;
      exitRef.current?.kill();exitRef.current=null;
      removePointer();removePointer=()=>{};
      split?.revert();split=null;
      context?.revert();context=null;
      root.style.removeProperty('--welcome-depth');
    };
    const run=()=>{
      cleanupMotion();
      dialog.dataset.motion=reduced()?'minimal':readMotionMode();
      if(closingRef.current){finish();return}
      if(reduced()||!SplitText)return;
      const full=readMotionMode()==='cinematic';
      const desktop=matchMedia('(min-width:841px) and (pointer:fine)').matches;
      context=gsap.context(()=>{
        split=SplitText.create(titleRef.current,{type:'words',aria:'auto',wordsClass:'welcome-word'});
        const timeline=gsap.timeline({defaults:{ease:'power3.out'},onComplete:()=>{split?.revert();split=null}});
        entranceRef.current=timeline;
        timeline.fromTo(card,{opacity:.72,scale:full ? .94 : .98,y:desktop?18:28},{opacity:1,scale:1,y:0,duration:full ? .72 : .32},0)
          .fromTo(card.querySelector('.welcome-logo'),{scale:.8,y:8,rotate:-5},{scale:1,y:0,rotate:0,duration:.64,ease:'back.out(1.5)'},.15)
          .fromTo(split.words,{yPercent:50,opacity:.25},{yPercent:0,opacity:1,duration:full ? .65 : .3,stagger:full ? .055 : .025},.28)
          .fromTo(card.querySelectorAll('[data-welcome-enter]'),{y:9,opacity:.55},{y:0,opacity:1,duration:.52,stagger:.085},.57)
          .fromTo(card.querySelector('.welcome-reflection'),{xPercent:-90,opacity:0},{xPercent:90,opacity:.7,duration:1.05,ease:'sine.inOut',clearProps:'transform'},.42);
        if(full){
          timeline.to(root,{'--welcome-depth':.985,duration:.65,ease:'power2.out'},0);
          timeline.to(card.querySelector('.welcome-reflection'),{opacity:0,duration:.28},1.48);
        }
        if(full&&desktop){
          const button=actionRef.current;
          const mx=gsap.quickTo(button,'x',{duration:.3,ease:'power3.out'}),my=gsap.quickTo(button,'y',{duration:.3,ease:'power3.out'});
          const shine=event=>{
            const b=card.getBoundingClientRect();
            card.style.setProperty('--welcome-x',((event.clientX-b.left)/Math.max(b.width,1))*100+'%');
            card.style.setProperty('--welcome-y',((event.clientY-b.top)/Math.max(b.height,1))*100+'%');
          };
          const move=event=>{const b=button.getBoundingClientRect();mx((event.clientX-b.left-b.width/2)*.07);my((event.clientY-b.top-b.height/2)*.13)};
          const leave=()=>{mx(0);my(0)};
          card.addEventListener('pointermove',shine,{passive:true});
          button.addEventListener('pointermove',move,{passive:true});button.addEventListener('pointerleave',leave);
          removePointer=()=>{card.removeEventListener('pointermove',shine);button.removeEventListener('pointermove',move);button.removeEventListener('pointerleave',leave);card.style.removeProperty('--welcome-x');card.style.removeProperty('--welcome-y');mx.tween.kill();my.tween.kill()};
        }
      },dialog);
    };
    import('gsap/SplitText').then(module=>{
      if(cancelled||closingRef.current||!dialog.open)return;
      SplitText=module.SplitText;
      gsap.registerPlugin(SplitText);
      run();
    }).catch(()=>{if(!cancelled)cleanupMotion()});
    media.addEventListener('change',run);window.addEventListener(MOTION_EVENT,run);
    return()=>{cancelled=true;media.removeEventListener('change',run);window.removeEventListener(MOTION_EVENT,run);cleanupMotion()};
  },[open,finish]);

  const handleKeys=event=>{
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();event.stopPropagation();return}
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dismiss();return}
    if(event.key!=='Tab')return;
    const controls=Array.from(dialogRef.current.querySelectorAll('button:not([disabled])')).filter(el=>el.getClientRects().length);
    if(!controls.length)return;
    const first=controls[0],last=controls.at(-1),active=document.activeElement;
    if(event.shiftKey&&(active===first||!controls.includes(active))){event.preventDefault();last.focus()}
    else if(!event.shiftKey&&(active===last||!controls.includes(active))){event.preventDefault();first.focus()}
  };
  const pointerDown=event=>{
    if(event.button!==0||closingRef.current)return;
    dragRef.current={id:event.pointerId,y:event.clientY};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pointerMove=event=>{
    const drag=dragRef.current;
    if(!drag||drag.id!==event.pointerId||reduced())return;
    cardRef.current?.style.setProperty('--welcome-drag',Math.max(0,Math.min(110,(event.clientY-drag.y)*.7))+'px');
  };
  const resetDrag=()=>{dragRef.current=null;cardRef.current?.style.removeProperty('--welcome-drag')};
  const pointerUp=event=>{
    const drag=dragRef.current;
    if(!drag||drag.id!==event.pointerId)return;
    const distance=event.clientY-drag.y;
    resetDrag();
    if(distance>55)dismiss();
  };
  if(!open)return null;
  return createPortal(
    <dialog ref={dialogRef} className={corporate?"welcome-dialog kravia-invitation":"welcome-dialog"} aria-labelledby="welcome-title" aria-describedby="welcome-description" aria-modal="true" onCancel={event=>{event.preventDefault();dismiss()}} onKeyDown={handleKeys} onClick={event=>{if(event.target===event.currentTarget)dismiss()}}>
      <div ref={revealRef} className="welcome-reveal" aria-hidden="true"/>
      <div ref={cardRef} className="welcome-card">
        <div className="welcome-effects" aria-hidden="true"><div className="welcome-reflection"/></div>
        <button className="welcome-grab" type="button" aria-label="Dismiss welcome sheet" onClick={dismiss} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={resetDrag}><span/></button>
        <button className="welcome-close" type="button" aria-label="Close welcome" onClick={dismiss}><FiX aria-hidden="true"/></button>
        <div className="welcome-inner">
          <div className="welcome-logo">{corporate&&<div className="invitation-orbit" aria-hidden="true"><i/><i/><span/></div>}<img src={corporate?"/brand/kravia-official.png":"/vm-mark.svg"} width="58" height="58" alt={corporate?"KRAVIA PRIVATE LIMITED original logo":"Vamsi Marripudi"}/></div>
          <p className="welcome-kicker" data-welcome-enter><span/> {corporate?INVITATION.kicker:"A personal space on the internet"} <span/></p>
          {corporate?<div className="invitation-brand" data-welcome-enter><strong>KRAVIA</strong><small>PRIVATE LIMITED</small></div>:<div className="welcome-time" data-welcome-enter aria-hidden="true">{greeting.period==='morning'?<FiSunrise/>:greeting.period==='afternoon'?<FiSun/>:<FiMoon/>}</div>}
          <h2 id="welcome-title" ref={titleRef} tabIndex={-1} className="welcome-title"><span>{corporate?INVITATION.title:greeting.text}</span><em>{corporate?INVITATION.emphasis:"Welcome to my world."}</em></h2>
          <p id="welcome-description" className="welcome-description" data-welcome-enter>{corporate?INVITATION.description:"A little bit of engineering, a little bit of life, and everything I learn along the way."}</p>
          {corporate&&<p className="invitation-principles" data-welcome-enter>{INVITATION.principles}</p>}
          <button ref={actionRef} type="button" className="welcome-enter" onClick={dismiss}><span>{corporate?INVITATION.action:"Enter my world"}</span><FiArrowRight aria-hidden="true"/></button>
          {corporate?<div className="welcome-foot invitation-signature" data-welcome-enter><strong>{INVITATION.name}</strong><small>{INVITATION.role}</small></div>:<p className="welcome-foot" data-welcome-enter>Built with curiosity. Shared with purpose.</p>}
        </div>
      </div>
    </dialog>,document.body
  );
}
