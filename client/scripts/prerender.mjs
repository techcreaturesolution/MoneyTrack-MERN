import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  buildJsonLdForSeo,
  getIndexableRoutes,
  getSeoForPath,
  NOT_FOUND_SEO,
  renderSeoHeadTags,
  SITE_URL,
} from '../src/seo/pages.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '..');
const distDir = path.join(clientRoot, 'dist');
const ssrDir = path.join(clientRoot, 'dist-ssr');

function injectPage(template, { html, seo }) {
  const headTags = renderSeoHeadTags(seo);
  let output = template.replace(
    /<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/,
    `<!--seo-head-start-->\n    ${headTags}\n    <!--seo-head-end-->`
  );
  output = output.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  return output;
}

function buildSitemapXml(routes) {
  const urls = routes.map((route) => {
    const loc = `${SITE_URL}${route.path}`;
    const lastmodTag = route.lastmod ? `\n    <lastmod>${route.lastmod}</lastmod>` : '';
    return `  <url>\n    <loc>${loc}</loc>${lastmodTag}\n  </url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

function extractJsonLdBlocks(html) {
  const regex = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  const blocks = [];
  let match;
  while ((match = regex.exec(html)) !== null) {
    blocks.push(match[1]);
  }
  return blocks;
}

function assertNoForbiddenSchemaKeys(obj, routePath) {
  const forbiddenKeys = new Set(['logo', 'sameAs', 'aggregateRating', 'review', 'offers']);
  const forbiddenTypes = new Set(['FAQPage', 'SoftwareApplication']);

  function walk(node) {
    if (Array.isArray(node)) {
      for (const item of node) walk(item);
      return;
    }
    if (!node || typeof node !== 'object') return;
    if (forbiddenTypes.has(node['@type'])) {
      throw new Error(`Forbidden schema @type "${node['@type']}" on ${routePath}`);
    }
    for (const [k, v] of Object.entries(node)) {
      if (forbiddenKeys.has(k)) {
        throw new Error(`Forbidden schema property "${k}" on ${routePath}`);
      }
      walk(v);
    }
  }
  walk(obj);
}

function validateJsonLdForRoute(fullHtml, route, validCanonicals) {
  const blocks = extractJsonLdBlocks(fullHtml);
  if (blocks.length !== 1) {
    throw new Error(`Expected 1 JSON-LD block on ${route.path}, found ${blocks.length}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(blocks[0]);
  } catch (err) {
    throw new Error(`Invalid JSON-LD on ${route.path}: ${err.message}`);
  }

  assertNoForbiddenSchemaKeys(parsed, route.path);

  const canonicalMatch = fullHtml.match(/<link rel="canonical" href="([^"]+)"/);
  const htmlCanonical = canonicalMatch ? canonicalMatch[1] : null;
  if (htmlCanonical !== route.canonicalUrl) {
    throw new Error(`Canonical mismatch on ${route.path}: ${htmlCanonical} !== ${route.canonicalUrl}`);
  }

  if (route.path === '/') {
    const graph = parsed['@graph'];
    if (!Array.isArray(graph) || graph.length !== 2) {
      throw new Error('Homepage JSON-LD must contain @graph with Organization and WebSite');
    }
    const org = graph.find((n) => n['@type'] === 'Organization');
    const site = graph.find((n) => n['@type'] === 'WebSite');
    if (!org || !site) {
      throw new Error('Homepage JSON-LD missing Organization or WebSite');
    }
    if (org.url !== htmlCanonical || site.url !== htmlCanonical) {
      throw new Error('Homepage Organization/WebSite url must match canonical');
    }
    return;
  }

  if (parsed['@type'] !== 'BreadcrumbList') {
    throw new Error(`Expected BreadcrumbList on ${route.path}, got ${parsed['@type']}`);
  }
  const items = parsed.itemListElement;
  if (!Array.isArray(items) || items.length < 2) {
    throw new Error(`BreadcrumbList on ${route.path} must have at least 2 items`);
  }

  const navMatch = fullHtml.match(/<nav aria-label="Breadcrumb"[\s\S]*?<\/nav>/);
  if (!navMatch) {
    throw new Error(`Missing visible <nav aria-label="Breadcrumb"> on ${route.path}`);
  }
  const navHtml = navMatch[0];

  items.forEach((item, idx) => {
    if (item.position !== idx + 1) {
      throw new Error(`BreadcrumbList position mismatch on ${route.path}`);
    }
    if (!validCanonicals.has(item.item)) {
      throw new Error(`Breadcrumb item URL "${item.item}" on ${route.path} is not a valid canonical`);
    }
    if (!navHtml.includes(item.name)) {
      throw new Error(`Visible breadcrumb on ${route.path} missing "${item.name}"`);
    }
  });

  if (items[items.length - 1].item !== htmlCanonical) {
    throw new Error(`Last breadcrumb item on ${route.path} must match canonical ${htmlCanonical}`);
  }
}

