import { dispatchPortfolioRequest } from '../corner/src/unified-dispatch.mjs';

// Literal imports are intentional: Cloudflare's build can include every real API handler.
// Do not import the Corner Node server (native SQLite, FFmpeg, sharp and persistent FS).
const modules = Object.freeze({
  '../../api/contact.js': () => import('../api/contact.js'),
  '../../api/track/auth/request.js': () => import('../api/track/auth/request.js'),
  '../../api/track/auth/verify.js': () => import('../api/track/auth/verify.js'),
  '../../api/track/auth/session.js': () => import('../api/track/auth/session.js'),
  '../../api/track/auth/logout.js': () => import('../api/track/auth/logout.js'),
  '../../api/track/enquiries/index.js': () => import('../api/track/enquiries/index.js'),
  '../../api/track/metrics.js': () => import('../api/track/metrics.js'),
  '../../api/track/cron/followups.js': () => import('../api/track/cron/followups.js'),
  '../../api/track/enquiries/[referenceId].js': () => import('../api/track/enquiries/[referenceId].js'),
  '../../api/track/enquiries/[referenceId]/actions.js': () => import('../api/track/enquiries/[referenceId]/actions.js'),
  '../../api/track/enquiries/[referenceId]/reply.js': () => import('../api/track/enquiries/[referenceId]/reply.js'),
});
export async function loadPortfolioHandler(route) {
  const load = Object.hasOwn(modules, route.module) ? modules[route.module] : null;
  return load ? (await load()).default : null;
}

function json(status, body) {
  return new Response(JSON.stringify(body), { status, headers: {
    'content-type':'application/json; charset=utf-8','cache-control':'no-store',
    'x-content-type-options':'nosniff','x-robots-tag':'noindex, nofollow, noarchive'
  }});
}

function adaptRequest(request) {
  const headers = Object.fromEntries(request.headers);
  // Cloudflare is the trust boundary for direct requests. Never trust arbitrary
  // forwarded-for headers; a Vercel proxy needs a separately verified IP strategy.
  const ip = headers['cf-connecting-ip'] || 'unknown';
  delete headers['x-vercel-forwarded-for'];
  headers['x-forwarded-for'] = ip;
  return {
    method: request.method, headers, url: new URL(request.url).pathname + new URL(request.url).search,
    socket: {remoteAddress: ip},
    async *[Symbol.asyncIterator]() {
      if (!request.body) return;
      const reader = request.body.getReader();
      try { while (true) {const {value,done}=await reader.read();if(done)break;yield value;} }
      finally { try { await reader.cancel(); } catch { /* closed */ } reader.releaseLock(); }
    }
  };
}
function adaptResponse(request) {
  const headers = new Headers({'x-robots-tag':'noindex, nofollow, noarchive'});
  let body = null;
  const res = {
    statusCode: 200, writableEnded: false, headersSent: false,
    setHeader(name,value) {
      if (this.headersSent) throw Error('Headers already sent');
      headers.delete(name);
      for (const item of Array.isArray(value)?value:[value]) headers.append(name,String(item));
    },
    getHeader(name) {
      if (name.toLowerCase()==='set-cookie') return headers.getSetCookie?.() || headers.get(name);
      return headers.get(name) ?? undefined;
    },
    removeHeader(name) { headers.delete(name); },
    end(value) {
      if (this.writableEnded) return;
      body=value??null;this.writableEnded=true;this.headersSent=true;
    },
    response() {
      return new Response(request.method==='HEAD'||[204,205,304].includes(this.statusCode)?null:body,{
        status:this.statusCode,headers
      });
    }
  };
  return res;
}

export function createWorker({loadHandler=loadPortfolioHandler}={}) {
  return {
    async fetch(request,env) {
      const url=new URL(request.url);
      if (url.pathname==='/api/cloudflare/health') {
        if (!['GET','HEAD'].includes(request.method)) return json(405,{ok:false,code:'METHOD_NOT_ALLOWED'});
        const result=json(200,{ok:true,service:'portfolio-worker',scope:'portfolio-api-only',apiEnabled:env.PORTFOLIO_WORKER_ENABLED==='1',cornerMigrated:false});
        return request.method==='HEAD'?new Response(null,{status:200,headers:result.headers}):result;
      }
      if (url.pathname==='/corner'||url.pathname.startsWith('/corner/')) {
        return json(503,{ok:false,code:'CORNER_NOT_MIGRATED',message:'Corner storage and runtime have not been migrated.'});
      }
      if (!url.pathname.startsWith('/api/')) return json(404,{ok:false,code:'NOT_FOUND'});
      if (env.PORTFOLIO_WORKER_ENABLED!=='1') return json(503,{ok:false,code:'CUTOVER_NOT_ENABLED'});
      try {
        const req=adaptRequest(request),res=adaptResponse(request);
        const handled=await dispatchPortfolioRequest(req,res,url,{enabled:true,loadHandler});
        if(!handled)return json(404,{ok:false,code:'NOT_FOUND'});
        return res.response();
      } catch {
        // Do not leak request content, database errors, cookies or credentials.
        return json(503,{ok:false,code:'SERVICE_UNAVAILABLE'});
      }
    }
  };
}
export default createWorker();
