import { Link, useSearchParams } from 'react-router-dom';
import { CATEGORIES, STATIC_PAGES, TOOLS, searchTools } from '@toolnest/shared';
import { Icon } from '@/components/ui/Icon';
import { ToolCard } from '@/components/tools/ToolCard';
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
      'inline-flex min-h-[40px] items-center rounded-full border px-4 text-sm font-semibold transition-all duration-200',
      active ? 'border-brand bg-brand text-on-brand shadow-[0_6px_16px_-8px_rgb(var(--brand)/.9)]' : 'border-line bg-surface text-ink shadow-sm hover:-translate-y-0.5 hover:border-brand/50 hover:bg-brand-soft hover:text-brand',
    );

  return (
    <div className="container-page py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted"><Link to="/" className="transition-colors hover:text-brand">Home</Link> / <span className="font-semibold text-ink">All tools</span></nav>
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-[#171e18] p-6 text-white shadow-pop sm:p-9">
        <div className="workbench-grid absolute inset-0 opacity-55" aria-hidden="true" />
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#d6f36b]/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#d6f36b]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d6f36b]" /> Your everyday workbench
          </p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Find your next useful tool.</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">{TOOLS.length} free tools. Search by task or pick a category—no account needed.</p>
          <div role="search" className="mt-6 max-w-2xl">
            <label htmlFor="tool-search" className="sr-only">Search tools</label>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white p-1.5 shadow-xl transition-shadow focus-within:ring-2 focus-within:ring-[#d6f36b]/60">
              <Icon name="search" size={19} className="ml-3 shrink-0 text-[#7c847a]" />
              <input
                id="tool-search"
                type="search"
                value={q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="What do you need to get done?"
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-[#1b1f1b] outline-none placeholder:text-[#8f958c]"
              />
              <span className="hidden rounded-xl bg-brand px-4 py-3 text-xs font-bold text-on-brand sm:inline-flex">{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button type="button" aria-pressed={cat === ''} className={chip(cat === '')} onClick={() => update({ cat: '' })}>All ({TOOLS.length})</button>
        {CATEGORIES.map((c) => (
          <button key={c.id} type="button" aria-pressed={cat === c.id} className={chip(cat === c.id)} onClick={() => update({ cat: c.id })}>
            {c.name} ({searchTools('').filter((tool) => tool.category === c.id).length})
          </button>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-2 border-b border-line/80 pb-3">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">The toolbox</p><h2 className="mt-1 text-xl font-extrabold text-ink">Ready when you are</h2></div>
        <p className="text-xs font-semibold text-muted" role="status" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'tool' : 'tools'} found</p>
      </div>

      {filtered.length > 0 ? (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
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
