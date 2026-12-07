// Settings the page templates read, in a form that works on the server and in
// the browser. On the server values come from process.env (same defaults as
// config.mjs). In the browser, the boot script calls useBrowserRuntime() with
// the few public values the server sends; secrets are never included.

// Feature flags the templates read. The server sends only these to the browser.
export const CLIENT_ENV_FLAGS=Object.freeze(['CORNER_COMPANION_ENABLED','CORNER_GRAVITY_ENABLED','CORNER_V3_SEARCH','CORNER_V3_MEMORIES','CORNER_V3_WISHES','CORNER_V3_LANGUAGES','CORNER_V3_GUESTBOOK','CORNER_V3_FOLLOW','CORNER_V3_READING']);

let browser=null;
const processEnv=()=>globalThis.process?.env||{};

export const config={
  get siteUrl(){return browser?browser.config.siteUrl:(processEnv().SITE_URL||'http://localhost:4141')},
  get siteTitle(){return browser?browser.config.siteTitle:(processEnv().SITE_TITLE||'Vamsi\'s Corner')},
  get timezone(){return browser?browser.config.timezone:(processEnv().SITE_TIMEZONE||'Asia/Kolkata')},
};

export const env=new Proxy({},{get:(_,name)=>browser?browser.env[name]:processEnv()[name]});

export function useBrowserRuntime({config:values,env:flags}){
  browser={config:{siteUrl:String(values?.siteUrl||''),siteTitle:String(values?.siteTitle||''),timezone:String(values?.timezone||'UTC')},env:{...(flags||{})}};
}

// The public runtime values the server hands to the browser.
export function publicRuntime(){
  const source=processEnv();
  return {config:{siteUrl:config.siteUrl,siteTitle:config.siteTitle,timezone:config.timezone},env:Object.fromEntries(CLIENT_ENV_FLAGS.filter(name=>source[name]!==undefined).map(name=>[name,source[name]]))};
}
