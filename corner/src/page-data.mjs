// Page data for Corner. Each function returns the plain data a page needs, so the
// same values can feed the server HTML templates and the JSON page API used by a
// client-side renderer. Access checks stay with the caller (server.mjs).
import { CATEGORIES, httpError } from './domain.mjs';

export function createPageData({store,journalSeries,languages,social,memories,v3,insights,wishes,wishDelivery,demo=false,samples,publicSnapshot,postMedia,eventCursor}){
  const mediaFor=(posts)=>Object.fromEntries(posts.map(p=>[p.id,postMedia(p)]));

  function home(){
    const f=publicSnapshot();
    let featured=store.getFeatured();
    if(!featured&&f.items.length)featured=f.items.find(p=>p.featured);
    return {posts:f.items.map(p=>journalSeries.decorate(p)),cursor:f.nextCursor,status:store.currentStatus(),featured,onThisDay:store.onThisDay(),eventCursor:eventCursor(),upcoming:store.upcoming(true),mediaByPost:mediaFor(f.items),demo:demo&&store.getFeed().items.length===0};
  }

  function category(slug){
    const active=CATEGORIES.find(v=>v.toLowerCase()===String(slug||''));
    if(!active||active==='Latest')throw httpError(404,'Page not found','NOT_FOUND');
    const f=publicSnapshot(active);
    return {posts:f.items.map(p=>journalSeries.decorate(p)),cursor:f.nextCursor,active,featuredSeries:active==='Journal'?journalSeries.featured():null,status:store.currentStatus(),eventCursor:eventCursor(),mediaByPost:mediaFor(f.items),demo:demo&&store.getFeed({category:active}).items.length===0};
  }

  function post(slug,lang='en'){
    let record=store.getPost(slug);
    if(!record&&demo)record=samples().find(x=>x.slug===slug);
    if(!record)throw httpError(404,'Post not found','NOT_FOUND');
    let posts=store.getFeed({limit:25}).items;
    if(demo&&!posts.length)posts=samples();
    const series=journalSeries.forPost(record.id);
    const next=posts.find(x=>x.id!==record.id);
    const related=posts.filter(x=>x.id!==record.id)
      .map(x=>({post:x,score:(x.category===record.category?5:0)+(x.type===record.type?3:0)+(x.tags||[]).filter(tag=>(record.tags||[]).includes(tag)).length*2}))
      .sort((a,b)=>b.score-a.score||String(b.post.published_at).localeCompare(String(a.post.published_at)))
      .slice(0,3).map(x=>x.post);
    const localized=languages.localize(record,lang||'en');
    return {post:localized.post,series,counts:record.demo?{}:store.getReactions(record.id),comments:record.demo?[]:social.approved(record.id),media:postMedia(record),next:series?null:next,related,languages:localized.available,activeLanguage:localized.language};
  }

  function series(slug){
    if(!/^[a-z0-9-]+$/.test(String(slug||'')))throw httpError(404,'Series not found','NOT_FOUND');
    const record=journalSeries.published(slug);
    if(!record)throw httpError(404,'Series not found','NOT_FOUND');
    return {series:record};
  }

  function now(){return {status:store.currentStatus()}}

  // Optional V3 features: each returns 404 when its feature flag is off, as the HTML routes do.
  const needV3=(feature)=>{if(!v3.enabled(feature))throw httpError(404,'Page not found','NOT_FOUND')};
  const needMemories=()=>{if(!memories.enabled())throw httpError(404,'Page not found','NOT_FOUND')};

  function search(query={}){
    needV3('SEARCH');
    const q={q:query.q||'',category:query.category||'',year:query.year||'',tag:query.tag||'',offset:query.offset||0,cursor:query.cursor||''};
    return {query:q,results:v3.search(q),years:v3.archive().years};
  }
  function archive(year='',cursor=''){needV3('SEARCH');return {year,...v3.archive(year,cursor)}}
  function guestbook(){needV3('GUESTBOOK');return {notes:v3.listGuestbook()}}

  function timeline(query={}){
    needMemories();
    const q={year:query.year||'',kind:query.kind||'',cursor:query.cursor||''};
    return {query:q,...memories.timeline(q)};
  }
  function albums(){needMemories();return {albums:memories.albums()}}
  function album(slug){needMemories();return {album:memories.album(slug)}}
  function collections(){needMemories();return {collections:memories.collections()}}
  function collection(slug){needMemories();return {collection:memories.collection(slug)}}

  // Owner studios. The caller has already checked the session and role.
  function guestbookQueue(user){needV3('GUESTBOOK');return {notes:v3.reviewQueue(user)}}
  function memoriesStudio(user){
    needMemories();
    memories.owner(user);
    return {
      milestones:memories.adminMilestones(user),albums:memories.adminAlbums(user),collections:memories.adminCollections(user),
      publishedPosts:store.all("SELECT id,title FROM posts WHERE state='published' ORDER BY published_at DESC LIMIT 120"),
      publishedImages:store.all("SELECT m.id,m.alt_text,p.title FROM media m JOIN posts p ON p.id=m.owner_id WHERE m.owner_type='post' AND p.state='published' AND m.mime_type LIKE 'image/%' ORDER BY m.created_at DESC LIMIT 120"),
      nowHistory:memories.adminNowHistory(user),
    };
  }
  function insightsReport(user,days=7){
    if(!insights.enabled())throw httpError(404,'Page not found','NOT_FOUND');
    return {report:insights.summary(user,{days})};
  }
  function languageStudio(user){
    if(!languages.enabled())throw httpError(404,'Page not found','NOT_FOUND');
    languages.owner(user);
    return {sources:languages.sources(user),records:languages.list(user)};
  }
  function wishesStudio(user){
    if(!wishes.enabled())throw httpError(404,'Page not found','NOT_FOUND');
    wishes.requireOwner(user);
    return {records:wishes.list(user),deliveryAvailable:!!wishDelivery?.enabled()};
  }

  return {home,category,post,series,now,search,archive,guestbook,timeline,albums,album,collections,collection,guestbookQueue,memoriesStudio,insightsReport,languageStudio,wishesStudio};
}

// Public page API routes: GET /api/pages/<name>[/<slug>]. Returns null for paths it does not own.
export function resolvePageRoute(pathName){
  const m=String(pathName||'').match(/^\/api\/pages\/([a-z-]+)(?:\/([^/]+))?(?:\/([^/]+))?\/?$/);
  if(!m)return null;
  let slug=m[2]===undefined?undefined:m[2],sub=m[3];
  try{if(slug!==undefined)slug=decodeURIComponent(slug);if(sub!==undefined)sub=decodeURIComponent(sub)}catch{return {invalid:true}}
  const name=m[1];
  if(name==='admin'){
    if(sub!==undefined)return {invalid:true};
    const admin={guestbook:'guestbookQueue',memories:'memoriesStudio',insights:'insightsReport',languages:'languageStudio',wishes:'wishesStudio'}[slug];
    return admin?{admin,name:slug}:{invalid:true};
  }
  if(sub!==undefined)return {invalid:true};
  const withSlug={category:'category',post:'post',series:'series',moments:'album',collections:'collection'};
  const without={home:'home',now:'now',search:'search',archive:'archive',guestbook:'guestbook',timeline:'timeline',moments:'albums',collections:'collections'};
  if(slug!==undefined)return withSlug[name]?{fn:withSlug[name],slug}:{invalid:true};
  return without[name]?{fn:without[name]}:{invalid:true};
}
