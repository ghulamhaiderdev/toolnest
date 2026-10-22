import { Link, useParams } from 'react-router-dom';
import { CATEGORIES, getCategory, getToolsByCategory } from '@toolnest/shared';
import { ToolCard } from '@/components/tools/ToolCard';
import { useSeo } from '@/lib/seo';
import NotFound from './NotFound';

export default function Category() {
  const { id = '' } = useParams();
  const category = getCategory(id);
  useSeo({
    title: category ? `${category.name} – Free Online Tools | ToolNest` : 'Page not found | ToolNest',
    description: category ? `${category.description} Free tools that run in your browser.` : 'This page could not be found.',
    path: `/category/${id}`,
    noindex: !category,
  });
  if (!category) return <NotFound />;
  const tools = getToolsByCategory(category.id);
  return (
    <div className="container-page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
        <Link to="/" className="hover:text-brand">Home</Link> / <Link to="/tools" className="hover:text-brand">Tools</Link> / <span className="font-semibold text-ink">{category.name}</span>
      </nav>
      <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{category.name}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-muted">{category.description}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      <div className="mt-12">
        <h2 className="mb-3 text-lg font-bold text-ink">Other categories</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.id !== category.id).map((c) => (
            <Link key={c.id} to={`/category/${c.id}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-brand hover:text-brand">
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
