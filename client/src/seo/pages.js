export const SITE_NAME = 'MoneySaving4U';
export const SITE_URL = 'https://moneysaving4u.com';

export const SEO_PAGES = [
  {
    path: '/',
    isPublished: true,
    isIndexable: true,
    title: 'MoneySaving4U – Savings Challenges & Goal Tracker',
    metaDescription:
      'Build better saving habits with MoneySaving4U. Explore savings challenges, set personal targets and track your progress towards your goals.',
    canonicalUrl: `${SITE_URL}/`,
    robots: 'index,follow',
    h1: 'Save smarter with MoneySaving4U',
    language: 'en',
    ogType: 'website',
    ogTitle: 'MoneySaving4U – Savings Challenges & Goal Tracker',
    ogDescription:
      'Build better saving habits with MoneySaving4U. Explore savings challenges, set personal targets and track your progress towards your goals.',
    schemaType: ['Organization', 'WebSite'],
    breadcrumbs: [],
    lastmod: '2027-01-01',
  },
  {
    path: '/how-it-works/',
    isPublished: true,
    isIndexable: true,
    title: 'How MoneySaving4U Works | Start a Savings Challenge',
    metaDescription:
      'Learn how MoneySaving4U works, choose a savings challenge, set a target and follow your progress step by step.',
    canonicalUrl: `${SITE_URL}/how-it-works/`,
    robots: 'index,follow',
    h1: 'How It Works',
    language: 'en',
    ogType: 'website',
    ogTitle: 'How MoneySaving4U Works | Start a Savings Challenge',
    ogDescription:
      'Learn how MoneySaving4U works, choose a savings challenge, set a target and follow your progress step by step.',
    schemaType: ['BreadcrumbList'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'How It Works', path: '/how-it-works/' },
    ],
    lastmod: '2027-01-01',
  },
  {
    path: '/savings-challenges/',
    isPublished: true,
    isIndexable: true,
    title: 'Savings Challenges | Explore Ways to Save – MoneySaving4U',
    metaDescription:
      'Explore savings challenges by duration and saving frequency. Choose a realistic plan and track progress towards your savings target.',
    canonicalUrl: `${SITE_URL}/savings-challenges/`,
    robots: 'index,follow',
    h1: 'Explore Savings Challenges',
    language: 'en',
    ogType: 'website',
    ogTitle: 'Savings Challenges | Explore Ways to Save – MoneySaving4U',
    ogDescription:
      'Explore savings challenges by duration and saving frequency. Choose a realistic plan and track progress towards your savings target.',
    schemaType: ['BreadcrumbList'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Savings Challenges', path: '/savings-challenges/' },
    ],
    lastmod: '2027-01-01',
  },
  {
    path: '/52-week-savings-challenge/',
    isPublished: true,
    isIndexable: true,
    title: '52-Week Savings Challenge | MoneySaving4U',
    metaDescription:
      'Understand the 52-week savings challenge, see the weekly schedule and calculate the total based on your chosen contribution pattern.',
    canonicalUrl: `${SITE_URL}/52-week-savings-challenge/`,
    robots: 'index,follow',
    h1: '52-Week Savings Challenge',
    language: 'en',
    ogType: 'website',
    ogTitle: '52-Week Savings Challenge | MoneySaving4U',
    ogDescription:
      'Understand the 52-week savings challenge, see the weekly schedule and calculate the total based on your chosen contribution pattern.',
    schemaType: ['BreadcrumbList'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Savings Challenges', path: '/savings-challenges/' },
      { name: '52-Week Savings Challenge', path: '/52-week-savings-challenge/' },
    ],
    lastmod: '2027-01-01',
  },
  {
    path: '/daily-savings-challenge/',
    isPublished: true,
    isIndexable: true,
    title: 'Daily Savings Challenge | MoneySaving4U',
    metaDescription:
      'Explore a daily savings challenge, understand the saving schedule and track each contribution towards your chosen target.',
    canonicalUrl: `${SITE_URL}/daily-savings-challenge/`,
    robots: 'index,follow',
    h1: 'Daily Savings Challenge',
    language: 'en',
    ogType: 'website',
    ogTitle: 'Daily Savings Challenge | MoneySaving4U',
    ogDescription:
      'Explore a daily savings challenge, understand the saving schedule and track each contribution towards your chosen target.',
    schemaType: ['BreadcrumbList'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Savings Challenges', path: '/savings-challenges/' },
      { name: 'Daily Savings Challenge', path: '/daily-savings-challenge/' },
    ],
    lastmod: '2027-01-01',
  },
  {
    path: '/savings-goal-tracker/',
    isPublished: true,
    isIndexable: true,
    title: 'Savings Goal Tracker | Track Your Savings Progress',
    metaDescription:
      'Set a savings target, monitor contributions and review progress towards your goal with the MoneySaving4U savings tracker.',
    canonicalUrl: `${SITE_URL}/savings-goal-tracker/`,
    robots: 'index,follow',
    h1: 'Savings Goal Tracker',
    language: 'en',
    ogType: 'website',
    ogTitle: 'Savings Goal Tracker | Track Your Savings Progress',
    ogDescription:
      'Set a savings target, monitor contributions and review progress towards your goal with the MoneySaving4U savings tracker.',
    schemaType: ['BreadcrumbList'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Savings Goal Tracker', path: '/savings-goal-tracker/' },
    ],
    lastmod: '2027-01-01',
  },
  {
    path: '/privacy-policy/',
    isPublished: true,
    isIndexable: true,
    title: 'Privacy Policy | MoneySaving4U',
    metaDescription:
      'Read how MoneySaving4U collects, uses, stores and protects personal information when you use the website.',
    canonicalUrl: `${SITE_URL}/privacy-policy/`,
    robots: 'index,follow',
    h1: 'Privacy Policy',
    language: 'en',
    ogType: 'website',
    ogTitle: 'Privacy Policy | MoneySaving4U',
    ogDescription:
      'Read how MoneySaving4U collects, uses, stores and protects personal information when you use the website.',
    schemaType: ['BreadcrumbList'],
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy-policy/' },
    ],
    lastmod: '2027-01-01',
  },
  {
    path: '/login/',
    isPublished: true,
    isIndexable: false,
    title: 'Sign In | MoneySaving4U',
    metaDescription:
      'Sign in to MoneySaving4U with Gmail to track your savings challenges, couple goals, streaks, and 10 PM IST email reminders.',
    canonicalUrl: `${SITE_URL}/login/`,
    robots: 'noindex, nofollow',
    h1: 'Sign in with Gmail',
    language: 'en',
    ogType: 'website',
    ogTitle: 'Sign In | MoneySaving4U',
    ogDescription:
      'Sign in to MoneySaving4U with Gmail to track your savings challenges, couple goals, streaks, and 10 PM IST email reminders.',
  },
  {
    path: '/dashboard/',
    isPublished: true,
    isIndexable: false,
    title: 'Savings Dashboard | MoneySaving4U',
    metaDescription:
      'Manage your active savings challenges, couple saving plans, past history, streaks, and 10 PM IST email reminders on MoneySaving4U.',
    canonicalUrl: `${SITE_URL}/dashboard/`,
    robots: 'noindex, nofollow',
    h1: 'Savings Dashboard',
    language: 'en',
    ogType: 'website',
    ogTitle: 'Savings Dashboard | MoneySaving4U',
    ogDescription:
      'Manage your active savings challenges, couple saving plans, past history, streaks, and 10 PM IST email reminders on MoneySaving4U.',
    schemaType: [],
    breadcrumbs: [],
  },
];