async function run() {
  const templatePath = path.join(distDir, 'index.html');
  const template = fs.readFileSync(templatePath, 'utf8');

  const ssrEntryUrl = pathToFileURL(path.join(ssrDir, 'entry-server.js')).href;
  const { render } = await import(ssrEntryUrl);

  const indexableRoutes = getIndexableRoutes();
  const validCanonicals = new Set(indexableRoutes.map((r) => r.canonicalUrl));

  // 1. Emit clean private SPA shell (noindex, zero schema) for /login/ and /dashboard/ rewrites
  const appShellHtml = injectPage(template, {
    html: '',
    seo: {
      title: 'MoneySaving4U',
      metaDescription: 'MoneySaving4U savings challenge workspace.',
      robots: 'noindex, nofollow',
      canonicalUrl: null,
      ogType: 'website',
      ogTitle: 'MoneySaving4U',
      ogDescription: 'MoneySaving4U savings challenge workspace.',
    },
  });
  if (extractJsonLdBlocks(appShellHtml).length !== 0) {
    throw new Error('app.html must not contain JSON-LD schema');
  }
  fs.writeFileSync(path.join(distDir, 'app.html'), appShellHtml, 'utf8');

  // Verify /login/ and /dashboard/ produce zero JSON-LD schema
  for (const privatePath of ['/login/', '/dashboard/']) {
    if (buildJsonLdForSeo(getSeoForPath(privatePath)) !== null) {
      throw new Error(`Private route ${privatePath} must not emit JSON-LD`);
    }
  }

  // 2. Prerender each published indexable route and validate SEO + JSON-LD invariants
  const seenTitles = new Set();
  const seenDescriptions = new Set();

  for (const route of indexableRoutes) {
    const rendered = render(route.path);
    const fullHtml = injectPage(template, rendered);
    const outFile =
      route.path === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.path.replace(/^\/|\/$/g, ''), 'index.html');
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, fullHtml, 'utf8');

    const h1Matches = rendered.html.match(/<h1[\s>]/g) || [];
    if (h1Matches.length !== 1) {
      throw new Error(`Expected exactly 1 <h1> on ${route.path}, found ${h1Matches.length}`);
    }
    if (seenTitles.has(route.title)) {
      throw new Error(`Duplicate title detected: ${route.title}`);
    }
    if (seenDescriptions.has(route.metaDescription)) {
      throw new Error(`Duplicate meta description detected on ${route.path}`);
    }
    seenTitles.add(route.title);
    seenDescriptions.add(route.metaDescription);

    validateJsonLdForRoute(fullHtml, route, validCanonicals);

    console.log(`[prerender] Wrote ${path.relative(distDir, outFile)}`);
  }

  // 3. Prerender 404.html (noindex, no canonical, zero schema)
  const rendered404 = render('/404-not-found');
  const html404 = injectPage(template, {
    html: rendered404.html,
    seo: NOT_FOUND_SEO,
  });
  if (extractJsonLdBlocks(html404).length !== 0) {
    throw new Error('404.html must not contain JSON-LD schema');
  }
  fs.writeFileSync(path.join(distDir, '404.html'), html404, 'utf8');
  console.log('[prerender] Wrote 404.html');

  // 4. Generate sitemap.xml strictly from published + indexable routes
  const hasNoindexLeak = indexableRoutes.some((r) => (r.robots || '').includes('noindex'));
  if (hasNoindexLeak) {
    throw new Error('Sitemap generation aborted: noindex route leaked into indexableRoutes.');
  }
  const sitemapXml = buildSitemapXml(indexableRoutes);
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');
  console.log(`[prerender] Wrote sitemap.xml (${indexableRoutes.length} URLs)`);

  // 5. Clean up temporary SSR bundle
  fs.rmSync(ssrDir, { recursive: true, force: true });
}

run().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
