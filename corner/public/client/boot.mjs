// Corner client renderer. Reads the page JSON the server put in the page (or
// fetches it from /api/v1/pages/*), draws the page with the same templates the
// server uses, then loads the page's own scripts in their original order.
// If anything fails it falls back to the server-built page (?ssr=1).
import { useBrowserRuntime } from './src/runtime.mjs';
import { renderPageHtml, withBasePath } from './src/page-views.mjs';

const bootElement=document.getElementById('corner-boot');
const boot=JSON.parse(bootElement?.textContent||'{}');

function fallback(error){
  console.error('[corner] client render failed; loading the server-built page',error);
  if(boot.fallback&&!/[?&]ssr=1\b/.test(location.search))location.replace(boot.fallback);
}

async function pageData(){
  if(boot.data!==undefined&&boot.data!==null)return boot.data;
  const response=await fetch(boot.api,{credentials:'same-origin',headers:{accept:'application/json'}});
  if(!response.ok)throw Error('Page data request failed with '+response.status);
  return (await response.json()).data;
}

function loadScripts(scripts){
  // async=false keeps classic scripts in list order, like the original defer tags.
  for(const {src,module} of scripts||[]){
    const script=document.createElement('script');
    if(module)script.type='module';
    script.src=src;
    script.async=false;
    document.body.appendChild(script);
  }
}

async function render(){
  useBrowserRuntime(boot.runtime||{});
  const data=await pageData();
  const html=withBasePath(renderPageHtml(boot.page,data,{actor:boot.actor}),boot.basePath||'');
  const doc=new DOMParser().parseFromString(html,'text/html');
  doc.querySelectorAll('body script').forEach(script=>script.remove());

  const root=document.getElementById('corner-root');
  if(!root)throw Error('Missing #corner-root');
  const fragment=document.createDocumentFragment();
  for(const node of [...doc.body.childNodes])fragment.appendChild(document.importNode(node,true));
  root.replaceWith(fragment);
  if(doc.title)document.title=doc.title;
  document.body.className=doc.body.className;
  document.documentElement.dataset.cornerRender='client';

  if(location.hash){
    let target=null;
    try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}
    target?.scrollIntoView();
  }
  loadScripts(boot.scripts);
  document.dispatchEvent(new CustomEvent('corner:rendered',{detail:{page:boot.page}}));
}

render().catch(fallback);
