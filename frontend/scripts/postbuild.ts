/**
 * Runs after `vite build`. For every public route it writes a copy of the built index.html with that
 * page's own <title>, description, canonical URL, Open Graph tags, JSON-LD and a plain-HTML version of the
 * main content (so crawlers and slow phones see real text before JavaScript runs).
 * It also writes sitemap.xml and robots.txt, and a 404.html with a noindex tag.
 *
 * VITE_SITE_URL is required for canonical URLs and the sitemap. If it is empty, those are skipped
 * (we never invent a domain).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadEnv } from 'vite';
import {
  CATEGORIES,
  STATIC_PAGES,
  TOOLS,
  escapeHtml as esc,
  toolJsonLd,
  websiteJsonLd,
  REGION_PAGES,
} from '@toolnest/shared';

const env = loadEnv('production', process.cwd(), 'VITE_');
const siteUrl = (env.VITE_SITE_URL ?? '').replace(/\/+$/, '');
const dist = join(process.cwd(), 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');

interface Page {
  path: string;
  title: string;
  description: string;
  body: string;
  jsonLd?: object[];
  noindex?: boolean;
}

const links = (items: Array<{ href: string; label: string }>) =>
  `<ul>${items.map((i) => `<li><a href="${i.href}">${esc(i.label)}</a></li>`).join('')}</ul>`;

const toolLinks = links(TOOLS.map((t) => ({ href: `/tools/${t.slug}`, label: t.name })));
const regionLinks = links(REGION_PAGES.map((region) => ({ href: region.path, label: `Tools for ${region.audience}` })));

function shell(h1: string, inner: string): string {
  return `<div style="max-width:72rem;margin:0 auto;padding:2rem 1rem;font-family:system-ui,sans-serif"><h1>${esc(h1)}</h1>${inner}</div>`;
}

const pages: Page[] = [];

for (const p of STATIC_PAGES) {
  let body = shell(p.title.split('|')[0].trim(), `<p>${esc(p.description)}</p>`);
  if (p.path === '/' || p.path === '/tools') {
    body = shell(p.path === '/' ? 'Free online tools for everyday work' : 'All tools', `<p>${esc(p.description)}</p>${p.path === '/' ? regionLinks : ''}${toolLinks}`);
  }
  const site = p.path === '/' ? websiteJsonLd(siteUrl) : null;
  const region = REGION_PAGES.find((item) => item.path === p.path);
  let jsonLd = site ? [site] : undefined;
  if (region) {
    const regionalContent = region.sections.map((section) =>
      `<section><h2>${esc(section.heading)}</h2>${section.paragraphs.map((paragraph) => `<p>${esc(paragraph)}</p>`).join('')}${links(section.toolSlugs.map((slug) => ({ href: `/tools/${slug}`, label: TOOLS.find((tool) => tool.slug === slug)?.name ?? slug })))}</section>`,
    ).join('');
    const faqs = `<h2>Questions people ask</h2>${region.faqs.map((faq) => `<h3>${esc(faq.q)}</h3><p>${esc(faq.a)}</p>`).join('')}`;
    const references = `<h2>Official references</h2>${links(region.references.map((reference) => ({ href: reference.url, label: reference.label })))}`;
    body = shell(`Tools for ${region.audience}`, `<p>${esc(region.intro)}</p>${regionalContent}${faqs}${references}${links(REGION_PAGES.filter((other) => other.path !== region.path).map((other) => ({ href: other.path, label: `Tools for ${other.audience}` })))}`);
    jsonLd = siteUrl ? [{
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: region.title,
      description: region.description, url: `${siteUrl}${region.path}`,
      mainEntity: { '@type': 'ItemList', itemListElement: region.sections.flatMap((section) => section.toolSlugs).filter((slug, index, all) => all.indexOf(slug) === index).map((slug, index) => ({
        '@type': 'ListItem', position: index + 1, name: TOOLS.find((tool) => tool.slug === slug)?.name ?? slug, url: `${siteUrl}/tools/${slug}`,
      })) },
    }] : undefined;
  }
  pages.push({ path: p.path, title: p.title, description: p.description, body, jsonLd });
}

for (const c of CATEGORIES) {
  const inCat = TOOLS.filter((t) => t.category === c.id);
  pages.push({
    path: `/category/${c.id}`,
    title: `${c.name} – Free Online Tools | ToolNest`,
    description: `${c.description} Free tools that run in your browser.`,
    body: shell(c.name, `<p>${esc(c.description)}</p>${links(inCat.map((t) => ({ href: `/tools/${t.slug}`, label: t.name })))}`),
  });
}

for (const t of TOOLS) {
  const inner =
    `<p>${esc(t.intro)}</p>` +
    `<h2>How to use it</h2><ol>${t.howTo.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` +
    `<h2>Limitations</h2><ul>${t.limitations.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` +
    `<h2>Frequently asked questions</h2>${t.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}` +
    `<h2>Related tools</h2>${links(t.related.map((slug) => ({ href: `/tools/${slug}`, label: TOOLS.find((x) => x.slug === slug)?.name ?? slug })))}`;
  pages.push({
    path: `/tools/${t.slug}`,
    title: t.metaTitle,
    description: t.metaDescription,
    body: shell(t.name, inner),
    jsonLd: toolJsonLd(t, siteUrl),
  });
}

function render(page: Page): string {
  const url = siteUrl ? `${siteUrl}${page.path}` : '';
  const head = [
    page.noindex ? '<meta name="robots" content="noindex, follow" />' : '',
    url ? `<link rel="canonical" href="${esc(url)}" />` : '',
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="ToolNest" />',
    url ? `<meta property="og:url" content="${esc(url)}" />` : '',
    '<meta name="twitter:card" content="summary" />',
    ...(page.jsonLd ?? []).map((j) => `<script type="application/ld+json" data-toolnest-jsonld>${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ]
    .filter(Boolean)
    .join('\n    ');

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(page.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(page.description)}" />`)
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${page.body}</div>`);
}

function write(file: string, content: string) {
  const full = join(dist, file);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, content);
}

for (const page of pages) {
  write(page.path === '/' ? 'index.html' : `${page.path.slice(1)}/index.html`, render(page));
}
write('404.html', render({ path: '/404', title: 'Page not found | ToolNest', description: 'This page could not be found.', body: shell('Page not found', '<p>This page could not be found.</p><p><a href="/">Back to home</a></p>'), noindex: true }));

if (siteUrl) {
  const urls = pages.map((p) => `  <url><loc>${esc(siteUrl + p.path)}</loc></url>`).join('\n');
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
} else {
  write('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /admin\n');
  console.warn('[postbuild] VITE_SITE_URL is empty: canonical URLs and sitemap.xml were NOT generated. Set it before deploying.');
}

console.log(`[postbuild] wrote ${pages.length} pre-rendered pages + 404.html${siteUrl ? ' + sitemap.xml' : ''}`);
