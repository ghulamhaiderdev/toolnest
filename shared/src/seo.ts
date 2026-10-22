import type { ToolMeta } from './tools';

const trim = (url: string) => url.replace(/\/+$/, '');

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[], siteUrl: string): object | null {
  const base = trim(siteUrl);
  if (!base) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${base}${c.path}`,
    })),
  };
}

/** Structured data that is true for every tool page: a free web application and its visible FAQs. */
export function toolJsonLd(tool: ToolMeta, siteUrl: string): object[] {
  const base = trim(siteUrl);
  const app: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.metaDescription,
    applicationCategory: tool.category === 'calculators' ? 'FinanceApplication' : 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires a modern web browser with JavaScript enabled.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  if (base) app.url = `${base}/tools/${tool.slug}`;

  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: tool.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const out: object[] = [app, faq];
  const crumbs = breadcrumbJsonLd(
    [
      { name: 'Home', path: '/' },
      { name: 'Tools', path: '/tools' },
      { name: tool.name, path: `/tools/${tool.slug}` },
    ],
    siteUrl,
  );
  if (crumbs) out.push(crumbs);
  return out;
}

export function websiteJsonLd(siteUrl: string): object | null {
  const base = trim(siteUrl);
  if (!base) return null;
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: 'ToolNest', url: base };
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