export const NOT_FOUND_SEO = {
  path: '/404.html',
  isPublished: false,
  isIndexable: false,
  title: 'Page Not Found (404) | MoneySaving4U',
  metaDescription: 'The requested page could not be found on MoneySaving4U.',
  canonicalUrl: null,
  robots: 'noindex, nofollow',
  h1: 'Page Not Found',
  language: 'en',
  ogType: 'website',
  ogTitle: 'Page Not Found (404) | MoneySaving4U',
  ogDescription: 'The requested page could not be found on MoneySaving4U.',
  schemaType: [],
  breadcrumbs: [],
};

export function normalizeRoutePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  const clean = pathname.split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return clean.endsWith('/') ? clean : `${clean}/`;
}

export function getSeoForPath(pathname) {
  const normalized = normalizeRoutePath(pathname);
  const match = SEO_PAGES.find((page) => page.path === normalized && page.isPublished);
  return match || NOT_FOUND_SEO;
}

export function getIndexableRoutes() {
  return SEO_PAGES.filter((page) => page.isPublished && page.isIndexable);
}

function escapeHtmlAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildJsonLdForSeo(seo) {
  if (!seo || !seo.isPublished || !seo.isIndexable || !Array.isArray(seo.schemaType) || seo.schemaType.length === 0) {
    return null;
  }

  if (seo.path === '/' && seo.schemaType.includes('Organization') && seo.schemaType.includes('WebSite')) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          description: 'A platform for savings challenges and tracking savings goals.',
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: SITE_NAME,
          publisher: {
            '@id': `${SITE_URL}/#organization`,
          },
          inLanguage: seo.language || 'en',
        },
      ],
    };
  }

  if (seo.schemaType.includes('BreadcrumbList') && Array.isArray(seo.breadcrumbs) && seo.breadcrumbs.length > 0) {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: seo.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: `${SITE_URL}${crumb.path}`,
      })),
    };
  }

  return null;
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function renderSeoHeadTags(seo) {
  const lines = [
    `<title>${escapeHtmlText(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(seo.metaDescription)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots || 'index,follow')}" />`,
  ];

  if (seo.canonicalUrl) {
    lines.push(`<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" />`);
  }

  lines.push(
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType || 'website')}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(SITE_NAME)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.ogTitle || seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(
      seo.ogDescription || seo.metaDescription
    )}" />`
  );

  if (seo.canonicalUrl) {
    lines.push(`<meta property="og:url" content="${escapeHtmlAttr(seo.canonicalUrl)}" />`);
  }

  lines.push(`<meta name="twitter:card" content="summary_large_image" />`);

  const jsonLd = buildJsonLdForSeo(seo);
  if (jsonLd) {
    lines.push(`<script id="ms4u-jsonld" type="application/ld+json">${serializeJsonLd(jsonLd)}</script>`);
  }

  return lines.join('\n    ');
}
