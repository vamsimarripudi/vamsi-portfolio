// Turns page JSON (from page-data.mjs / GET /api/v1/pages/*) into page HTML with
// the existing templates. The server and the browser run this same module, so a
// page drawn in the browser matches the server-built page exactly.
// Browser-safe: no Node.js imports anywhere in this module's import graph.
import { feedPage, detailPage, journalSeriesPage } from './ui.mjs';
import { searchPage, archivePage, guestbookPage, guestbookModerationPage } from './v3-ui.mjs';
import { timelinePage, albumsPage, albumPage, collectionsPage, collectionPage, nowHistoryPage, memoriesStudioPage } from './v3-memories-ui.mjs';
import { insightsPage } from './v3-insights-ui.mjs';
import { languageStudioPage } from './v3-languages-ui.mjs';
import { wishesStudioPage } from './v3-wishes-ui.mjs';

// The templates were written to call service objects. These adapters answer the
// same calls from already-loaded page data. Access checks happened on the server
// when the data was produced, so the check methods here do nothing.
const noop=()=>{};
const v3From=(data)=>({
  search:()=>data.results,
  archive:()=>({years:data.years||[],items:data.items||[],nextCursor:data.nextCursor||null}),
  listGuestbook:()=>data.notes,
  reviewQueue:()=>data.notes,
});
const memoriesFrom=(data)=>({
  owner:noop,
  timeline:()=>data,
  albums:()=>data.albums,
  album:()=>data.album,
  collections:()=>data.collections,
  collection:()=>data.collection,
  adminMilestones:()=>data.milestones,
  adminAlbums:()=>data.albums,
  adminCollections:()=>data.collections,
  adminNowHistory:()=>data.nowHistory,
  publishedPostOptions:()=>data.publishedPosts,
  publishedImageOptions:()=>data.publishedImages,
});

const views={
  home:(d)=>feedPage(d),
  category:(d)=>feedPage(d),
  post:(d)=>detailPage(d),
  series:(d)=>journalSeriesPage(d),
  now:(d)=>nowHistoryPage(null,d.status),
  search:(d)=>searchPage(v3From(d),d.query),
  archive:(d)=>archivePage(v3From(d),d.year||'',''),
  guestbook:(d)=>guestbookPage(v3From(d)),
  timeline:(d)=>timelinePage(memoriesFrom(d),d.query),
  albums:(d)=>albumsPage(memoriesFrom(d)),
  album:(d)=>albumPage(memoriesFrom(d),d.album.slug),
  collections:(d)=>collectionsPage(memoriesFrom(d)),
  collection:(d)=>collectionPage(memoriesFrom(d),d.collection.slug),
  'admin/guestbook':(d,actor)=>guestbookModerationPage(v3From(d),actor),
  'admin/memories':(d,actor)=>memoriesStudioPage(memoriesFrom(d),actor),
  'admin/insights':(d,actor)=>insightsPage({summary:()=>d.report},actor,{days:d.report.window.days}),
  'admin/languages':(d,actor)=>languageStudioPage({owner:noop,sources:()=>d.sources,list:()=>d.records},actor),
  'admin/wishes':(d,actor)=>wishesStudioPage({requireOwner:noop,list:()=>d.records},actor,{enabled:()=>!!d.deliveryAvailable}),
};

export const PAGE_VIEWS=Object.freeze(Object.keys(views));

export function renderPageHtml(name,data,{actor=null}={}){
  const view=views[name];
  if(!view)throw Error('Unknown page view: '+name);
  return view(data,actor);
}

// Prefix root-relative links with the mount path (e.g. /corner). Same rule the
// server has always applied to its pages.
export function withBasePath(html,basePath){
  if(!basePath)return html;
  return html.replace(/(href|src|poster|action)=(["'])\/(?!\/|website-analytics\.js)/g,(_,attr,quote)=>`${attr}=${quote}${basePath}/`);
}

// The page-data API path for a page URL path (without the mount path).
export function pageApiPath(pathname){
  if(pathname==='/')return '/api/v1/pages/home';
  return '/api/v1/pages'+String(pathname).replace(/^\/admin\/v3\//,'/admin/');
}
