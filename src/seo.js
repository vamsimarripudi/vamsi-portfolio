export const SITE_URL = 'https://vamsimarripudi.me';

export const SITE_IDENTITY = {
  name: 'Vamsi Marripudi',
  homeTitle: 'Vamsi Marripudi — CTO',
  homeDescription:
    'Vamsi Marripudi is CTO at KRAVIA PRIVATE LIMITED, focused on product engineering, full-stack development, backend systems and building scalable digital products.',
};

export const pageDescriptions = {
  '/': SITE_IDENTITY.homeDescription,
  '/now': 'Vamsi Marripudi is building PakkaFollow and planning a separate new product.',
  '/work': 'PakkaFollow, an independent client follow-up product in development, an upcoming concept in planning, and earlier engineering work.',
  '/engineering': 'Engineering approach across product, frontend, backend systems, infrastructure, and integrations.',
  '/lab': 'Practical engineering experiments by Vamsi Marripudi.',
  '/writing': 'Developer notes by Vamsi Marripudi on full-stack engineering, frontend architecture, backend systems, databases, APIs, AI workflows, and lessons learned while building.',
  '/about': 'About Vamsi Marripudi, a full-stack developer building end-to-end web systems across frontend, backend, databases, infrastructure, and AI workflows.',
  '/journey': 'About Vamsi Marripudi, a full-stack developer building end-to-end web systems across frontend, backend, databases, infrastructure, and AI workflows.',
  '/resume': 'Web résumé for Vamsi Marripudi, CTO.',
  '/uses': 'Tools Vamsi Marripudi uses for product engineering.',
  '/contact': 'Conversation Studio for personal collaboration, technical conversations and KRAVIA business enquiries.',
  '/kravia': 'The KRAVIA Thesis by Vamsi Marripudi: company purpose, AI philosophy, independent products, corporate values, business impact, 2026–2031 strategy and 90 CTO questions.',
  '/legal': 'Existing public legal notices for Vamsi Marripudi’s portfolio; new policies require separate legal review.',
  '/privacy': 'Privacy Notice for vamsimarripudi.me, including contact-form processing and local browser preferences.',
  '/terms': 'Terms of use for vamsimarripudi.me.',
  '/cookies': 'How vamsimarripudi.me uses optional first-party analytics and browser preferences, with instructions for changing your choice.',
  '/faq': 'Frequently asked questions about Vamsi Marripudi, this site, and contacting him.',
  '/changelog': 'A lightweight record of verified improvements to Vamsi Marripudi’s personal engineering site.',
  '/track': 'Private Enquiry Tracker for the authorized owner only.',
  '/ev-survey': 'A private EV owner interview conducted for independent research on real electric car ownership problems.',
  '/birthday': 'Create and share a beautifully handwritten birthday surprise.',
};

export const staticRouteMeta = {
  '/': { title: SITE_IDENTITY.homeTitle, description: SITE_IDENTITY.homeDescription },
  '/now': { title: 'Vamsi Marripudi — Now', description: pageDescriptions['/now'] },
  '/work': { title: 'Vamsi Marripudi — Work', description: pageDescriptions['/work'] },
  '/work/event-management': { title: 'Vamsi Marripudi — Event Management', description: 'An event-management project focused on organizing event-related workflows in one application.' },
  '/work/nxtwatch': { title: 'Vamsi Marripudi — Nxtwatch', description: 'A project record from Vamsi Marripudi’s earlier engineering work.' },
  '/work/jobby-app': { title: 'Vamsi Marripudi — Jobby App', description: 'A project record from Vamsi Marripudi’s earlier engineering work.' },
  '/work/backend-twitter-clone-db': { title: 'Vamsi Marripudi — Backend Twitter Clone DB', description: 'A backend and database-focused project record from Vamsi Marripudi’s earlier engineering work.' },
  '/work/multistep-form': { title: 'Vamsi Marripudi — Multistep Form', description: 'A multi-step form project record from Vamsi Marripudi’s earlier engineering work.' },
  '/work/quiz-game': { title: 'Vamsi Marripudi — Quiz Game', description: 'A quiz-game project record from Vamsi Marripudi’s earlier engineering work.' },
  '/engineering': { title: 'Vamsi Marripudi — Engineering', description: pageDescriptions['/engineering'] },
  '/lab': { title: 'Vamsi Marripudi — Lab', description: pageDescriptions['/lab'] },
  '/writing': { title: 'Vamsi Marripudi — Writing', description: pageDescriptions['/writing'] },
  '/about': { title: 'Vamsi Marripudi — About · Full-stack Developer', description: pageDescriptions['/about'] },
  '/writing/building-for-changing-context': { title: 'Vamsi Marripudi — Building for changing context', description: 'Notes on building interfaces and systems that remain clear as operational context changes.' },
  '/writing/auth-as-product-infrastructure': { title: 'Vamsi Marripudi — Auth as product infrastructure', description: 'Notes on authentication as a deliberate product and system boundary.' },
  '/journey': { title: 'Vamsi Marripudi — Journey', description: pageDescriptions['/journey'] },
  '/resume': { title: 'Vamsi Marripudi — Résumé', description: pageDescriptions['/resume'] },
  '/uses': { title: 'Vamsi Marripudi — Uses', description: pageDescriptions['/uses'] },
  '/contact': { title: 'Vamsi Marripudi — Conversation Studio', description: pageDescriptions['/contact'] },
  '/kravia': { title: 'Vamsi Marripudi — The KRAVIA Thesis', description: pageDescriptions['/kravia'] },
  '/legal': { title: 'Vamsi Marripudi — Legal Center', description: pageDescriptions['/legal'], noindex: true },
  '/privacy': { title: 'Vamsi Marripudi — Privacy Notice', description: pageDescriptions['/privacy'] },
  '/terms': { title: 'Vamsi Marripudi — Terms of Use', description: pageDescriptions['/terms'] },
  '/cookies': { title: 'Vamsi Marripudi — Cookies and Analytics', description: pageDescriptions['/cookies'], noindex: true },
  '/faq': { title: 'Vamsi Marripudi — FAQ', description: pageDescriptions['/faq'] },
  '/changelog': { title: 'Vamsi Marripudi — Changelog', description: pageDescriptions['/changelog'] },
  '/track': { title: 'Enquiry Tracker — Vamsi Marripudi', description: pageDescriptions['/track'], noindex: true },
  '/ev-survey': { title: 'EV Owner Interview — Vamsi Marripudi', description: pageDescriptions['/ev-survey'], noindex: true },
  '/birthday': { title: 'Birthday Surprise | Vamsi Marripudi', description: pageDescriptions['/birthday'], noindex: true },
  '/not-found': { title: 'Page Not Found — Vamsi Marripudi', description: 'This route does not exist on vamsimarripudi.me.', noindex: true },
  '/offline': { title: 'You’re Offline — Vamsi Marripudi', description: 'Connection status and recovery options for vamsimarripudi.me.', noindex: true },
  '/error': { title: 'Something Went Wrong — Vamsi Marripudi', description: 'A recoverable application error page for vamsimarripudi.me.', noindex: true },
  '/maintenance': { title: 'Maintenance — Vamsi Marripudi', description: 'Temporary maintenance information for vamsimarripudi.me.', noindex: true },
  '/rate-limited': { title: 'Too Many Requests — Vamsi Marripudi', description: 'A temporary rate limit recovery page for vamsimarripudi.me.', noindex: true },
};

