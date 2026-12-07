// Domain constants and helpers with no Node.js dependencies, shared by the
// server and the browser renderer. domain.mjs re-exports these.
export const CATEGORIES=['Latest','Wishes','Builds','Notes','Journal','Moments'];
export const REACTIONS=['❤️','👏','🔥','🎉'];
export const typeLabels={wish:'WISH',announcement:'ANNOUNCEMENT',tech_note:'TECH NOTE',journal:'JOURNAL',build:'BUILD',moment:'MOMENT'};
export const now=()=>new Date().toISOString();
export function statuses(post,nowDate=now()){
  const tags=[];
  if(post.featured)tags.push('FEATURED');
  else if(post.pinned)tags.push('PINNED');
  else if(post.milestone)tags.push('MILESTONE');
  else if(post.published_at&&Date.parse(nowDate)-Date.parse(post.published_at)<7*86400000)tags.push('LATEST');
  else if(post.published_at&&post.updated_at&&Date.parse(post.updated_at)-Date.parse(post.published_at)>86400000)tags.push('UPDATED');
  return tags.slice(0,1);
}
