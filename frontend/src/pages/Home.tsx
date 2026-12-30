import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, STATIC_PAGES, TOOLS, getTool, getToolsByCategory, websiteJsonLd } from '@toolnest/shared';
import { Icon } from '@/components/ui/Icon';
import { ToolCard } from '@/components/tools/ToolCard';
import { AdSlot } from '@/components/tools/AdSlot';
import { SITE } from '@/config/site';
import { useSeo } from '@/lib/seo';

const CATEGORY_ICON: Record<string, string> = { developer: 'code', 'image-pdf': 'image', calculators: 'percent', 'text-utilities': 'text', 'ai-tools': 'sparkles' };

export default function Home() {
  const page = STATIC_PAGES[0];
  const site = websiteJsonLd(SITE.url);
  useSeo({ title: page.title, description: page.description, path: '/', jsonLd: site ? [site] : undefined });
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const submit = (event: FormEvent) => {
    event.preventDefault();
    navigate(q.trim() ? `/tools?q=${encodeURIComponent(q.trim())}` : '/tools');
  };

  const popular = ['system-information-checker', 'json-formatter', 'image-compressor']
    .map((slug) => getTool(slug)).filter((tool) => tool !== undefined);

  return (
    <div className="container-page pb-16">
      <section className="relative isolate mt-5 overflow-hidden rounded-[2rem] bg-[#171e18] text-white shadow-pop sm:mt-8 sm:rounded-[2.5rem]">
        <div className="workbench-grid absolute inset-0 opacity-80" aria-hidden="true" />
        <div className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-[#d6f36b]/10 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-40 left-[36%] h-80 w-80 rounded-full bg-brand/20 blur-3xl" aria-hidden="true" />
        <div className="relative grid items-center gap-10 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.1fr_.9fr] lg:gap-12 lg:px-14 lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#d6f36b]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d6f36b]" />
              29 little tools · zero sign-ups
            </p>
            <h1 className="mt-6 max-w-2xl text-4xl font-extrabold leading-[1.03] tracking-[-0.055em] sm:text-5xl lg:text-[64px]">
              Less busywork.
              <span className="mt-1 block text-[#d6f36b]">More done.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-white/65 sm:text-lg">
              A neat little workbench for everyday jobs. Fix a JSON file, resize a photo, estimate a tax bill—then get on with your day.
            </p>
            <form onSubmit={submit} role="search" className="mt-7 flex max-w-xl flex-wrap gap-2 rounded-2xl border border-white/10 bg-white p-1.5 shadow-2xl sm:flex-nowrap">
              <label htmlFor="home-search" className="sr-only">Search tools</label>
              <Icon name="search" size={19} className="ml-3 shrink-0 self-center text-[#7c847a]" />
              <input
                id="home-search"
                type="search"
                value={q}
                onChange={(event) => setQ(event.target.value)}
                placeholder="What do you need to get done?"
                className="h-12 min-w-0 flex-1 bg-transparent text-sm text-[#1b1f1b] outline-none placeholder:text-[#8f958c]"
              />
              <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-on-brand transition hover:bg-brand-strong sm:w-auto sm:px-5">
                Find a tool <Icon name="arrow" size={15} />
              </button>
            </form>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="mr-1 font-semibold text-white/45">Try:</span>
              {popular.map((tool) => <Link key={tool.slug} to={`/tools/${tool.slug}`} className="rounded-full border border-white/15 px-3 py-1.5 font-medium text-white/70 transition hover:border-[#d6f36b]/60 hover:text-[#d6f36b]">{tool.name.replace(' & Validator', '')}</Link>)}
            </div>
          </div>

          <aside className="relative mx-auto w-full max-w-md pt-8 sm:pt-0 lg:ml-auto" aria-label="ToolNest workbench preview">
            <div className="absolute right-0 top-0 rotate-6 rounded-xl bg-[#d6f36b] px-3 py-2 text-[10px] font-black uppercase tracking-[0.16em] text-[#182016] shadow-lg sm:-right-4 sm:-top-5">Your browser. Your files.</div>
            <div className="rounded-[1.75rem] border border-white/15 bg-[#202820]/90 p-4 shadow-2xl backdrop-blur sm:p-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white"><Icon name="json" size={17} /></span><span><span className="block text-xs font-bold">JSON Formatter</span><span className="block text-[10px] text-white/40">Developer · 01</span></span></div>
                <span className="flex items-center gap-1.5 rounded-full bg-[#d6f36b]/10 px-2.5 py-1 text-[10px] font-bold text-[#d6f36b]"><span className="h-1.5 w-1.5 rounded-full bg-[#d6f36b]" /> Ready</span>
              </div>
              <div className="mt-4 rounded-2xl border border-white/8 bg-[#111712] p-4 font-mono text-xs leading-6 text-white/65">
                <div><span className="text-brand">01</span> &nbsp;{`{`}</div>
                <div><span className="text-brand">02</span> &nbsp;&nbsp;"work": <span className="text-[#d6f36b]">"simpler"</span>,</div>
                <div><span className="text-brand">03</span> &nbsp;&nbsp;"files": <span className="text-[#d6f36b]">"stay here"</span></div>
                <div><span className="text-brand">04</span> &nbsp;{`}`}</div>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-[11px] text-white/45">Nothing to install. No account needed.</span>
                <Link to="/tools/json-formatter" className="flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-[#d6f36b] px-3 text-xs font-extrabold text-[#182016] transition hover:bg-[#e6ff84]">Open tool <Icon name="arrow" size={13} /></Link>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">Built for</p><p className="mt-1 text-sm font-bold">Real everyday work</p></div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5"><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/40">Privacy first</p><p className="mt-1 text-sm font-bold">Browser-side by default</p></div>
            </div>
          </aside>
        </div>
      </section>

      <section className="pt-12 sm:pt-16" aria-labelledby="region-guides-h">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Made for your context</p><h2 id="region-guides-h" className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">Local know-how, built in.</h2></div>
          <span className="text-xs font-semibold text-muted">PKR to EUR · one workbench</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Link to="/pakistan" className="interactive-card group relative rounded-3xl border border-line/80 bg-surface/90 p-6 hover:border-brand/40 hover:shadow-card">
            <span className="absolute -right-4 -top-8 text-8xl font-black tracking-tighter text-brand/[0.07]" aria-hidden="true">PK</span>
            <span className="relative text-xs font-bold uppercase tracking-[0.16em] text-brand">Pakistan</span><h3 className="relative mt-2 text-xl font-extrabold text-ink">Tools with local context</h3>
            <p className="relative mt-2 max-w-md text-sm leading-6 text-muted">PKR salary tax estimates, electricity bills, Urdu-friendly text tools and practical file utilities.</p>
            <span className="relative mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand">Explore Pakistan tools <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" /></span>
          </Link>
          <Link to="/europe" className="interactive-card group relative rounded-3xl border border-line/80 bg-surface/90 p-6 hover:border-brand/40 hover:shadow-card">
            <span className="absolute -right-3 -top-8 text-8xl font-black tracking-tighter text-[#9fc843]/[0.13]" aria-hidden="true">EU</span>
            <span className="relative text-xs font-bold uppercase tracking-[0.16em] text-brand">Europe</span><h3 className="relative mt-2 text-xl font-extrabold text-ink">Useful across borders</h3>
            <p className="relative mt-2 max-w-md text-sm leading-6 text-muted">EU VAT estimates, cross-border invoice drafts and private document tools that run on your device.</p>
            <span className="relative mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand">Explore Europe tools <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" /></span>
          </Link>
        </div>
      </section>

      <section className="pt-12 sm:pt-16" aria-labelledby="cats-h">
        <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Pick your corner</p><h2 id="cats-h" className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">Five ways to get unstuck.</h2></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category, index) => <Link key={category.id} to={`/category/${category.id}`} className="interactive-card group flex min-h-[112px] items-center gap-3 rounded-2xl border border-line/80 bg-surface/85 px-4 py-4 hover:border-brand/40 hover:shadow-card">
            <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-all duration-200 group-hover:rotate-[-5deg] group-hover:bg-brand group-hover:text-on-brand"><Icon name={CATEGORY_ICON[category.id] ?? 'info'} size={20} /></span>
            <span className="relative z-10 min-w-0 flex-1"><span className="block text-sm font-bold text-ink">{category.name}</span><span className="mt-1 block text-xs text-muted">{getToolsByCategory(category.id).length} useful tools</span></span>
            <span className="relative z-10 self-start font-mono text-[10px] text-muted/70">0{index + 1}</span>
          </Link>)}
        </div>
      </section>

      <section className="pt-12 sm:pt-16" aria-labelledby="tools-h">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Open the toolbox</p><h2 id="tools-h" className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">Small jobs, sorted.</h2></div>
          <Link to="/tools" className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-bold text-ink transition hover:border-brand/40 hover:text-brand">Browse all {TOOLS.length} <Icon name="arrow" size={15} /></Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => <ToolCard key={tool.slug} tool={tool} />)}
        </div>
      </section>

      <div className="mt-10"><AdSlot /></div>

      <section className="pt-12 sm:pt-16" aria-labelledby="why-h">
        <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">No fuss, just useful</p><h2 id="why-h" className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">Good tools should get out of your way.</h2></div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Private by design', 'Image and PDF tools run on your device. Your files are not uploaded.', 'shield'],
            ['Easy to follow', 'Examples and helpful FAQs make every tool easier to use.', 'info'],
            ['Built for real life', 'Regional context for Pakistan and Europe, without the clutter.', 'globe'],
          ].map(([title, body, icon]) => <div key={title} className="interactive-card rounded-3xl border border-line/80 bg-surface/80 p-5 hover:border-brand/40 hover:shadow-card"><span className="relative z-10 flex h-10 w-10 items-center justify-center rounded-xl bg-sunken text-brand"><Icon name={icon} size={19} /></span><h3 className="relative z-10 mt-4 font-bold text-ink">{title}</h3><p className="relative z-10 mt-2 text-sm leading-6 text-muted">{body}</p></div>)}
        </div>
      </section>
    </div>
  );
}
