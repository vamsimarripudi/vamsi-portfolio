// Presentation-only tab flag. No visitor identifier, timestamp, cookie or network request.
export const WELCOME_SESSION_KEY='vm_welcome_seen_v1';
let seenInMemory=false;
export function hasSeenWelcome(){
  try{return sessionStorage.getItem(WELCOME_SESSION_KEY)==='1'||seenInMemory}catch{return seenInMemory}
}
export function rememberWelcome(){
  seenInMemory=true;
  try{sessionStorage.setItem(WELCOME_SESSION_KEY,'1')}catch{/* In-memory fallback for unavailable storage. */}
}
export function localGreeting(hour=new Date().getHours()){
  if(hour>=5&&hour<12)return {period:'morning',text:'Good morning.'};
  if(hour>=12&&hour<17)return {period:'afternoon',text:'Good afternoon.'};
  return {period:'evening',text:'Good evening.'};
}
