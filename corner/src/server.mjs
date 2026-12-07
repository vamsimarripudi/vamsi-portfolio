import {ReadingAnalytics} from './reading-analytics.mjs';
import {normalizeDiwaliSender, personalizeDiwaliHtml} from './diwali-sender.mjs';
import { dispatchPortfolioRequest } from './unified-dispatch.mjs';
import { startUnifiedMaintenance } from './unified-maintenance.mjs';
import {readingRoutes} from './reading-routes.mjs';
import {createStoriesService} from './stories-service.mjs';
import {createStoriesStudio} from './stories-studio.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { config,ROOT } from './config.mjs';
import { Store } from './store.mjs';
import { V3Engagement } from './v3-engagement.mjs';
import { v3Routes } from './v3-routes.mjs';
import { V3Memories } from './v3-memories.mjs';
import {WishesStudio} from './v3-wishes.mjs';
import {V3Insights} from './v3-insights.mjs';
import {insightRoutes} from './v3-insights-routes.mjs';
import {insightsPage} from './v3-insights-ui.mjs';
import {V3Languages} from './v3-languages.mjs';
import {languageRoutes} from './v3-languages-routes.mjs';
import {languageStudioPage} from './v3-languages-ui.mjs';
import {WishDelivery} from './v3-wish-delivery.mjs';import {CornerSocial} from './v5-social.mjs';
import {CornerMediaJobs,inspectAppleMedia,normalizeHeicImage} from './v5-media.mjs';
import {CommunicationCenter} from './communication-center.mjs';
import {communicationRoutes} from './communication-routes.mjs';
import {communicationsPage} from './communication-ui.mjs';
import {verifyResendWebhook} from './v3-resend-webhook.mjs';
import {wishesRoutes} from './v3-wishes-routes.mjs';
import {wishesStudioPage} from './v3-wishes-ui.mjs';
import {sanitizeImage} from './media-privacy.mjs';
import {ImageDerivatives} from './v3-image-derivatives.mjs';
import {renderSyndication} from './v3-syndication.mjs';
import { memoriesRoutes } from './v3-memories-routes.mjs';
import {auditLatestOffsiteMigration} from './v3-restore-audit.mjs';
import { timelinePage,albumsPage,albumPage,collectionsPage,collectionPage,nowHistoryPage,memoriesStudioPage } from './v3-memories-ui.mjs';
import { searchPage, archivePage, guestbookPage, guestbookModerationPage, followPage, followConfirmPage, unsubscribePage } from './v3-ui.mjs';
import { IdentityService, privilegedRole, staffPermission } from './identity.mjs';
import { identityRoutes, isIdentityPath } from './identity-routes.mjs';
import { accountPage } from './identity-ui.mjs';
import { legalPage, isLegalPath } from './legal-ui.mjs';
import { startOffsiteScheduler, backupFresh } from './offsite-backup.mjs';
import { escapeHtml, samples, feedPage, detailPage, simplePage, adminPage, journalSeriesPage } from './ui.mjs';
import {JournalSeries} from './journal-series.mjs';
import {createPageData,resolvePageRoute} from './page-data.mjs';
import {renderPageHtml,withBasePath,pageApiPath} from './page-views.mjs';
import {toClientShell} from './client-shell.mjs';
import {publicRuntime} from './runtime.mjs';
import {composerPreview} from './composer-preview.mjs';
import {OwnerCommand} from './owner-command.mjs';
import {CommandAgent} from './command-agent.mjs';
import {CommandChatService} from './command-chat-service.mjs';
import {commandChatRoutes} from './command-chat-routes.mjs';
import {createCornerMcpNodeHandler} from './mcp.mjs';
import { freshToken, passwordVerify } from './auth.mjs';
import { openApiDocument } from './openapi.mjs';
import { CATEGORIES, REACTIONS, typeLabels, zoneLocalToUtc, httpError, pureText, sha, clamp, secureEqual, isValidTimeZone } from './domain.mjs';
const store=new Store();
store.bootstrap(config.adminEmail,config.adminHash);
const journalSeries=new JournalSeries(store);
const ownerCommand=new OwnerCommand(store);
const commandAgent=new CommandAgent({apiKey:process.env.OPENAI_API_KEY||'',enabled:process.env.CORNER_COMMAND_AI==='1',model:process.env.CORNER_COMMAND_MODEL||'gpt-6.1-sol'});
const commandChatEnabled=process.env.CORNER_COMMAND_CHAT!=='0';
const commandChat=new CommandChatService({store,queue:ownerCommand,agent:commandAgent,uploads:config.uploads,imageEnabled:process.env.CORNER_COMMAND_IMAGES!=='0',maxRequests:Number(process.env.CORNER_COMMAND_DAILY_REQUESTS)||100});
const handleCommandChat=commandChatRoutes({service:commandChat,enabled:commandChatEnabled,readJSON,readBody,ok,limit});
const cornerMcp=createCornerMcpNodeHandler({store,journalSeries,siteUrl:config.siteUrl});
const identity=new IdentityService(store);
const v3=new V3Engagement(store,{sendMail:(message)=>identity.sender(message)});
const memories=new V3Memories(store);
const wishes=new WishesStudio(store);
const insights=new V3Insights(store);
const languages=new V3Languages(store);
const wishDelivery=new WishDelivery(store,{sendMail:mail=>identity.sender(mail)});const social=new CornerSocial(store);
const mediaJobs=new CornerMediaJobs(store,{uploads:config.uploads});
const communications=new CommunicationCenter(store,{sendMail:mail=>identity.sender(mail)});
const imageDerivatives=new ImageDerivatives();
if(config.prod&&!config.sessionSecret)throw Error('SESSION_SECRET is required in production');
const DEV_SECRET=crypto.randomBytes(32).toString('hex');
const signKey=config.sessionSecret||DEV_SECRET;
const reading=new ReadingAnalytics(store,{secret:signKey});
const storyBooks=createStoriesService({store,journalSeries,siteUrl:config.siteUrl,basePath:config.basePath});
const storyStudio=createStoriesStudio({store,journalSeries,siteUrl:config.siteUrl,basePath:config.basePath,timezone:config.timezone});
const staticRoot=path.join(ROOT,'public');
const eventCursor=()=>store.one('SELECT COALESCE(MAX(seq),0) AS n FROM realtime_events').n;
const pageData=createPageData({store,journalSeries,languages,social,memories,v3,insights,wishes,wishDelivery,demo:config.demo,samples,publicSnapshot,postMedia,eventCursor});
// Same session and role checks as the matching /admin HTML studio routes.
const pageAdminChecks={guestbook:'/api/admin/comments',memories:'/api/admin/settings',insights:'/api/admin/analytics/summary',languages:'/api/admin/settings',wishes:'/api/admin/posts'};
const mimeTypes={'.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.svg':'image/svg+xml','.ico':'image/x-icon','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.mjs':'text/javascript; charset=utf-8'};
const jsonType='application/json; charset=utf-8';
const date=()=>new Date().toISOString();
const duration=(start)=>Date.now()-start;
const log=(severity,fields)=>console[severity](JSON.stringify({at:date(),app:'corner',...fields}));
function end(res,status,body,headers={}){res.writeHead(status,headers);res.end(body)}
function json(res,data,status=200,headers={}){end(res,status,JSON.stringify(data),{'content-type':jsonType,'cache-control':res.getHeader('Cache-Control')||'no-store','x-content-type-options':'nosniff',...headers})}
function ok(res,data,meta={}){json(res,{data,meta})}
function created(res,data,location){json(res,{data,meta:{}},201,{location})}
function cookieHeader(req){return Object.fromEntries((req.headers.cookie||'').split(';').map(s=>{let i=s.indexOf('=');return i<0?[]:[s.slice(0,i).trim(),s.slice(i+1).trim()] }).filter(x=>x.length===2))}
function currentActor(req){
 const cookies=cookieHeader(req);
 try{const token=decodeURIComponent(cookies.corner_member_session||cookies.corner_session||'');return token?store.session(token):null}catch{return null}
}
function verifiedCommenter(req){
 const actor=currentActor(req);
 if(!actor)throw httpError(401,'Sign in to participate.','AUTH_REQUIRED');
 if(actor.role==='member'&&!identity.getProfile(actor.id)?.verified_at)throw httpError(403,'Verify your email to participate.','EMAIL_VERIFICATION_REQUIRED');
 return actor;
}
const adminCookie=(token,age=8*3600)=>`corner_session=${encodeURIComponent(token)}; Path=${config.basePath||'/'}; HttpOnly; SameSite=Strict; Max-Age=${age}${config.prod?'; Secure':''}`;
const anonCookie=(id)=>`corner_visitor=${id}; Path=${config.basePath||'/'}; HttpOnly; SameSite=Lax; Max-Age=31536000${config.prod?'; Secure':''}`;
function visitor(req,res){let cookies=cookieHeader(req),cookie=cookies.corner_visitor;let actor;
  if(cookie&&/^[a-zA-Z0-9_-]{24,100}\.[a-f0-9]{24}$/.test(cookie)){let [id,signature]=cookie.split('.');if(secureEqual(crypto.createHmac('sha256',signKey).update(id).digest('hex').slice(0,24),signature))actor=id;}
  if(!actor){actor=crypto.randomBytes(20).toString('base64url');let sig=crypto.createHmac('sha256',signKey).update(actor).digest('hex').slice(0,24);res.setHeader('set-cookie',anonCookie(actor+'.'+sig));}
  return actor;
}
function requireOwner(req,pathname,method){let token='';try{token=decodeURIComponent(cookieHeader(req).corner_session||'')}catch{}const user=store.session(token);if(!user)throw httpError(401,'Studio session required','AUTH_REQUIRED');if(!privilegedRole(user.role)||!staffPermission(user.role,pathname,method))throw httpError(403,'This account cannot access that studio action.','ROLE_FORBIDDEN');if(user.role!=='owner'&&!store.one('SELECT enabled_at FROM identity_mfa WHERE user_id=? AND enabled_at IS NOT NULL',user.id))throw httpError(403,'Set up authenticator verification first.','MFA_REQUIRED');return user;}
function sourceIp(req){if(config.trustProxy&&req.headers['x-forwarded-for'])return String(req.headers['x-forwarded-for']).split(',')[0].trim();return req.socket.remoteAddress||'unknown';}
function limit(req,kind,max,seconds){let actor=sha(sourceIp(req)).slice(0,22);if(!store.rateLimit(kind+':'+actor,max,seconds))throw httpError(429,'Please wait before trying again.','RATE_LIMIT');}
function checkOrigin(req){if(!['POST','PATCH','PUT','DELETE'].includes(req.method))return;
  const origin=req.headers.origin,expected=new URL(config.siteUrl).origin;
  const local=!config.prod&&/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host||'');
  if(!origin||!(origin===expected||(local&&origin===`http://${req.headers.host}`)))throw httpError(403,'Request origin was not accepted.','ORIGIN_REJECTED');
}
async function readBody(req,max=110000){
  let declared=Number(req.headers['content-length']||0);if(declared>max)throw httpError(413,'Upload too large');
  const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>max)throw httpError(413,'Request too large');chunks.push(chunk)}return Buffer.concat(chunks)
}
async function readJSON(req,max=110000){if(!(req.headers['content-type']||'').includes('application/json'))throw httpError(415,'Expected JSON');let data;try{data=JSON.parse((await readBody(req,max)).toString('utf8')||'{}')}catch{throw httpError(400,'Malformed JSON')}if(!data||typeof data!=='object'||Array.isArray(data))throw httpError(400,'Expected object');return data}
function page(res,html,status=200,privatePage=false,client=null){html=withBasePath(html,config.basePath);if(client)html=toClientShell(html,client);end(res,status,html,{'content-type':'text/html; charset=utf-8','cache-control':privatePage?'private, no-store, max-age=0':'public, max-age=0, must-revalidate','vary':'Cookie','x-content-type-options':'nosniff'})}
function isBot(req){return /bot|crawler|spider|preview|curl/i.test(req.headers['user-agent']||'')}
function safetyHeaders(res){
  res.setHeader('x-content-type-options','nosniff');res.setHeader('referrer-policy','strict-origin-when-cross-origin');res.setHeader('x-frame-options','DENY');
  res.setHeader('permissions-policy','camera=(), microphone=(self), geolocation=(), payment=()');
  res.setHeader('content-security-policy',"default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  if(config.prod)res.setHeader('strict-transport-security','max-age=31536000; includeSubDomains');
}
function demoFeed(category){let all=samples();if(category==='Latest')return all;return all.filter(p=>({wish:'Wishes',announcement:'Latest',tech_note:'Notes',journal:'Journal',build:'Builds',moment:'Moments'})[p.type]===category)}
function publicSnapshot(category='Latest',cursor){let feed=store.getFeed({category,cursor,limit:category==='Latest'?1:15});if(category==='Latest')feed={items:feed.items.slice(0,1),nextCursor:null};if(config.demo&&!feed.items.length&&!cursor){feed={items:demoFeed(category),nextCursor:null}}return feed}
function postMedia(post){return post?.demo?[]:store.listMedia(post.id)}
function staticFile(res,filepath){
  const rel=decodeURIComponent(filepath).replace(/^\//,'');if(!/^[A-Za-z0-9_./-]+$/.test(rel)||rel.includes('..'))throw httpError(404,'Not found');
  const filename=path.resolve(staticRoot,rel);if(!filename.startsWith(staticRoot+path.sep))throw httpError(404,'Not found');
  if(!fs.existsSync(filename)||!fs.statSync(filename).isFile())throw httpError(404,'Not found');
  const extension=path.extname(filename).toLowerCase();end(res,200,fs.readFileSync(filename),{'content-type':mimeTypes[extension]||'application/octet-stream','cache-control':['.css','.js'].includes(extension)?'public,max-age=0,must-revalidate':'public,max-age=3600','x-content-type-options':'nosniff'});
}
function fileMagic(buf,declared){
  if(declared==='image/jpeg'&&buf[0]===0xff&&buf[1]===0xd8&&buf[2]===0xff)return '.jpg';
  if(declared==='image/png'&&buf.slice(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return '.png';
  if(declared==='image/webp'&&buf.slice(0,4).toString()==='RIFF'&&buf.slice(8,12).toString()==='WEBP')return '.webp';
  if(declared==='image/gif'&&/GIF8[79]a/.test(buf.slice(0,6).toString()))return '.gif';
  if(declared==='video/mp4'&&buf.slice(4,8).toString()==='ftyp')return '.mp4';
  if(declared==='video/webm'&&buf.slice(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])))return '.webm';
  return null;
}
function imageDimensions(buf,mime){
  try{
    if(mime==='image/png'&&buf.length>=24)return {width:buf.readUInt32BE(16),height:buf.readUInt32BE(20)};
    if(mime==='image/gif'&&buf.length>=10)return {width:buf.readUInt16LE(6),height:buf.readUInt16LE(8)};
    if(mime==='image/webp'&&buf.length>=30&&buf.toString('ascii',12,16)==='VP8X')return {width:1+buf.readUIntLE(24,3),height:1+buf.readUIntLE(27,3)};
    if(mime==='image/jpeg'){
      for(let off=2;off<Math.min(buf.length-9,65536);){
        if(buf[off]!==0xff){off++;continue}
        const marker=buf[off+1];if(marker===0xd9||marker===0xda)break;
        if(marker===0x01||(marker>=0xd0&&marker<=0xd7)){off+=2;continue}
        const length=buf.readUInt16BE(off+2);if(length<2||off+2+length>buf.length)break;
        if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker))return {width:buf.readUInt16BE(off+7),height:buf.readUInt16BE(off+5)};
        off+=2+length;
      }
    }
  }catch{}
  return null;
}
async function mediaFile(req,res,key,variant=''){
  if(!/^[a-zA-Z0-9_-]{6,80}\.(png|jpg|webp|gif|mp4|webm)$/.test(key))throw httpError(404,'Not found');
  const media=store.one('SELECT * FROM media WHERE storage_key=?',key);if(!media)throw httpError(404,'Not found');
  const visible=store.one("SELECT id FROM posts WHERE (id=? OR parent_post_id=?) AND state='published' LIMIT 1",media.owner_id,media.owner_id);
  if(!visible){let token='';try{token=decodeURIComponent(cookieHeader(req).corner_session||'')}catch{}const viewer=store.session(token);if(!viewer||!privilegedRole(viewer.role)||!staffPermission(viewer.role,'/api/admin/media','GET'))throw httpError(404,'Not found')}
  const original=path.resolve(config.uploads,key);
  if(!original.startsWith(config.uploads+path.sep)||!fs.existsSync(original))throw httpError(404,'Not found');
  const mediaQuery=new URL(req.url,config.siteUrl).searchParams;
  if(mediaQuery.get('poster')==='1'){
    const poster=mediaJobs.poster(media);if(!poster)throw httpError(404,'Video poster is not ready.');
    const bytes=fs.readFileSync(poster.filename);
    return end(res,200,req.method==='HEAD'?'':bytes,{'content-type':poster.mime,'content-length':bytes.length,'cache-control':visible?'public,max-age=0,must-revalidate':'private,no-store','x-content-type-options':'nosniff'});
  }
  const raw=mediaQuery.get('original')==='1';
  const adjusted=!variant&&!raw?mediaJobs.displayed(media):null;
  const filename=adjusted?.filename||original;
  const stat=fs.statSync(filename);
  if(variant){
    if(!memories.enabled()||!visible||!memories.allowedMedia(media.id))throw httpError(404,'Photograph unavailable.','NOT_FOUND');
    limit(req,'v3-image-preview',120,60);
    const image=await imageDerivatives.preview({filename,key,variant});
    const headers={'content-type':image.mime,'cache-control':'public,max-age=0,must-revalidate','etag':image.etag,'x-content-type-options':'nosniff'};
    if(req.headers['if-none-match']===image.etag)return end(res,304,'',headers);
    return end(res,200,req.method==='HEAD'?'':image.bytes,{...headers,'content-length':image.bytes.length});
  }
  const headers={'content-type':adjusted?.mime||media.mime_type,'cache-control':visible?'public,max-age=0,must-revalidate':'private,no-store','x-content-type-options':'nosniff','accept-ranges':'bytes'};
  const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  if(req.headers.range&&!range)throw httpError(416,'Unsupported media range');
  if(range){const start=range[1]?Number(range[1]):Math.max(0,stat.size-Number(range[2]||0));const endByte=range[1]?(range[2]?Number(range[2]):stat.size-1):stat.size-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(endByte)||start<0||endByte>=stat.size||start>endByte)throw httpError(416,'Invalid media range');
    res.writeHead(206,{...headers,'content-range':`bytes ${start}-${endByte}/${stat.size}`,'content-length':endByte-start+1});
    if(req.method==='HEAD')return res.end();fs.createReadStream(filename,{start,end:endByte}).pipe(res);return;
  }
  res.writeHead(200,{...headers,'content-length':stat.size});
  if(req.method==='HEAD')return res.end();fs.createReadStream(filename).pipe(res);
}
function sitemap(){let posts=store.all("SELECT slug,published_at FROM posts WHERE state='published' ORDER BY published_at DESC LIMIT 10000");let urls=['/','/about','/stories','/privacy','/terms',...storyBooks.books().map(b=>'/stories/book/'+encodeURIComponent(b.slug)),...(memories.enabled()?['/timeline','/moments','/collections']:[]),...CATEGORIES.filter(c=>c!=='Latest').map(c=>'/category/'+c.toLowerCase()),...journalSeries.publicSlugs().map(slug=>'/series/'+encodeURIComponent(slug)),...posts.map(p=>'/post/'+encodeURIComponent(p.slug))];return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>`<url><loc>${config.siteUrl+u}</loc></url>`).join('')+'</urlset>';}
function adminRouteState(owner){return adminPage({owner:owner&&privilegedRole(owner.role)?owner:null,status:store.currentStatus(),commandChat:commandChatEnabled})}
const handleIdentity=identityRoutes({identity,store,config,readJSON,readBody,ok,json,limit,sourceIp,cookieHeader});
const handleV3=v3Routes({v3,store,identity,readJSON,ok,limit});
const handleMemories=memoriesRoutes({memories,readJSON,ok,limit,requireOwner});
const handleWishes=wishesRoutes({wishes,delivery:wishDelivery,readJSON,ok,requireOwner,limit});
const handleInsights=insightRoutes({insights,requireOwner,ok,limit});
const handleLanguages=languageRoutes({languages,requireOwner,readJSON,ok,limit});
const handleReading=readingRoutes({reading,store,readJSON,ok,limit,requireOwner,cookieHeader});
const handleCommunications=communicationRoutes({center:communications,requireOwner,readJSON,ok,limit});
// Client rendering is opt-in (CORNER_CLIENT_RENDER=1). ?ssr=1 always returns the
// server-built page, for visitors without JavaScript and as the browser fallback.
const clientRender=(url)=>process.env.CORNER_CLIENT_RENDER==='1'&&url.searchParams.get('ssr')!=='1';
function view(res,url,pathname,name,data,{actor=null,privatePage=false}={}){
  const html=renderPageHtml(name,data,{actor});
  if(!clientRender(url))return page(res,html,200,privatePage);
  const fallback=new URL(url.href);fallback.searchParams.set('ssr','1');
  return page(res,html,200,privatePage,{page:name,data,actor:actor?{role:actor.role}:null,
    api:config.basePath+pageApiPath(pathname)+url.search,runtime:publicRuntime(),basePath:config.basePath,
    fallbackUrl:config.basePath+pathname+fallback.search});
}
// Browser modules for the client renderer. Only these template files are served.
const CLIENT_MODULES=new Set(['runtime','domain-shared','page-views','ui','studio-ui','journal-series-ui','v3-ui','v3-memories-ui','v3-insights-ui','v3-languages-ui','v3-wishes-ui']);
function clientModule(req,res,pathname){
  if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');
  if(pathname==='/client/boot.mjs')return staticFile(res,pathname);
  const name=pathname.slice('/client/src/'.length).replace(/\.mjs$/,'');
  if(!pathname.endsWith('.mjs')||!CLIENT_MODULES.has(name))throw httpError(404,'Not found');
  const body=req.method==='HEAD'?'':fs.readFileSync(path.join(ROOT,'src',name+'.mjs'));
  return end(res,200,body,{'content-type':'text/javascript; charset=utf-8','cache-control':'public,max-age=0,must-revalidate','x-content-type-options':'nosniff'});
}
function pageApi(req,res,pathName,url,method){
  if(method!=='GET'&&method!=='HEAD')throw httpError(405,'Method not allowed','METHOD_NOT_ALLOWED');
  const target=resolvePageRoute(pathName);
  if(!target||target.invalid)throw httpError(404,'Page data not found','NOT_FOUND');
  const q=url.searchParams;
  if(target.admin){
    const user=requireOwner(req,pageAdminChecks[target.name],'GET');
    const data=target.admin==='insightsReport'?pageData.insightsReport(user,q.get('days')||7):pageData[target.admin](user);
    return json(res,{data,meta:{page:'admin/'+target.name}},200,{'cache-control':'private, no-store, max-age=0',vary:'Cookie'});
  }
  let data;
  switch(target.fn){
    case 'post':data=pageData.post(target.slug,q.get('lang')||'en');break;
    case 'search':data=pageData.search({q:q.get('q'),category:q.get('category'),year:q.get('year'),tag:q.get('tag'),offset:q.get('offset'),cursor:q.get('cursor')});break;
    case 'archive':data=pageData.archive(q.get('year')||'',q.get('cursor')||'');break;
    case 'timeline':data=pageData.timeline({year:q.get('year'),kind:q.get('kind'),cursor:q.get('cursor')});break;
    default:data=target.slug===undefined?pageData[target.fn]():pageData[target.fn](target.slug);
  }
  return json(res,{data,meta:{page:target.fn}},200,{'cache-control':'public, max-age=0, must-revalidate',vary:'Cookie'});
}
async function api(req,res,pathName,url){
  const method=req.method||'GET';
  if(pathName==='/api/pages'||pathName.startsWith('/api/pages/'))return pageApi(req,res,pathName,url,method);
  if(pathName==='/api/webhooks/resend'){
   if(method!=='POST')throw httpError(405,'Method not allowed.','METHOD_NOT_ALLOWED');
   // A signed callback can be tested while live subscriber delivery remains paused.
   if(!process.env.CORNER_V3_RESEND_WEBHOOK_SECRET)throw httpError(404,'Webhook unavailable.','FEATURE_DISABLED');
   limit(req,'v3-resend-webhook',180,60);
   const raw=await readBody(req,65536);
   const wishResult=wishDelivery.reconcileWebhook(raw,req.headers);
   // Preserve the established webhook response when the optional communications queue is off.
   if(!communications.active)return ok(res,wishResult);
   // Both consumers receive only a signed, verified provider event.
   const verifiedEvent=verifyResendWebhook(raw,req.headers,String(process.env.CORNER_V3_RESEND_WEBHOOK_SECRET||''));
   return ok(res,{...wishResult,communications:communications.reconcileVerifiedProviderEvent(verifiedEvent)});
  }
  if(pathName.startsWith('/api/stories/')){
    if(method!=='GET'){res.setHeader('Allow','GET');throw httpError(405,'Method not allowed.');}
    limit(req,'stories-read',120,60);
    res.setHeader('Cache-Control','private,no-store');
    const result=storyBooks.api(pathName);
    if(!result||result.status!==200)throw httpError(404,'Chapter not found.','NOT_FOUND');
    return ok(res,result.data);
  }
  if(await handleReading(req,res,pathName,url))return;
  if(await handleV3(req,res,pathName,url))return;
  if(await handleMemories(req,res,pathName,url))return;
  if(await handleWishes(req,res,pathName,url))return;
  if(await handleInsights(req,res,pathName,url))return;
  if(await handleLanguages(req,res,pathName,url))return;
  if(await handleCommunications(req,res,pathName,url))return;
  if(isIdentityPath(pathName))return handleIdentity(req,res,pathName);  if(pathName==='/api/v5/notifications'&&method==='GET')return ok(res,social.notifications(verifiedCommenter(req)));
  if(pathName==='/api/v5/notifications/read'&&method==='POST'){limit(req,'v5-notice',15,3600);return ok(res,social.notifications(verifiedCommenter(req),{markRead:true}));}
  const thread=pathName.match(/^\/api\/v5\/posts\/(post_[0-9a-f-]{36})\/threads$/i);
  if(thread){
   if(method==='GET')return ok(res,social.approved(thread[1],{actorId:currentActor(req)?.id||null}));
   if(method==='POST'){limit(req,'v5-comment',15,3600);return ok(res,social.create(thread[1],verifiedCommenter(req),await readJSON(req,6000)));}
   throw httpError(405,'Thread method not supported.','METHOD_NOT_ALLOWED');
  }
  const commentV5=pathName.match(/^\/api\/v5\/comments\/(comment_[0-9a-f-]{36})(?:\/(like|report))?$/i);
  if(commentV5){
   const actor=verifiedCommenter(req),[,id,action]=commentV5;
   if(action==='like'&&method==='POST'){limit(req,'v5-like',75,60);return ok(res,social.toggleLike(id,actor));}
   if(action==='report'&&method==='POST'){limit(req,'v5-report',8,3600);return ok(res,social.report(id,actor,await readJSON(req,1200)));}
   if(!action&&method==='PATCH'){limit(req,'v5-edit',12,3600);return ok(res,social.update(id,actor,await readJSON(req,2500)));}
   if(!action&&method==='DELETE'){limit(req,'v5-delete',10,3600);return ok(res,social.remove(id,actor));}
   throw httpError(405,'Comment operation not supported.','METHOD_NOT_ALLOWED');
  }

  if(pathName==='/api/health'&&method==='GET')return ok(res,{ok:true,service:'corner-api',database:'connected',time:date()});
  if(pathName==='/api/live'&&method==='GET')return ok(res,{ok:true,service:'corner-api',uptimeSeconds:Math.round(process.uptime())});
  if(pathName==='/api/ready'&&method==='GET'){
    let database=false,storage=false;
    try{database=store.one('SELECT 1 AS ok')?.ok===1;fs.accessSync(path.dirname(config.dbPath),fs.constants.W_OK);storage=true}catch{}
    return json(res,{data:{ready:database&&storage,database,storage,backupFresh:backupFresh(store)},meta:{}},database&&storage?200:503);
  }
  if(pathName==='/api/openapi.json'&&method==='GET')return json(res,openApiDocument(config.siteUrl),200,{'cache-control':'public,max-age=300'});
  if(pathName==='/api/posts'&&method==='GET'){const data=store.getFeed({category:url.searchParams.get('category')||'Latest',cursor:url.searchParams.get('cursor')||'',tag:url.searchParams.get('tag')||'',limit:url.searchParams.get('limit')||15});return ok(res,data.items.map(p=>({...journalSeries.decorate(p),media:store.listMedia(p.id)})),{nextCursor:data.nextCursor})}
  if(/^\/api\/posts\/[a-z0-9-]+$/.test(pathName)&&method==='GET'){
    let slug=pathName.split('/').at(-1);let post=store.getPost(slug);if(!post)throw httpError(404,'Post not found');const localized=languages.localize(post,url.searchParams.get('lang')||'en');return ok(res,{post:journalSeries.decorate(localized.post),series:journalSeries.forPost(post.id),availableLanguages:localized.available,media:store.listMedia(post.id),reactions:store.getReactions(post.id),comments:post.allow_comments?store.getComments(post.id):[]});}
  if(pathName==='/api/search'&&method==='GET'){limit(req,'search',45,60);return ok(res,store.search(url.searchParams.get('q')||''))}
  if(pathName==='/api/status'&&method==='GET')return ok(res,{status:store.currentStatus(),upcoming:store.upcoming(true)});
  if(pathName==='/api/analytics/event'&&method==='POST'){
    limit(req,'analytics',100,60);const body=await readJSON(req,2000),cookies=cookieHeader(req);
    if(req.headers.dnt==='1'||req.headers['sec-gpc']==='1'||cookies.corner_reading_consent==='deny')return ok(res,{accepted:false});
    if(!['page_view','post_open','share'].includes(body.type)||!['mobile','tablet','desktop','unknown'].includes(body.device||'unknown'))throw httpError(400,'Invalid basic analytics event.');
    const p=String(body.path||'/');if(!/^\/[a-zA-Z0-9/_-]{0,255}$/.test(p)||/\/(admin|api|track|settings|login|register|profile)(\/|$)/.test(p))throw httpError(400,'Private paths cannot be measured.');
    if(body.postId&&!store.one("SELECT id FROM posts WHERE id=? AND state='published'",String(body.postId)))return ok(res,{accepted:false});
    let token='';try{token=decodeURIComponent(cookies.corner_session||'')}catch{}if(privilegedRole(store.session(token)?.role))return ok(res,{accepted:false});
    const actor=visitor(req,res);store.analytics(body.type,body.postId||null,p,sha(actor).slice(0,24),body.device||'unknown');return ok(res,{accepted:true});
  }
  if(pathName==='/api/realtime/stream'&&method==='GET'){
    limit(req,'sse',30,60);
    res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-cache,no-transform',connection:'keep-alive','x-accel-buffering':'no'});
    const send=(ev)=>{if(res.destroyed||res.writableEnded)return;res.write(`id: ${ev.seq}\nevent: ${ev.type}\ndata: ${JSON.stringify(ev)}\n\n`)};
    res.write(': connected\n\n');let last=Number(req.headers['last-event-id']||url.searchParams.get('since')||0)||0;
    for(let event of store.replay(last)){send(event);last=event.seq;}
    const receive=(ev)=>{if(ev.seq>last){send(ev);last=ev.seq}};
    store.events.on('public-event',receive);
    // The DB poll also receives events written by a separate worker process.
    const poll=setInterval(()=>{for(let event of store.replay(last)){send(event);last=event.seq}},5000);
    const heartbeat=setInterval(()=>{if(!res.writableEnded)res.write(': heartbeat\n\n')},20000);
    const close=()=>{store.events.off('public-event',receive);clearInterval(poll);clearInterval(heartbeat);if(!res.writableEnded)res.end()};
    req.on('close',close);return;
  }
  const reactMatch=pathName.match(/^\/api\/posts\/([A-Za-z0-9_-]+)\/reactions$/);
  if(reactMatch&&method==='GET'){
    const actor=visitor(req,res);
    const post=store.getPostById(reactMatch[1]);if(!post)throw httpError(404,'Story not found.','NOT_FOUND');
    const row=store.one('SELECT reaction_type FROM reactions WHERE post_id=? AND actor_key=?',reactMatch[1],actor);
    return ok(res,{counts:store.getReactions(reactMatch[1]),yours:row?.reaction_type||null});
  }
  if(reactMatch&&method==='POST'){limit(req,'reaction',45,60);const data=await readJSON(req,9000),actor=visitor(req,res);return ok(res,store.changeReaction(reactMatch[1],data.reaction,actor));}
  if(reactMatch&&method==='PUT'){limit(req,'reaction',45,60);const data=await readJSON(req,9000),actor=visitor(req,res);return ok(res,store.setReaction(reactMatch[1],data.reaction,actor));}
  if(reactMatch&&method==='DELETE'){limit(req,'reaction',45,60);const actor=visitor(req,res);return ok(res,store.setReaction(reactMatch[1],null,actor));}
  const commentMatch=pathName.match(/^\/api\/posts\/([A-Za-z0-9_-]+)\/comments$/);
  if(commentMatch&&method==='GET')return ok(res,store.getComments(commentMatch[1]));
  if(commentMatch&&method==='POST'){
    limit(req,'comment',4,3600);
    const cookies=cookieHeader(req);
    const decode=name=>{try{return decodeURIComponent(cookies[name]||'')}catch{return ''}};
    const actor=store.session(decode('corner_member_session'))||store.session(decode('corner_session'));
    if(!actor)throw httpError(401,'Sign in to leave a comment.','AUTH_REQUIRED');
    if(actor.role==='member'&&!identity.getProfile(actor.id)?.verified_at)throw httpError(403,'Verify your email before commenting.','EMAIL_VERIFICATION_REQUIRED');
    const data=await readJSON(req,10000);
    return ok(res,store.comment(commentMatch[1],actor.display_name,data.body));
  }
  if(pathName==='/api/admin/login'&&method==='POST'){
    limit(req,'staff-login',7,900);const result=identity.loginAdmin(await readJSON(req,5000),sourceIp(req),req.headers['user-agent']||'');
    if(result.token){const age=result.user.role==='owner'?30*24*3600:8*3600;res.setHeader('set-cookie',adminCookie(result.token,age));return ok(res,{authenticated:true,expires:result.expires,user:result.user});}
    return ok(res,result);
  }
  if(pathName==='/api/admin/logout'&&method==='POST'){let token=decodeURIComponent(cookieHeader(req).corner_session||'');if(token)store.revokeSession(token);res.setHeader('set-cookie',adminCookie('',0));return ok(res,{authenticated:false})}
  if(!pathName.startsWith('/api/admin/'))throw httpError(404,'API route not found','NOT_FOUND');
  const owner=requireOwner(req,pathName,method);if(method!=='GET')limit(req,'admin',130,60);
  if(pathName==='/api/admin/posts/stories'||pathName.startsWith('/api/admin/posts/stories/'))return storyStudio.handleApi({req,res,pathName,url,owner,method,readJSON,ok});
  if(pathName==='/api/admin/overview'&&method==='GET')return ok(res,store.metrics());
  if(pathName.startsWith('/api/admin/command')){
    if(owner.role!=='owner')throw httpError(403,'Only the owner can access the command center.','OWNER_ONLY');
    if(await handleCommandChat(req,res,pathName,url,owner))return;
    if(pathName==='/api/admin/command/summary'&&method==='GET')return ok(res,{...ownerCommand.summary(),agent:{ready:commandAgent.ready()}});
    if(pathName==='/api/admin/command/ask'&&method==='POST'){
      limit(req,'command-ai',12,60);
      const body=await readJSON(req,8000),summary=ownerCommand.summary(),items=ownerCommand.list({});
      return ok(res,await commandAgent.ask({question:body.question,summary,items}));
    }
    if(pathName==='/api/admin/command/items'&&method==='GET')return ok(res,ownerCommand.list({
      workspace:url.searchParams.get('workspace')||'',state:url.searchParams.get('state')||'',kind:url.searchParams.get('kind')||''
    }));
    if(pathName==='/api/admin/command/items'&&method==='POST')return ok(res,ownerCommand.create(await readJSON(req,10000),owner.id));
    const commandItem=pathName.match(/^\/api\/admin\/command\/items\/([A-Za-z0-9_-]+)$/);
    if(commandItem&&method==='GET'){const item=ownerCommand.get(commandItem[1]);if(!item)throw httpError(404,'Command item not found.');return ok(res,item)}
    if(commandItem&&method==='PATCH')return ok(res,ownerCommand.update(commandItem[1],await readJSON(req,10000),owner.id));
  }
  if(pathName==='/api/admin/posts'&&method==='GET')return ok(res,store.allAdminPosts(url.searchParams.get('state')||'all'));
  if(pathName==='/api/admin/series'&&method==='GET')return ok(res,journalSeries.adminSeries());
  if(pathName==='/api/admin/posts'&&method==='POST'){
    const data=await readJSON(req),post=store.createPost(data,owner.id);
    if(req.cornerApiV1)return created(res,post,(config.basePath||'')+'/api/v1/admin/posts/'+post.id);
    return ok(res,post);
  }
  if(pathName==='/api/admin/posts/preview'&&method==='POST')return ok(res,composerPreview(store,journalSeries,await readJSON(req)));
  const adminPost=pathName.match(/^\/api\/admin\/posts\/([A-Za-z0-9_-]+)(?:\/(publish|archive|restore|schedule|unschedule|duplicate|media-order|series))?$/);
  if(adminPost){const [,id,action]=adminPost;
    if(method==='GET'&&!action){let p=store.adminPost(id);if(!p)throw httpError(404,'Post not found');p.series=journalSeries.assignment(id);return ok(res,{post:p,media:store.listMedia(id),mediaJobs:mediaJobs.list(id)})}
    if(method==='PUT'&&action==='series'){const body=await readJSON(req,3000);return ok(res,journalSeries.organize(id,body,owner.id))}
    if(method==='PATCH'&&!action)return ok(res,store.savePost(id,await readJSON(req),owner.id));
    if(method==='DELETE'&&!action)return ok(res,{...store.archive(id,owner.id),softDeleted:true,restorable:true});
    if(method==='POST'&&action==='publish')return ok(res,store.publish(id,owner.id));
    if(method==='POST'&&action==='archive')return ok(res,store.archive(id,owner.id));
    if(method==='POST'&&action==='restore')return ok(res,store.restore(id,owner.id));
    if(method==='POST'&&action==='unschedule')return ok(res,store.unschedule(id,await readJSON(req),owner.id));
    if(method==='POST'&&action==='schedule'){let b=await readJSON(req);
      try{
        if(b.localTime)b.scheduledAt=zoneLocalToUtc(b.localTime,b.timezone||config.timezone);
        for(const [input,output] of [['featureStartLocal','featureStartAt'],['featureEndLocal','featureEndAt'],['pinStartLocal','pinStartAt'],['pinEndLocal','pinEndAt']]){
          if(b[input])b[output]=zoneLocalToUtc(b[input],b.timezone||config.timezone);
        }
      }catch{throw httpError(400,'Invalid local date or timezone')}
      return ok(res,store.schedule(id,b,owner.id));}
    if(method==='POST'&&action==='duplicate'){let p=store.adminPost(id);if(!p)throw httpError(404,'Post not found');let copy=store.createPost({...p,title:p.title+' (copy)',allowComments:p.allow_comments,allowReactions:p.allow_reactions},owner.id);return ok(res,copy)}
    if(method==='POST'&&action==='media-order'){const body=await readJSON(req,16000);return ok(res,store.reorderMedia(id,body.ids,owner.id));}
  }
  if(pathName==='/api/admin/status'&&method==='PUT'){const data=await readJSON(req);return ok(res,memories.enabled()?memories.recordNow(owner,data):store.updateStatus(data,owner.id));}
  if(pathName==='/api/admin/comments'&&method==='GET')return ok(res,store.pendingComments(url.searchParams.get('state')||'pending'));
  const commentResource=pathName.match(/^\/api\/admin\/comments\/([A-Za-z0-9_-]+)$/);
  if(commentResource){
    if(method==='GET'){
      const comment=store.one('SELECT comments.*,posts.title AS post_title FROM comments JOIN posts ON posts.id=comments.post_id WHERE comments.id=?',commentResource[1]);
      if(!comment)throw httpError(404,'Comment not found');return ok(res,comment);
    }
    if(method==='PATCH'){const data=await readJSON(req,4000);const result=store.moderate(commentResource[1],data.state,owner.id);if(data.state==='approved')social.afterModeration(commentResource[1]);return ok(res,result)}
    if(method==='DELETE')return ok(res,store.moderate(commentResource[1],'deleted',owner.id));
  }
  const mod=pathName.match(/^\/api\/admin\/comments\/([A-Za-z0-9_-]+)\/(approve|hide|delete)$/);
  if(mod&&method==='POST'){const result=store.moderate(mod[1],{approve:'approved',hide:'hidden',delete:'deleted'}[mod[2]],owner.id);if(mod[2]==='approve')social.afterModeration(mod[1]);return ok(res,result)}
  if(pathName==='/api/admin/analytics/summary'&&method==='GET'){
    const metrics=store.metrics();
    const top=store.all("SELECT post_id,count(*) AS visits FROM analytics_events WHERE type='post_open' AND post_id IS NOT NULL GROUP BY post_id ORDER BY visits DESC LIMIT 5");
    const firstParty=store.one('SELECT COUNT(*) AS total,MAX(occurred_at) AS last_event_at FROM analytics_events');
    const readingTable=store.one("SELECT name FROM sqlite_master WHERE type='table' AND name='reading_views'");
    const readingState=readingTable?store.one('SELECT COUNT(*) AS total,MAX(started_at) AS last_event_at FROM reading_views'):null;
    return ok(res,{...metrics,top,diagnostics:{
      basicEventsRecorded:Number(firstParty?.total||0),
      basicLastEventAt:firstParty?.last_event_at||null,
      consentedReadingsRecorded:Number(readingState?.total||0),
      consentedReadingLastEventAt:readingState?.last_event_at||null,
      readingCollectionEnabled:process.env.CORNER_READING_ANALYTICS!=='0',
      excludesStaff:true,
      respectsBrowserPrivacy:true,
      privacyMinimum:5
    }});
  }
  if(pathName==='/api/admin/settings'&&method==='GET')return ok(res,{title:store.setting('title',config.siteTitle),descriptor:store.setting('descriptor','Thoughts, updates & celebrations'),timezone:store.setting('timezone',config.timezone),commentsDefault:store.setting('commentsDefault',false),reactionsDefault:store.setting('reactionsDefault',true)});
  if(pathName==='/api/admin/settings'&&method==='PUT'){let b=await readJSON(req);
    if(b.timezone!==undefined&&!isValidTimeZone(String(b.timezone)))throw httpError(400,'Invalid timezone');
    for(let k of ['title','descriptor','timezone','commentsDefault','reactionsDefault'])if(Object.hasOwn(b,k))store.saveSetting(k,['title','descriptor'].includes(k)?pureText(b[k],130):b[k]);
    store.audit(owner.id,'settings.updated','settings',null);return ok(res,{saved:true})}
  if(pathName==='/api/admin/media'&&method==='GET')return ok(res,store.all('SELECT * FROM media ORDER BY created_at DESC LIMIT 80').map(item=>item.mime_type.startsWith('video/')?{...item,has_poster:!!mediaJobs.poster(item)}:item));
  const mediaJobPath=pathName.match(/^\/api\/admin\/media\/jobs\/(vjob_[0-9a-f-]{36})(?:\/(retry))?$/i);
  if(mediaJobPath){
    const [,jobId,operation]=mediaJobPath;
    if(method==='GET'&&!operation)return ok(res,mediaJobs.status(jobId,url.searchParams.get('postId')));
    if(method==='POST'&&operation==='retry'){const body=await readJSON(req,2000);return ok(res,mediaJobs.retry(jobId,String(body.postId||''),owner.id));}
    if(method==='DELETE'&&!operation)return ok(res,mediaJobs.discardJob(jobId,url.searchParams.get('postId'),owner.id));
    throw httpError(405,'Video processing action not supported.');
  }
  const videoEdit=pathName.match(/^\/api\/admin\/media\/(media_[0-9a-f-]{36})\/video-edit$/i);
  if(videoEdit){
    if(method==='GET')return ok(res,mediaJobs.videoRecipe(videoEdit[1]));
    if(method==='POST'){limit(req,'v5-video-edit',20,3600);return ok(res,mediaJobs.editVideo(videoEdit[1],await readJSON(req,3000),owner.id));}
    throw httpError(405,'Video edit action not supported.');
  }
  const photoEdit=pathName.match(/^\/api\/admin\/media\/(media_[0-9a-f-]{36})\/edits$/i);
  if(photoEdit){
   if(method==='POST'){limit(req,'v5-photo-edit',20,3600);return ok(res,await mediaJobs.editImage(photoEdit[1],await readJSON(req,3000),owner.id));}
   if(method==='DELETE')return ok(res,mediaJobs.resetImage(photoEdit[1],owner.id));
   throw httpError(405,'Photo edit method not supported.');
  }
  if(pathName==='/api/admin/media/upload'&&method==='POST'){
    let mime=String(req.headers['content-type']||'').toLowerCase().split(';')[0];let image=mime.startsWith('image/');let buf=await readBody(req,image?12*1024*1024:75*1024*1024);
    let converted=null,kind=inspectAppleMedia(buf,mime);
    if(kind?.kind==='image'&&['image/heic','image/heif'].includes(mime)){converted=await normalizeHeicImage(buf);buf=converted.bytes;mime=converted.mime;image=true;}
    if(kind?.kind==='video'){
      const postId=url.searchParams.get('postId');if(!postId||!store.adminPost(postId))throw httpError(400,'Save a draft before attaching video.');
      const queued=mediaJobs.start({postId,buffer:buf,mime,alt:pureText(url.searchParams.get('alt'),240),caption:pureText(url.searchParams.get('caption'),300),start:url.searchParams.get('start')||0,end:url.searchParams.get('end')||0});
      return ok(res,queued);
    }
    const ext=converted?.ext||fileMagic(buf,mime);if(!ext)throw httpError(415,'Unsupported media type or invalid file contents');
    if(image&&!converted)buf=sanitizeImage(buf,mime);
    const postId=url.searchParams.get('postId'),mediaPost=postId?store.adminPost(postId):null;
    if(!mediaPost)throw httpError(400,'Select an existing post before uploading media');
    // Studio no longer asks the author to write media metadata. Preserve
    // accessible image alternatives by deriving a neutral fallback from the
    // story title when an API client does not supply one.
    const requestedAlt=pureText(url.searchParams.get('alt'),240);
    const altText=requestedAlt||(image?pureText((mediaPost.title||'Story')+' — photograph',240):'');
    const caption=pureText(url.searchParams.get('caption'),300);
    const dimensions=converted?{width:converted.width,height:converted.height}:image?imageDimensions(buf,mime):null;
    if(image&&(!dimensions||!dimensions.width||!dimensions.height||dimensions.width*dimensions.height>50_000_000))throw httpError(422,'Unsupported or oversized image dimensions');
    const file=crypto.randomBytes(18).toString('base64url')+ext;fs.mkdirSync(config.uploads,{recursive:true});fs.writeFileSync(path.join(config.uploads,file),buf,{flag:'wx'});
    let item;try{item=store.addMedia({id:'media_'+crypto.randomUUID(),ownerId:postId,storageKey:file,mimeType:mime,size:buf.length,alt:altText,caption,width:dimensions?.width,height:dimensions?.height});}
    catch(err){fs.rmSync(path.join(config.uploads,file),{force:true});throw err}
    store.audit(owner.id,'media.uploaded','media',item.id,{size:item.size_bytes});return ok(res,{...item,url:(config.basePath||'')+'/media/'+file});
  }
  const mediaEdit=pathName.match(/^\/api\/admin\/media\/([A-Za-z0-9_-]+)$/);
  if(mediaEdit&&method==='GET'){
    const record=store.one('SELECT * FROM media WHERE id=?',mediaEdit[1]);
    if(!record)throw httpError(404,'Media not found');return ok(res,record);
  }
  if(mediaEdit&&method==='PATCH')return ok(res,store.updateMedia(mediaEdit[1],await readJSON(req),owner.id));
  if(mediaEdit&&method==='DELETE'){
    mediaJobs.discard(mediaEdit[1]);const removed=store.deleteMedia(mediaEdit[1],owner.id);
    fs.rmSync(path.join(config.uploads,removed.storage_key),{force:true});return ok(res,{deleted:true,id:removed.id});
  }
  if(pathName==='/api/admin/ops'&&method==='GET')return ok(res,{api:true,database:true,scheduler:{next:store.upcoming()[0]||null,overdue:store.one("SELECT count(*) AS n FROM posts WHERE state='scheduled' AND scheduled_at<=?",date()).n,lastSuccess:store.setting('scheduler.lastSuccess',null),lastError:store.setting('scheduler.lastError',null)},backup:{enabled:process.env.CORNER_BACKUP_ENABLED==='1',lastSuccess:store.setting('backup.lastSuccess',null),lastAttempt:store.setting('backup.lastAttempt',null),lastError:store.setting('backup.lastError',null)},events:store.one('SELECT count(*) AS n FROM realtime_events').n,media:store.one('SELECT count(*) AS n FROM media').n});
  throw httpError(404,'Endpoint not found','NOT_FOUND');
}
async function route(req,res){
  const started=Date.now();safetyHeaders(res);res.setHeader('x-request-id',crypto.randomUUID());let pathname='';
  try{
    if(!req.headers.host)throw httpError(400,'Host header required');
    const url=new URL(req.url||'/',`http://${req.headers.host}`);
    // Unified Railway runtime: same listener, separate route/auth/data boundaries.
    // Disabled by default. Corner paths are never dispatched to portfolio handlers.
    if (await dispatchPortfolioRequest(req,res,url)) return;

    if(config.basePath){if(url.pathname===config.basePath)url.pathname='/';else if(url.pathname.startsWith(config.basePath+'/'))url.pathname=url.pathname.slice(config.basePath.length);else throw httpError(404,'Route not found');}
    pathname=url.pathname;
    if(pathname==='/mcp'){
      res.setHeader('access-control-allow-origin','*');
      res.setHeader('access-control-allow-methods','GET,POST,DELETE,OPTIONS');
      res.setHeader('access-control-allow-headers','content-type,accept,mcp-protocol-version,mcp-session-id,last-event-id');
      if(req.method==='OPTIONS')return end(res,204,'');
      if(!['GET','POST','DELETE'].includes(req.method))throw httpError(405,'MCP method not supported.');
      return cornerMcp.handle(req,res);
    }
    if(pathname==='/api/v1'||pathname==='/api/v1/'){
      if(req.method!=='GET')throw httpError(405,'Method not allowed');
      return ok(res,{version:'1',status:'stable',openapi:(config.basePath||'')+'/api/v1/openapi.json',legacySupported:true,storageMode:'single-writer'});
    }
    if(pathname.startsWith('/api/v1/')){req.cornerApiV1=true;pathname='/api/'+pathname.slice('/api/v1/'.length)}
    // Public webhook requests do not carry browser Origin; accept them only after
    // raw-body HMAC verification using the Resend signing secret.
    if(pathname!=='/api/webhooks/resend')checkOrigin(req);
    if(pathname.startsWith('/api/'))return await api(req,res,pathname,url);
    if(pathname==='/client/boot.mjs'||pathname.startsWith('/client/src/'))return clientModule(req,res,pathname);
    if(pathname==='/robots.txt')return end(res,200,`User-agent: *\nDisallow: ${config.basePath}/admin\nDisallow: ${config.basePath}/api/admin/\nSitemap: ${config.siteUrl}/sitemap.xml\n`,{'content-type':'text/plain; charset=utf-8'});
    if(pathname==='/sitemap.xml')return end(res,200,sitemap(),{'content-type':'application/xml; charset=utf-8'});
    if(pathname==='/rss.xml'||pathname==='/atom.xml'){
      if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed.','METHOD_NOT_ALLOWED');
      const format=pathname==='/rss.xml'?'rss':'atom';
      const feed=renderSyndication(store,{format,baseUrl:config.siteUrl,title:config.siteTitle});
      const headers={'content-type':format==='rss'?'application/rss+xml; charset=utf-8':'application/atom+xml; charset=utf-8',
        'cache-control':'public,max-age=0,must-revalidate','etag':feed.etag,'x-content-type-options':'nosniff'};
      if(req.headers['if-none-match']===feed.etag)return end(res,304,'',headers);
      return end(res,200,req.method==='HEAD'?'':feed.xml,{...headers,'content-length':Buffer.byteLength(feed.xml)});
    }
    if(pathname.startsWith('/media/')){if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');return await mediaFile(req,res,pathname.split('/').at(-1),url.searchParams.get('variant')||'');}
    if(pathname==='/vendor/gsap-3.15.0.min.js')return end(res,200,fs.readFileSync(new URL(import.meta.resolve('gsap/dist/gsap.min.js'))),{'content-type':'text/javascript; charset=utf-8','cache-control':'public,max-age=31536000,immutable','x-content-type-options':'nosniff'});
    if(['/stories-unified.css','/corner-living-motion.css','/corner-living-motion.js','/stories-studio.css','/stories-studio.js','/stories.css','/stories-library.js','/stories-reader.css','/stories-reader.js','/stories-motion.mjs','/stories-paper.mp3','/style.css','/comfort.css','/refresh.css','/landing.css','/experience.js','/companion.js','/companion.css','/image-crop.js','/analysis-explore.js','/analysis-explore.css','/analysis-widgets.js','/analysis-widgets.css','/reading-analytics.js','/analysis-studio.js','/analysis.css','/communications.js','/communication-center.css','/command-center.css','/command-chat.css','/command-chat.js','/studio-theme.css','/studio-theme.js','/composer-workspace.css','/composer-workspace.js','/email-vm-mark.png','/studio.css','/media-library.css','/v5-like-particles.svg','/v5.js','/v5.css','/v6-public.css','/v6-motion.css','/v6-motion.js','/v6-reader.js','/v6-conversation.js','/v6-gravity.js','/v6-toast.js','/v6-publish-motion.js','/v6-publish-motion.css','/v6-mobile-ui.css','/v6-focus-icon.svg','/v6-ios-fix.css','/v6-ios-fix.js','/v6-pulse.css','/v6-pulse.js','/v6-action-motion.js','/v6-action-motion.css','/v6-motion-policy.js','/v6-motion-policy.css','/v6-reader-motion.js','/v6-reader-motion.css','/v6-photo-compare.js','/v6-photo-compare.css','/journal-series.css','/v51-mobile.css','/v51-mobile.js','/v5-heart.svg','/v5-hearts.gif','/v5-stars.gif','/v5-confetti.gif','/studio-motion.js','/magic.css','/motion.css','/motion.js','/v3.css','/v3.js','/v3-memories.css','/v3-memories.js','/v3-wishes.css','/v3-wishes.js','/v3-phase4.css','/v3-phase4.js','/v3-language-workbench.css','/v3-language-workbench.js','/account.css','/account-quiet.css','/legal.css','/app.js','/post-media.css','/post-gallery.js','/admin.js','/account.js','/nav.js','/mark.svg','/og.svg'].includes(pathname))return staticFile(res,pathname);
    // Stateless name personalization: no accounts, records or changes to existing Corner routes.
    if(pathname==='/diwali/create'||pathname==='/diwali/create/') {
      if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');
      const html=req.method==='HEAD'?'':fs.readFileSync(path.join(staticRoot,'diwali-create.html'),'utf8');
      return page(res,html);
    }
    if(pathname==='/diwali'||pathname==='/diwali/') {
      if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');
      const from=url.searchParams.get('from');
      if(from===null)return end(res,302,'',{'location':(config.basePath||'')+'/diwali/create','cache-control':'no-store'});
      const sender=normalizeDiwaliSender(from);
      if(!sender)throw httpError(400,'Enter a valid sender name between 2 and 48 characters.');
      const template=fs.readFileSync(path.join(staticRoot,'diwali-siva.html'),'utf8');
      const html=personalizeDiwaliHtml(template,sender);
      return page(res,req.method==='HEAD'?'':html);
    }
    if(pathname==='/diwali/preview.png') {
      if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');
      const {default:sharp}=await import('sharp');
      const image=await sharp(fs.readFileSync(path.join(staticRoot,'diwali-generic-preview.svg'))).png().toBuffer();
      return end(res,200,req.method==='HEAD'?'':image,{'content-type':'image/png','cache-control':'public,max-age=86400','x-content-type-options':'nosniff'});
    }
    if(pathname==='/diwali/siva'||pathname==='/diwali/siva/') {
      if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');
      const html=req.method==='HEAD'?'':fs.readFileSync(path.join(staticRoot,'diwali-siva.html'),'utf8');
      return page(res,html);
    }
    if(pathname==='/diwali/siva/preview.png') {
      if(!['GET','HEAD'].includes(req.method))throw httpError(405,'Method not allowed');
      const {default:sharp}=await import('sharp');
      const image=await sharp(fs.readFileSync(path.join(staticRoot,'diwali-siva-preview.svg'))).png().toBuffer();
      return end(res,200,req.method==='HEAD'?'':image,{'content-type':'image/png','cache-control':'public,max-age=86400','x-content-type-options':'nosniff'});
    }
    if(req.method!=='GET'&&req.method!=='HEAD')throw httpError(405,'Method not allowed');
    if(pathname==='/admin/stories'){
      let actor;try{actor=requireOwner(req,'/api/admin/posts','GET')}catch(error){
        if(error?.status===401)return page(res,adminRouteState(null),401,true);throw error;
      }
      return page(res,storyStudio.html(actor),200,true);
    }
    if(pathname==='/admin'){
      let token='';try{token=decodeURIComponent(cookieHeader(req).corner_session||'')}catch{}
      const session=store.session(token);
      const staff=session&&privilegedRole(session.role)?session:null;
      return page(res,adminRouteState(staff),200,true);
    }
    if(['/login','/register','/verify-email','/resend-verification','/forgot-password','/reset-password','/confirm-email','/profile','/saved','/settings/profile','/settings/preferences','/settings/security','/settings/privacy','/admin/register','/admin/mfa','/admin/invite'].includes(pathname)){
      const cookies=cookieHeader(req);
      const readToken=(name)=>{try{return decodeURIComponent(cookies[name]||'')}catch{return ''}};
      const staff=store.session(readToken('corner_session'));
      const member=store.session(readToken('corner_member_session'));
      const actor=staff&&privilegedRole(staff.role)?staff:member?.role==='member'?member:null;
      const valid=!!actor&&(actor.role==='member'?!!identity.getProfile(actor.id)?.verified_at:privilegedRole(actor.role));
      if(pathname==='/admin/invite'&&(!valid||actor.role!=='owner'))throw httpError(403,'Owner account required.','OWNER_REQUIRED');
      // The public Account link points to /login. Reuse the valid cookie rather
      // than presenting another sign-in form when returning from a story.
      if(pathname==='/login'&&valid)return end(res,302,'',{
        location:(config.basePath||'')+'/profile','cache-control':'private,no-store'
      });
      return page(res,accountPage({type:pathname,user:valid?identity.safeMe(identity.account(actor.id)):null,registrationOpen:identity.canRegister()}),200,true);
    }
    if(pathname==='/admin/v3/guestbook'&&v3.enabled('GUESTBOOK')){
      const moderator=requireOwner(req,'/api/admin/comments','GET');
      return view(res,url,pathname,'admin/guestbook',pageData.guestbookQueue(moderator),{actor:moderator,privatePage:true});
    }
    if(pathname==='/admin/v3/memories'&&memories.enabled()){
      let user;
      try{user=requireOwner(req,'/api/admin/settings','GET');}
      catch(error){
        // Render the established owner sign-in experience for a signed-out browser.
        // Retain the 401 status, private cache policy, and owner permission checks.
        if(error?.status===401)return page(res,adminRouteState(null),401,true);
        throw error;
      }
      return view(res,url,pathname,'admin/memories',pageData.memoriesStudio(user),{actor:user,privatePage:true});
    }
    if(pathname==='/admin/v3/insights'&&insights.enabled()){
      let actor;
      try{actor=requireOwner(req,'/api/admin/analytics/summary','GET')}
      catch(error){if(error?.status===401)return page(res,adminRouteState(null),401,true);throw error}
      return view(res,url,pathname,'admin/insights',pageData.insightsReport(actor,url.searchParams.get('days')||7),{actor,privatePage:true});
    }
    if(pathname==='/admin/v3/languages'&&languages.enabled()){
      let actor;
      try{actor=requireOwner(req,'/api/admin/settings','GET')}
      catch(error){if(error?.status===401)return page(res,adminRouteState(null),401,true);throw error}
      return view(res,url,pathname,'admin/languages',pageData.languageStudio(actor),{actor,privatePage:true});
    }
    if(pathname==='/admin/communications'){
      let actor;
      try{actor=requireOwner(req,'/api/admin/settings','GET')}
      catch(error){if(error?.status===401)return page(res,adminRouteState(null),401,true);throw error}
      if(actor.role!=='owner')throw httpError(403,'Owner permissions required','OWNER_REQUIRED');
      return page(res,communicationsPage(actor),200,true);
    }
    if(pathname==='/admin/v3/wishes'&&wishes.enabled()){
      let actor;
      try{actor=requireOwner(req,'/api/admin/posts','GET')}
      catch(error){if(error?.status===401)return page(res,adminRouteState(null),401,true);throw error}
      return view(res,url,pathname,'admin/wishes',pageData.wishesStudio(actor),{actor,privatePage:true});
    }
    if(pathname==='/timeline'&&memories.enabled())return view(res,url,pathname,'timeline',pageData.timeline({year:url.searchParams.get('year'),kind:url.searchParams.get('kind'),cursor:url.searchParams.get('cursor')}));
    if(pathname==='/moments'&&memories.enabled())return view(res,url,pathname,'albums',pageData.albums());
    if(pathname.startsWith('/moments/')&&memories.enabled())return view(res,url,pathname,'album',pageData.album(decodeURIComponent(pathname.slice(9))));
    if(pathname==='/collections'&&memories.enabled())return view(res,url,pathname,'collections',pageData.collections());
    if(pathname.startsWith('/collections/')&&memories.enabled())return view(res,url,pathname,'collection',pageData.collection(decodeURIComponent(pathname.slice(13))));
    if(pathname==='/guestbook'&&v3.enabled('GUESTBOOK'))return view(res,url,pathname,'guestbook',pageData.guestbook());
    if(pathname==='/follow'&&v3.enabled('FOLLOW'))return page(res,followPage());
    if(pathname==='/follow/confirm'&&v3.enabled('FOLLOW'))return page(res,followConfirmPage());
    if(pathname==='/follow/unsubscribe'&&v3.enabled('FOLLOW'))return page(res,unsubscribePage());
    if(pathname==='/stories'||pathname.startsWith('/stories/book/')||pathname.startsWith('/stories/read/')){
      const html=storyBooks.html(pathname,url.search);
      if(!html)throw httpError(404,'Story not found.','NOT_FOUND');
      return page(res,html);
    }
    if(pathname==='/archive'&&v3.enabled('SEARCH'))return view(res,url,pathname,'archive',pageData.archive(url.searchParams.get('year')||'',url.searchParams.get('cursor')||''));
    if(pathname==='/search'&&v3.enabled('SEARCH'))return view(res,url,pathname,'search',pageData.search({q:url.searchParams.get('q'),category:url.searchParams.get('category'),year:url.searchParams.get('year'),tag:url.searchParams.get('tag'),offset:url.searchParams.get('offset'),cursor:url.searchParams.get('cursor')}));
    if(/^\/series\/[a-z0-9-]+$/.test(pathname))return view(res,url,pathname,'series',pageData.series(pathname.slice(8)));
    if(pathname==='/')return view(res,url,pathname,'home',pageData.home());
    if(pathname.startsWith('/category/'))return view(res,url,pathname,'category',pageData.category(pathname.slice(10)));
    if(pathname.startsWith('/post/'))return view(res,url,pathname,'post',pageData.post(decodeURIComponent(pathname.slice(6)),url.searchParams.get('lang')||'en'));
    if(pathname==='/about')return page(res,simplePage({path:'/about',title:'About this space',lead:'A personal publication. Not a network, not a newsfeed.',body:'<p>Vamsi’s Corner is a place to collect moments, technical notes, updates, and good wishes over time.</p><p>Small cards invite you in. The longer stories stay just one tap away. New updates arrive quietly, without interrupting what you are reading.</p>',}));
    if(isLegalPath(pathname))return page(res,legalPage(pathname));
    if(pathname==='/now')return view(res,url,pathname,'now',pageData.now());
    throw httpError(404,'Page not found','NOT_FOUND');
  }catch(err){
    const status=err?.status||500;
    if(status>=500)log('error',{route:pathname,status,error:err?.code||err?.name||'UNKNOWN',timeMs:duration(started)});
    if(pathname.startsWith('/api/'))return json(res,{error:{code:err?.code||'INTERNAL_ERROR',message:status>=500?'The service is temporarily unavailable.':err.message}},status);
    return page(res,simplePage({path:pathname||'/',title:status===404?'Not found':'Temporarily unavailable',lead:status===404?'That page is not here.':'Something got in the way. Please try again.',body:'<p>Head back to the corner and find something good to read.</p>'}),status);
  }
}
export function createServer(){return http.createServer((req,res)=>{route(req,res).catch(err=>{log('error',{where:'unhandled',message:err?.message});if(!res.headersSent)json(res,{error:{code:'INTERNAL_ERROR',message:'Unexpected error'}},500);else res.end()})})}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const server=createServer();server.listen(config.port,config.host,()=>{const address=server.address();const boundPort=typeof address==='object'&&address?address.port:config.port;console.log(`Vamsi's Corner running at http://${config.host}:${boundPort}`)});
  const worker=setInterval(()=>{try{store.tick();store.cleanup();store.saveSetting('scheduler.lastSuccess',date());store.saveSetting('scheduler.lastError',null);void wishDelivery.drain({limit:8}).catch(e=>log('error',{where:'wish-delivery',code:e?.code||'ERROR'}));
   void communications.drain({limit:6}).catch(e=>log('error',{where:'communications',code:e?.code||'ERROR'}));}catch(err){store.saveSetting('scheduler.lastError',String(err?.code||err?.message||'ERROR').slice(0,100));log('error',{where:'worker',code:err?.code||'ERROR'})}},15000);
  const stopOffsiteBackups=startOffsiteScheduler(store);
  const unifiedMaintenance=startUnifiedMaintenance({
    enabled:process.env.UNIFIED_PORTFOLIO_API==='1'&&(
      process.env.PORTFOLIO_DAILY_MAINTENANCE==='1'||process.env.UNIFIED_MAINTENANCE_ENABLED==='1'),
    port:config.port,
    lastCompleted:()=>store.setting('portfolio.dailyMaintenance.lastUtcDate',null),
    markCompleted:day=>store.saveSetting('portfolio.dailyMaintenance.lastUtcDate',day)
  });
  // Read-only rehearsal of the REAL latest offsite snapshot, using a disposable
  // isolated restore. Never enable Phase 2 automatically.
  let shuttingDown=false;
  const restoreAuditTimer=config.prod&&process.env.CORNER_BACKUP_ENABLED==='1'&&(process.env.CORNER_V3_MEMORIES!=='1'||process.env.CORNER_V3_LANGUAGES!=='1')
    ?setTimeout(()=>{
      void auditLatestOffsiteMigration().then(report=>{
       if(shuttingDown)return;
       store.saveSetting('v3.phase2.restoreAuditLastSuccess',report.completedAt);
       store.saveSetting('v3.phase2.restoreAuditBackupCreatedAt',report.backupCreatedAt);
       store.saveSetting('v3.phase2.restoreAuditLastError',null);
       if(report.phase4LanguagesMigration){
        store.saveSetting('v3.phase4.restoreAuditLastSuccess',report.completedAt);
        store.saveSetting('v3.phase4.restoreAuditBackupCreatedAt',report.backupCreatedAt);
        store.saveSetting('v3.phase4.restoreAuditLastError',null);
       }
       log('info',{event:'corner.v3.restore_audit.verified',files:report.filesVerified,integrity:report.sqliteIntegrity,phase2Migration:report.phase2Migration,phase4LanguagesMigration:report.phase4LanguagesMigration});
      }).catch(error=>{
       if(shuttingDown)return;
       const reason=String(error?.message||'Unknown failure').slice(0,120);
       try{store.saveSetting('v3.phase2.restoreAuditLastError',reason);store.saveSetting('v3.phase4.restoreAuditLastError',reason)}catch{}
       log('error',{event:'corner.v3.restore_audit.failed',reason});
      });
    },25000):null;

  const shutdown=async()=>{shuttingDown=true;unifiedMaintenance.stop();if(restoreAuditTimer)clearTimeout(restoreAuditTimer);stopOffsiteBackups();clearInterval(worker);await cornerMcp.close().catch(()=>{});server.close(()=>{store.close();process.exit(0)})};
  process.on('SIGTERM',shutdown);process.on('SIGINT',shutdown);
}
