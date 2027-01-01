import { useEffect } from 'react';
import { buildJsonLdForSeo, SITE_NAME } from '../seo/pages';

const JSONLD_SCRIPT_ID = 'ms4u-jsonld';

function upsertMeta(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (link) link.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function syncJsonLd(jsonLd) {
  const existingScripts = Array.from(
    document.head.querySelectorAll('script[type="application/ld+json"]')
  );

  if (!jsonLd) {
    for (const el of existingScripts) el.remove();
    return;
  }

  let primary = existingScripts.find((el) => el.id === JSONLD_SCRIPT_ID) || existingScripts[0];
  for (const el of existingScripts) {
    if (el !== primary) el.remove();
  }

  if (!primary) {
    primary = document.createElement('script');
    primary.type = 'application/ld+json';
    document.head.appendChild(primary);
  }
  primary.id = JSONLD_SCRIPT_ID;
  primary.textContent = JSON.stringify(jsonLd);
}

export default function SeoHead({ seo }) {
  useEffect(() => {
    if (!seo) return;
    document.title = seo.title;
    document.documentElement.lang = seo.language || 'en';
    upsertMeta('name', 'description', seo.metaDescription);
    upsertMeta('name', 'robots', seo.robots || 'index,follow');
    upsertCanonical(seo.canonicalUrl);
    upsertMeta('property', 'og:type', seo.ogType || 'website');
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:title', seo.ogTitle || seo.title);
    upsertMeta('property', 'og:description', seo.ogDescription || seo.metaDescription);
    upsertMeta('property', 'og:url', seo.canonicalUrl || '');
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    syncJsonLd(buildJsonLdForSeo(seo));
  }, [seo]);

  return null;
}