// Shared, human-visible FAQ answers are used for the page and its machine-readable description.
export const faqItems=[['What does Vamsi build?','Vamsi works across product engineering, full-stack development, backend systems, APIs, data, and the practical delivery details that help a product become useful.'],['What is the best way to get in touch?','Use Conversation Studio or email connect@vamsimarripudi.me. KRAVIA business enquiries are transferred separately to its official corporate intake.'],['What information does the contact form collect?','Conversation Studio asks purpose-specific questions. A reply email is optional for personal greetings and Corner messages; business enquiries require contact details. Avoid sensitive information.'],['Does this site publish a phone number?','No. The public contact path is the enquiry mailbox and the contact form.'],['Where can I find projects and technical work?','Start with Work for project records, Engineering for the system approach, and Lab for safe local experiments.'],['Does the site use tracking cookies?','No advertising cookies, marketing tracker, or visitor analytics product is used. A theme preference and an optional Signal Runner best score may be stored locally in your browser.'],['Is the Enquiry Tracker public?','No. The tracker is a private owner-only workspace protected by an email verification flow.']];

// Canonical identifiers are stable across the portfolio, FAQ, and creator profile.
export const PERSON_ID = SITE_URL + '/#person';
export const WEBSITE_ID = SITE_URL + '/#website';

export function siteStructuredDataForRoute(route = '/') {
  const path = Object.prototype.hasOwnProperty.call(staticRouteMeta, route) ? route : '/';
  const meta = staticRouteMeta[path];
  const url = SITE_URL + (path === '/' ? '/' : path);
  const creator = {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE_IDENTITY.name,
    alternateName: 'Vamsi',
    url: SITE_URL + '/',
    description: SITE_IDENTITY.homeDescription,
    jobTitle: 'Chief Technology Officer (CTO)',
    knowsAbout: ['Full-stack development', 'Frontend engineering', 'Backend systems', 'APIs', 'PostgreSQL', 'MongoDB', 'Cloud infrastructure', 'AI application development'],
    sameAs: [
      'https://github.com/vamsimarripudi',
      'https://www.linkedin.com/in/vamsimarripudi/'
    ]
  };
  const website = {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_IDENTITY.name,
    url: SITE_URL + '/',
    inLanguage: 'en',
    publisher: {'@id': PERSON_ID}
  };
  const page = {
    '@type': path === '/about' || path === '/journey' ? 'ProfilePage' : path === '/faq' ? 'FAQPage' : 'WebPage',
    '@id': url + '#webpage',
    url,
    name: meta.title,
    description: meta.description,
    inLanguage: 'en',
    isPartOf: {'@id': WEBSITE_ID},
    author: {'@id': PERSON_ID}
  };
  if (path === '/' || path === '/about' || path === '/journey') page.mainEntity = {'@id': PERSON_ID};
  if (path === '/faq') {
    page.mainEntity = faqItems.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {'@type': 'Answer', text: answer}
    }));
  }
  const graph = [creator, website, page];
  if (path !== '/' && !meta.noindex) {
    const segments = path.split('/').filter(Boolean);
    const breadcrumbs = [{
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: SITE_URL + '/'
    }];
    for (let i = 0; i < segments.length; i++) {
      const ancestorPath = '/' + segments.slice(0, i + 1).join('/');
      if (!staticRouteMeta[ancestorPath] || staticRouteMeta[ancestorPath].noindex) continue;
      breadcrumbs.push({
        '@type': 'ListItem',
        position: breadcrumbs.length + 1,
        name: ancestorPath === '/work' ? 'Work' :
          ancestorPath === '/writing' ? 'Writing' :
          staticRouteMeta[ancestorPath].title.replace('Vamsi Marripudi — ', ''),
        item: SITE_URL + ancestorPath
      });
    }
    if (breadcrumbs.length > 1) {
      graph.push({
        '@type': 'BreadcrumbList',
        '@id': url + '#breadcrumbs',
        itemListElement: breadcrumbs
      });
    }
  }
  return {'@context': 'https://schema.org', '@graph': graph};
}
