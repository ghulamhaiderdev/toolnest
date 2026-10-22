import { Link, useLocation } from 'react-router-dom';
import { getRegionPage, getTool } from '@toolnest/shared';
import { SITE } from '@/config/site';
import { ToolCard } from '@/components/tools/ToolCard';
import { useSeo } from '@/lib/seo';
import NotFound from './NotFound';

export default function Region() {
  const { pathname } = useLocation();
  const page = getRegionPage(pathname);
  const jsonLd = page && SITE.url ? [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: page.title,
      description: page.description, url: `${SITE.url}${page.path}`,
      mainEntity: { '@type': 'ItemList', itemListElement: page.sections.flatMap((section) => section.toolSlugs).filter((slug, index, all) => all.indexOf(slug) === index).map((slug, index) => {
        const tool = getTool(slug);
        return { '@type': 'ListItem', position: index + 1, name: tool?.name ?? slug, url: `${SITE.url}/tools/${slug}` };
      }) },
    },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url },
      { '@type': 'ListItem', position: 2, name: page.audience, item: `${SITE.url}${page.path}` },
    ] },
  ] : undefined;

  useSeo({ title: page?.title ?? 'Page not found | ToolNest', description: page?.description ?? 'This page could not be found.', path: pathname, noindex: !page, jsonLd });
  if (!page) return <NotFound />;

  return <article className="container-page py-10 sm:py-14">
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted"><Link to="/" className="hover:text-brand">Home</Link> / <span aria-current="page" className="font-semibold text-ink">Tools for {page.audience}</span></nav>
    <header className="max-w-3xl"><h1 className="text-3xl font-extrabold text-ink sm:text-4xl">Tools for {page.audience}</h1><p className="mt-3 text-lg leading-8 text-muted">{page.intro}</p></header>
    <div className="mt-8 max-w-4xl space-y-10">{page.sections.map((section) => {
      const tools = section.toolSlugs.map((slug) => getTool(slug)).filter((tool) => tool !== undefined);
      return <section key={section.heading}><h2 className="text-2xl font-bold text-ink">{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph} className="mt-3 leading-7 text-muted">{paragraph}</p>)}<div className="mt-4 grid gap-3 sm:grid-cols-2">{tools.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}</div></section>;
    })}</div>
    <section className="mt-10 max-w-4xl"><h2 className="mb-4 text-2xl font-bold text-ink">Questions people ask</h2><div className="space-y-3">{page.faqs.map((faq) => <details key={faq.q} className="rounded-xl border border-line bg-surface p-4"><summary className="cursor-pointer font-semibold text-ink">{faq.q}</summary><p className="mt-3 leading-7 text-muted">{faq.a}</p></details>)}</div></section>
    <section className="mt-8 max-w-4xl rounded-2xl border border-line bg-surface p-5"><h2 className="font-bold text-ink">Official references</h2><ul className="mt-3 flex flex-col gap-2">{page.references.map((reference) => <li key={reference.url}><a className="text-sm font-semibold text-brand underline underline-offset-2" href={reference.url} target="_blank" rel="noopener noreferrer">{reference.label}</a></li>)}</ul></section>
    <p className="mt-8 text-sm text-muted">Browse <Link className="font-semibold text-brand underline underline-offset-2" to="/tools">all free online tools</Link> or <Link className="font-semibold text-brand underline underline-offset-2" to={page.path === '/europe' ? '/pakistan' : '/europe'}>view tools for {page.path === '/europe' ? 'Pakistan' : 'Europe'}</Link>.</p>
  </article>;
}
