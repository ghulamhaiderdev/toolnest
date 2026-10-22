import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, STATIC_PAGES, TOOLS, searchTools } from '@toolnest/shared';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import { useSeo } from '@/lib/seo';

export default function Tools() {
  const page = STATIC_PAGES[1];
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? '';
  const filtered = searchTools(q).filter((t) => !cat || t.category === cat);

  useSeo({ title: page.title, description: page.description, path: '/tools', noindex: q !== '' || cat !== '' });

  const update = (next: { q?: string; cat?: string }) => {
    const p = new URLSearchParams(params);
    if (next.q !== undefined) {
      if (next.q) p.set('q', next.q);
      else p.delete('q');
    }
    if (next.cat !== undefined) {
      if (next.cat) p.set('cat', next.cat);
      else p.delete('cat');
    }
    setParams(p, { replace: true });
  };

  const chip = (active: boolean) =>
    cn(
      'inline-flex min-h-[40px] items-center rounded-full border px-4 text-sm font-semibold transition-colors',
      active ? 'border-brand bg-brand text-on-brand' : 'border-line bg-surface text-ink hover:border-brand hover:text-brand',
    );

  return (
    <div className="container-page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-3 text-xs text-muted"><Link to="/" className="hover:text-brand">Home</Link> / <span className="font-semibold text-ink">All tools</span></nav>
      <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">All tools</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{TOOLS.length} free tools. Search or pick a category.</p>

      <div role="search" className="mt-7 max-w-xl">
        <label htmlFor="tool-search" className="sr-only">Search tools</label>
        <div className="relative">
          <Icon name="search" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="tool-search"
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search tools"
            className="h-12 w-full rounded-xl border border-line bg-surface pl-11 pr-4 text-base text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
          />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button type="button" aria-pressed={cat === ''} className={chip(cat === '')} onClick={() => update({ cat: '' })}>All ({TOOLS.length})</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} className={chip(cat === c.id)} onClick={() => update({ cat: c.id })}>
            {c.name} ({searchTools('').filter((tool) => tool.category === c.id).length})
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-muted" role="status" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? 'tool' : 'tools'} found
      </p>

      {filtered.length > 0 ? (
        <div className="mt-6 max-w-5xl space-y-2.5">
          {filtered.map((tool) => {
            const category = CATEGORIES.find((item) => item.id === tool.category)?.name ?? '';
            return <Link key={tool.slug} to={`/tools/${tool.slug}`} className="group flex min-h-[68px] items-center gap-4 rounded-2xl border border-line bg-surface px-4 py-3 transition hover:border-brand/50 hover:shadow-card sm:px-5">
              <span className="flex-1"><span className="block text-sm font-bold text-ink">{tool.name}</span><span className="mt-1 block text-xs text-muted">{tool.short}</span></span>
              <span className="hidden rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-brand sm:inline-flex">{category}</span>
              <Icon name="arrow" size={17} className="shrink-0 -rotate-45 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>;
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-sunken p-10 text-center">
          <p className="text-lg font-semibold text-ink">No tools match your search.</p>
          <p className="mt-2 text-muted">Try a shorter word, or <Link to="/contact" className="font-semibold text-brand underline">tell us what you need</Link>.</p>
        </div>
      )}
    </div>
  );
}
