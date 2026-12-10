import {useEffect,createElement} from 'react';
import {FiActivity,FiAlertCircle,FiBarChart2,FiBookOpen,FiCode,FiCoffee,FiHeadphones,FiHeart,FiLayers,FiMic,FiMonitor,FiPackage,FiSmile,FiSun,FiTool,FiUsers} from 'react-icons/fi';
import gsap from 'gsap';
import {readMotionMode} from './motionPreferences.js';
const icons={handshake:FiUsers,code:FiCode,book:FiBookOpen,coffee:FiCoffee,package:FiPackage,monitor:FiMonitor,layers:FiLayers,chart:FiBarChart2,headphones:FiHeadphones,mic:FiMic,smile:FiSmile,palette:FiSun,alert:FiAlertCircle,bulb:FiActivity,heart:FiHeart};
export function ExperienceIcon({name}){return createElement(icons[name]||FiTool,{'aria-hidden':true})}
export function useExperienceMotion(ref,key){
 useEffect(()=>{if(!ref.current||matchMedia('(prefers-reduced-motion: reduce)').matches||readMotionMode()==='minimal'||navigator.connection?.saveData)return;const ctx=gsap.context(()=>gsap.fromTo(ref.current.querySelectorAll('h2,.experience-purpose-grid > button,.experience-form > label,.experience-success'),{y:9,opacity:.72},{y:0,opacity:1,duration:.35,stagger:.025,ease:'power2.out',clearProps:'transform,opacity'}),ref.current);return()=>ctx.revert()},[ref,key])
}
export function ExperienceFields({fields,answers,errors={},onChange,disabled=false}){
 return <div className="experience-fields">{fields.map(field=>{
 const props={name:field.id,value:answers[field.id]||'',onChange:event=>onChange(field.id,event.target.value),required:field.required,disabled,'aria-invalid':Boolean(errors[field.id]),'aria-describedby':errors[field.id]?'error-'+field.id:undefined};
 return <label key={field.id} className={field.type==='textarea'?'experience-wide':''}><span>{field.label}{field.required&&<small aria-hidden="true"> *</small>}</span>{field.type==='textarea'?<textarea {...props} rows={4} maxLength={field.max}/>:field.type==='select'?<select {...props}><option value="">Choose an option</option>{field.options.map(x=><option key={x}>{x}</option>)}</select>:<input {...props} type={field.type} maxLength={field.max} autoComplete={field.id==='email'?'email':field.id==='name'?'name':'off'}/>} {field.type==='textarea'&&<small className="experience-count" aria-hidden="true">{(answers[field.id]||'').length}/{field.max}</small>}{errors[field.id]&&<small id={'error-'+field.id} className="experience-error">{errors[field.id]}</small>}</label>})}</div>
}
