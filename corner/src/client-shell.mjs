// Client-rendering shell. Takes a finished page (head + body) and keeps only
// the head: title, description, canonical, Open Graph and structured data stay
// for search engines and link previews. The body is replaced by an empty root,
// the page JSON, and the boot module that draws the page in the browser.
//
// The page's own scripts are taken out of the HTML and listed in the boot data,
// so they run after the page is drawn, in their original order.

const SCRIPT_TAG=/<script\b([^>]*?)\bsrc=(["'])([^"']+)\2([^>]*)><\/script>/g;
const escapeAttr=v=>String(v).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

// JSON that is safe inside <script type="application/json">.
export function scriptJson(value){
  return JSON.stringify(value)
    .replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026')
    .replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
}

export function toClientShell(html,{page,data,actor=null,api,runtime,basePath='',fallbackUrl}){
  const headEnd=html.indexOf('</head>');
  const bodyStart=html.indexOf('<body',headEnd);
  const bodyOpenEnd=bodyStart<0?-1:html.indexOf('>',bodyStart)+1;
  const bodyEnd=html.lastIndexOf('</body>');
  // Not a full document: leave it as server-rendered HTML.
  if(headEnd<0||bodyStart<0||bodyOpenEnd<=0||bodyEnd<bodyOpenEnd)return html;

  const scripts=[];
  const take=(_,before,quote,src,after)=>{scripts.push({src,module:/\btype=(["'])module\1/.test(before+after)});return ''};
  const head=html.slice(0,headEnd).replace(SCRIPT_TAG,take);
  html.slice(bodyOpenEnd,bodyEnd).replace(SCRIPT_TAG,take);

  const boot={page,data,actor,api,runtime,basePath,fallback:fallbackUrl,scripts};
  return head+'</head>'+html.slice(bodyStart,bodyOpenEnd)+
    '<div id="corner-root" aria-busy="true"></div>'+
    '<noscript><p class="corner-noscript" style="padding:2rem;font:16px/1.5 system-ui,sans-serif">This page needs JavaScript. <a href="'+escapeAttr(fallbackUrl)+'">Open the basic version</a>.</p></noscript>'+
    '<script type="application/json" id="corner-boot">'+scriptJson(boot)+'</script>'+
    '<script type="module" src="'+escapeAttr(basePath+'/client/boot.mjs')+'"></script>'+
    '</body></html>';
}
