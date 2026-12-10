import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { SITE_IDENTITY, SITE_URL, staticRouteMeta, siteStructuredDataForRoute, faqItems } from '../src/seo.js';

import { THESIS,CHAPTERS,ROADMAP,TARGETS,AI_STEPS,BUSINESS_MODELS,QUESTION_GROUPS,PUBLIC_PRODUCTS } from '../shared/founder-thesis.mjs';

import {MANIFESTO,VALUES,HUMAN_PRINCIPLES,IMPACT,IMPACT_ROADMAP} from '../shared/kravia-charter.mjs';

const distDir = new URL('../dist/', import.meta.url);
const baseHtml = await readFile(new URL('index.html', distDir), 'utf8');
const escapeHtml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const replaceMeta = (html, attribute, value) => html.replace(
  new RegExp(`(<meta ${attribute} content=")[^"]*("\\s*\\/?>)`, 'i'),
  `$1${escapeHtml(value)}$2`,
);


// True no-JavaScript fallback, not cloaking: it uses the same public titles,
// descriptions and FAQ answers that normal React visitors see. This also
// provides factual HTML text to accessibility tools and static HTTP readers.
const publicNav = [
  ['Home', '/'], ['About', '/about'], ['Work', '/work'],
  ['Engineering', '/engineering'], ['KRAVIA','/kravia'], ['FAQ', '/faq'], ['Contact', '/contact']
];
function noScriptContent(route, meta) {
  if (meta.noindex) return '';
  const contentByRoute = {
    '/': '<p>Vamsi Marripudi is CTO at KRAVIA PRIVATE LIMITED, working across product engineering, full-stack development, backend systems, APIs and scalable digital products.</p>',
    '/about': '<p>Vamsi Marripudi is a full-stack developer working across frontend interfaces, backend systems, APIs, databases, infrastructure and AI-assisted application workflows.</p>',
    '/journey': '<p>Vamsi Marripudi is a full-stack developer working across frontend interfaces, backend systems, APIs, databases, infrastructure and AI-assisted application workflows.</p>',
    '/engineering': '<p>Engineering work includes product flow, frontend behavior, backend APIs, identity, data, cloud infrastructure and practical integration decisions.</p>',
    '/now': '<p>PakkaFollow is in development and undergoing pre-launch verification. A separate new product is in the planning stage; its details have not been announced.</p>',
    '/work': '<p>Current independent product PakkaFollow (https://pakkafollow.vamsimarripudi.me/) is in development and undergoing release verification. A separate product concept is in early planning. Earlier projects include Event Management, Nxtwatch, Jobby App, Backend Twitter Clone DB, Multistep Form and Quiz Game.</p>'
  };
  const faq = route === '/faq' ?
    '<section aria-label="Frequently asked questions">' +
      faqItems.map(([question, answer]) =>
        '<section><h2>' + escapeHtml(question) + '</h2><p>' + escapeHtml(answer) + '</p></section>'
      ).join('') + '</section>' : '';
  const thesis = route === '/kravia' ? '<p>'+escapeHtml(THESIS.scopeNote)+'</p><p>KRAVIA PRIVATE LIMITED · Incorporated '+escapeHtml(THESIS.incorporation)+'</p><nav aria-label="Thesis chapters">'+CHAPTERS.map(c=>'<a style="display:block" href="#'+c.id+'">'+escapeHtml(c.nav)+'</a>').join('')+'</nav>'+CHAPTERS.map(c=>{
    let extra='';
    if(c.id==='ai')extra='<ol>'+AI_STEPS.map(([title,body])=>'<li><strong>'+escapeHtml(title)+'</strong><p>'+escapeHtml(body)+'</p></li>').join('')+'</ol>';
    if(c.id==='products')extra=PUBLIC_PRODUCTS.map(p=>'<section><h3>'+escapeHtml(p.name)+' — '+escapeHtml(p.status)+'</h3><p>'+escapeHtml(p.description)+'</p><a href="'+escapeHtml(p.href)+'">Official product details</a></section>').join('');
    if(c.id==='business')extra=BUSINESS_MODELS.map(([title,body])=>'<section><h3>'+escapeHtml(title)+'</h3><p>'+escapeHtml(body)+'</p></section>').join('');
    if(c.id==='roadmap')extra=ROADMAP.map(r=>'<section><h3>'+escapeHtml(r.year+' — '+r.title)+'</h3><p>'+escapeHtml(r.focus+' '+r.body)+'</p><ul>'+r.priorities.map(p=>'<li>'+escapeHtml(p)+'</li>').join('')+'</ul><p>Decision gate: '+escapeHtml(r.gate)+'</p></section>').join('');
    if(c.id==='targets')extra='<p>'+escapeHtml(THESIS.targetNote)+'</p><p>'+escapeHtml(THESIS.schoolNote)+'</p>'+TARGETS.map(t=>'<section><h3>'+escapeHtml(t.name)+'</h3><p>'+escapeHtml(t.target+' — '+t.measurement)+'</p></section>').join('');
    if(c.id==='manifesto')extra=MANIFESTO.map(p=>'<p>'+escapeHtml(p)+'</p>').join('');
    if(c.id==='values')extra=VALUES.map(v=>'<section><h3>'+escapeHtml(v.letter+' — '+v.name)+'</h3><p>'+escapeHtml(v.summary)+'</p><p>Engineering: '+escapeHtml(v.engineering)+'</p><p>Leadership: '+escapeHtml(v.leadership)+'</p><p>Business: '+escapeHtml(v.business)+'</p></section>').join('');
    if(c.id==='human-enterprise')extra=HUMAN_PRINCIPLES.map(([title,body])=>'<section><h3>'+escapeHtml(title)+'</h3><p>'+escapeHtml(body)+'</p></section>').join('');
    if(c.id==='business-impact')extra=IMPACT.map(v=>'<section><h3>'+escapeHtml(v.name)+'</h3><p>'+escapeHtml(v.description)+'</p><p>How to measure: '+escapeHtml(v.measure)+'</p></section>').join('')+IMPACT_ROADMAP.map(v=>'<section><h3>'+escapeHtml(v.year+' — '+v.title)+'</h3><p>'+escapeHtml(v.body)+'</p></section>').join('');
    if(c.id==='questions')extra=QUESTION_GROUPS.map(g=>'<section><h3>'+escapeHtml(g.title)+'</h3>'+g.items.map(q=>'<details><summary>'+escapeHtml(q.question)+'</summary><p>'+escapeHtml(q.answer)+'</p></details>').join('')+'</section>').join('');
    return '<section id="'+c.id+'"><p>'+escapeHtml(c.label)+'</p><h2>'+escapeHtml(c.title)+'</h2><p><em>'+escapeHtml(c.lead)+'</em></p>'+c.paragraphs.map(p=>'<p>'+escapeHtml(p)+'</p>').join('')+(c.quote?'<blockquote>'+escapeHtml(c.quote)+'</blockquote>':'')+extra+'</section>';
  }).join('')+'<p><a href="'+escapeHtml(THESIS.companyUrl)+'">Official corporate website</a> · <a href="/contact?channel=kravia">Business conversation</a></p>':'';
  const nav = '<nav aria-label="Website navigation">' +
    publicNav.map(([label, url]) => '<a style="margin-right:1.1rem" href="' + url + '">' + label + '</a>').join('') +
    '</nav>';
  return '<noscript><main style="max-width:780px;margin:3rem auto;padding:1.5rem;color:#171816;background:#f7f6f2;font:16px/1.65 Arial,Helvetica,sans-serif">' +
    nav + '<h1>' + escapeHtml(meta.title) + '</h1><p>' + escapeHtml(meta.description) + '</p>' +
    (contentByRoute[route] || '') + faq + thesis +
    '<p>Interactive features require JavaScript. Public contact information is available at <a href="/contact">Contact</a>.</p>' +
    '</main></noscript>';
}

