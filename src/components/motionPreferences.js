export const MOTION_EVENT='portfolio:motion-preference';
const KEY='portfolio-motion';
const modes=['cinematic','balanced','minimal'];
let memoryMode='cinematic';

export function readMotionMode(){
  try{const value=localStorage.getItem(KEY);return modes.includes(value)?value:memoryMode}catch{return memoryMode}
}
export function writeMotionMode(value){
  if(!modes.includes(value))return;
  memoryMode=value;
  try{localStorage.setItem(KEY,value)}catch{/* browser storage unavailable */}
  document.documentElement.dataset.portfolioMotion=value;
  window.dispatchEvent(new Event(MOTION_EVENT));
}

