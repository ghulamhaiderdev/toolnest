import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, STATIC_PAGES, TOOLS, getTool, getToolsByCategory, websiteJsonLd } from '@toolnest/shared';
import { Icon, TOOL_ICONS } from '@/components/ui/Icon';
import { AdSlot } from '@/components/tools/AdSlot';
import { SITE } from '@/config/site';
import { useSeo } from '@/lib/seo';

const CATEGORY_ICON: Record<string, string> = { developer: 'code', 'image-pdf': 'image', calculators: 'percent', 'text-utilities': 'text', 'ai-tools': 'sparkles' };
const TOOL_LABELS: Record<string, string> = {
  'json-formatter': 'JSON Formatter',
  'word-counter': 'Word Counter',
  'compound-interest-calculator': 'Compound Interest',
  'pakistan-salary-tax-calculator': 'Pakistan Salary Tax',
  'image-to-pdf': 'Image to PDF',
};

export default function Home() {
  const page = STATIC_PAGES[0];
  const site = websiteJsonLd(SITE.url);
  useSeo({ title: page.title, description: page.description, path: '/', jsonLd: site ? [site] : undefined });
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? `/tools?q=${encodeURIComponent(q.trim())}` : '/tools');
  };

  const popular = ['json-formatter', 'image-compressor', 'pakistan-salary-tax-calculator']
    .map((slug) => getTool(slug)).filter((tool) => tool !== undefined);

  return (
    <div className="container-page pb-14">
      <section className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:py-16">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-brand/20 bg-brand-soft px-3.5 py-1.5 text-sm font-semibold text-brand-strong">Free · No sign-up · Made for Pakistan and Europe</p>
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] text-ink sm:text-5xl lg:text-[52px]">Free online tools for everyday work</h1>
          <p className="mt-5 max-w-xl text-lg leading-7 text-muted">Estimate Pakistan salary tax, calculate EU VAT, work with PDFs and images, and use practical developer tools. Your files stay on your device.</p>
          <form onSubmit={submit} role="search" className="mt-7 flex max-w-xl gap-2.5">
            <label htmlFor="home-search" className="sr-only">Search tools</label>
            <input id="home-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tools, e.g. JSON, QR, salary tax" className="h-[52px] min-w-0 flex-1 rounded-xl border border-line bg-surface px-4 text-sm text-ink placeholder:text-muted/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
            <button type="submit" className="h-[52px] rounded-xl bg-brand px-6 text-sm font-bold text-on-brand hover:bg-brand-strong">Search</button>
          </form>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs"><span className="mr-1 font-semibold text-muted">Popular:</span>{popular.map((tool) => <Link key={tool.slug} to={`/tools/${tool.slug}`} className="rounded-full border border-line bg-surface px-3.5 py-2 font-medium text-muted hover:border-brand hover:text-brand">{tool.slug === 'pakistan-salary-tax-calculator' ? 'Salary Tax' : tool.name.replace(' & Validator', '')}</Link>)}</div>
        </div>
        <div className="rounded-[20px] bg-[#10231f] p-5 text-[#d7e9e5] shadow-card sm:p-6 lg:mt-8">
          <div className="flex items-center justify-between text-xs font-semibold"><span>JSON Formatter</span><span className="text-[#71d8c5]">Valid JSON</span></div>
          <pre className="mt-4 overflow-x-auto font-mono text-[13px] leading-6">{`{\n  "site": "ToolNest",\n  "tools": ${TOOLS.length},\n  "runsInBrowser": true\n}`}</pre>
          <div className="mt-3 flex gap-2"><span className="rounded-lg bg-brand px-3.5 py-2 text-xs font-bold text-on-brand">Format</span><span className="rounded-lg border border-white/20 px-3.5 py-2 text-xs font-bold">Copy</span></div>
        </div>
      </section>

      <section className="pt-2" aria-labelledby="region-guides-h">
        <h2 id="region-guides-h" className="mb-4 text-2xl font-extrabold text-ink">Tools for your region</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Link to="/pakistan" className="rounded-2xl border border-line bg-surface p-5 transition hover:border-brand/50 hover:shadow-card"><h3 className="font-bold text-ink">For Pakistan</h3><p className="mt-2 text-sm leading-6 text-muted">PKR salary tax estimate based on the cited FBR tax-year slabs, Urdu text counting, loan estimates and file tools.</p><span className="mt-3 inline-block text-sm font-semibold text-brand">Explore Pakistan tools →</span></Link>
          <Link to="/europe" className="rounded-2xl border border-line bg-surface p-5 transition hover:border-brand/50 hover:shadow-card"><h3 className="font-bold text-ink">For Europe</h3><p className="mt-2 text-sm leading-6 text-muted">EU VAT estimates, cross-border invoice drafts, loan calculations and private PDF and image tools.</p><span className="mt-3 inline-block text-sm font-semibold text-brand">Explore Europe tools →</span></Link>
        </div>
      </section>

      <section aria-labelledby="cats-h" className="pt-1">
        <h2 id="cats-h" className="mb-4 text-2xl font-extrabold text-ink">Browse by category</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category) => <Link key={category.id} to={`/category/${category.id}`} className="flex min-h-[56px] items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition hover:border-brand/50"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon name={CATEGORY_ICON[category.id] ?? 'info'} size={19} /></span><span className="flex-1 text-sm font-bold text-ink">{category.name}</span><span className="text-xs text-muted">{getToolsByCategory(category.id).length} tools</span></Link>)}
        </div>
      </section>

      <section aria-labelledby="tools-h" className="pt-10">
        <div className="mb-4 flex items-center justify-between"><h2 id="tools-h" className="text-2xl font-extrabold text-ink">All tools</h2><Link to="/tools" className="text-sm font-semibold text-brand">Browse all <Icon name="arrow" size={14} className="inline" /></Link></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TOOLS.map((tool) => {
            const category = CATEGORIES.find((item) => item.id === tool.category)?.name ?? '';
            return <Link key={tool.slug} to={`/tools/${tool.slug}`} aria-label={tool.name} className="group flex min-h-[204px] flex-col rounded-2xl border border-line bg-surface p-4 transition hover:border-brand/50 hover:shadow-card">
              <span className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon name={TOOL_ICONS[tool.slug] ?? 'info'} size={20} /></span>
              <span className="text-[15px] font-bold leading-5 text-ink">{TOOL_LABELS[tool.slug] ?? tool.name}</span>
              <span className="mt-2 flex-1 text-sm leading-5 text-muted">{tool.short}</span>
              <span className="mt-3 text-xs font-semibold text-brand">{category}</span>
            </Link>;
          })}
        </div>
      </section>

      <div className="mt-10"><AdSlot /></div>

      <section className="pt-10" aria-labelledby="why-h">
        <h2 id="why-h" className="mb-4 text-2xl font-extrabold text-ink">Why ToolNest</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ['Private by design', 'Image and PDF tools run on your device. Your files are not uploaded.'],
            ['Clear limits', 'Every tool lists what it cannot do, with examples, FAQs and related tools.'],
            ['Regional context', 'PKR salary tax estimates for Pakistan and EU VAT tools with official source links.'],
          ].map(([title, body]) => <div key={title} className="rounded-2xl border border-line bg-surface p-5"><h3 className="font-bold text-ink">{title}</h3><p className="mt-2 text-sm leading-6 text-muted">{body}</p></div>)}
        </div>
      </section>
    </div>
  );
}