let notFoundHtml = baseHtml;
for (const [route, meta] of Object.entries(staticRouteMeta)) {
  const canonical = `${SITE_URL}${route === '/' ? '/' : route}`;
  let html = baseHtml.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  html = replaceMeta(html, 'name="description"', meta.description);
  html = replaceMeta(html, 'property="og:title"', meta.title);
  html = replaceMeta(html, 'property="og:description"', meta.description);
  html = replaceMeta(html, 'property="og:url"', canonical);
  html = replaceMeta(html, 'name="twitter:title"', meta.title);
  html = replaceMeta(html, 'name="twitter:description"', meta.description);
  html = html.replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/i, `$1${canonical}$2`);
  // A consistent, route-specific JSON-LD graph is available in the initial HTML
  // even to crawlers that do not run the client-side React application.
  const graph = JSON.stringify(siteStructuredDataForRoute(route)).replaceAll('<', '\\u003c');
  const jsonLdPattern = /<script type="application\/ld\+json">[\s\S]*?<\/script>/i;
  if (!jsonLdPattern.test(html)) throw new Error('Expected JSON-LD entry missing on ' + route);
  html = html.replace(jsonLdPattern, '<script type="application/ld+json">' + graph + '</script>');
  if (meta.noindex) html = html.replace('</head>', '    <meta name="robots" content="noindex, follow" />\n  </head>');
  const fallbackMarkup = noScriptContent(route, meta);
  if (fallbackMarkup) {
    if (!html.includes('<div id="root"></div>')) throw new Error('React root missing on ' + route);
    html = html.replace('<div id="root"></div>', '<div id="root">' + fallbackMarkup + '</div>');
  }
  const routeDir = route === '/' ? distDir : new URL(`${route.slice(1)}/`, distDir);
  await mkdir(routeDir, { recursive: true });
  await writeFile(new URL('index.html', routeDir), html);
  if (route === '/not-found') notFoundHtml = html;
}

await writeFile(new URL('404.html', distDir), notFoundHtml);
console.log(`Generated crawler-visible metadata for ${Object.keys(staticRouteMeta).length} routes: ${SITE_IDENTITY.name}.`);