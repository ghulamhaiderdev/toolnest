import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES, getTool, toolJsonLd, type ToolMeta } from '@toolnest/shared';
import { SITE } from '@/config/site';
import { Icon, TOOL_ICONS } from '@/components/ui/Icon';
import { useSeo } from '@/lib/seo';
import { AdSlot } from './AdSlot';
import { ToolCard } from './ToolCard';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-4 text-xl font-bold text-ink sm:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

/** Shared page template: tool on top, then instructions, examples, limits, FAQs and related tools. */
export function ToolPage({ tool, children }: { tool: ToolMeta; children: ReactNode }) {
  const category = CATEGORIES.find((c) => c.id === tool.category);
  useSeo({
    title: tool.metaTitle,
    description: tool.metaDescription,
    path: `/tools/${tool.slug}`,
    jsonLd: toolJsonLd(tool, SITE.url),
  });
  const related = tool.related.map((s) => getTool(s)).filter((t): t is ToolMeta => Boolean(t));

  return (
    <article className="container-page py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 inline-flex rounded-full border border-line/70 bg-surface/70 px-4 py-2 text-xs text-muted shadow-sm sm:text-sm">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link to="/" className="hover:text-brand">Home</Link></li>
          <li aria-hidden="true">/</li>
          {category && (
            <>
              <li><Link to={`/category/${category.id}`} className="hover:text-brand">{category.name}</Link></li>
              <li aria-hidden="true">/</li>
            </>
          )}
          <li aria-current="page" className="font-semibold text-ink">{tool.name}</li>
        </ol>
      </nav>

      <header className="flex max-w-4xl items-start gap-4 sm:gap-5">
        <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-sm sm:flex">
          <Icon name={TOOL_ICONS[tool.slug] ?? 'info'} size={25} />
        </span>
        <div>
          <p className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-brand">
            <span>{category?.name ?? 'ToolNest workbench'}</span>
            {tool.localOnly && <span className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 tracking-normal text-ok"><Icon name="shield" size={13} /> Runs on your device</span>}
          </p>
          <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">{tool.name}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{tool.intro}</p>
        </div>
      </header>

      <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(260px,.9fr)]">
        <section className="workspace-panel min-w-0 rounded-3xl border border-line/80 p-3 shadow-card sm:p-5" aria-label={`${tool.name} workspace`}>
          <div className="mb-4 flex items-center justify-between gap-3 px-1">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand text-on-brand"><Icon name={TOOL_ICONS[tool.slug] ?? 'info'} size={16} /></span>
              <div className="min-w-0"><p className="truncate text-xs font-bold text-ink">Tool workspace</p><p className="truncate text-[11px] text-muted">{category?.name ?? 'ToolNest'}</p></div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ok/15 bg-ok-soft px-2.5 py-1 text-[10px] font-bold text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok" /> Ready</span>
          </div>
          <div className="min-w-0 rounded-2xl border border-line/70 bg-surface p-4 sm:p-6">{children}</div>
        </section>
        <aside className="rounded-3xl border border-line/80 bg-surface/85 p-4 shadow-sm sm:p-5">
          <h2 className="flex items-center gap-2 font-bold text-ink"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sunken text-brand"><Icon name="info" size={16} /></span>How to use</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-5 text-muted">{tool.howTo.map((step) => <li key={step}>{step}</li>)}</ol>
          {tool.localOnly && <p className="mt-4 rounded-lg bg-ok-soft px-3 py-2 text-xs font-semibold text-ok"><Icon name="shield" size={14} className="mr-1 inline" />Runs in your browser. Nothing you enter is uploaded.</p>}
        </aside>
      </div>

      <AdSlot />

      <details className="mt-8 rounded-2xl border border-line bg-surface p-4">
        <summary className="cursor-pointer font-bold text-ink">Examples</summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {tool.examples.map((ex) => <div key={ex.title} className="min-w-0 rounded-xl border border-line bg-surface p-4"><h3 className="mb-2 text-sm font-bold text-ink">{ex.title}</h3><div className="text-xs font-semibold uppercase tracking-wide text-muted">Input</div><pre className="mb-3 mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-sunken p-2.5 font-mono text-xs text-ink">{ex.input}</pre><div className="text-xs font-semibold uppercase tracking-wide text-muted">Result</div><pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-sunken p-2.5 font-mono text-xs text-ink">{ex.output}</pre></div>)}
        </div>
      </details>

      <div className="max-w-4xl">
        <Section title="Frequently asked questions">
          <div className="space-y-3">
            {tool.faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-line bg-surface p-4 open:shadow-card">
                <summary className="flex min-h-[28px] cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink">
                  {f.q}
                  <Icon name="down" size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 leading-7 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Section>
      </div>

      {related.length > 0 && (
        <Section title="Related tools">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((t) => (
              <ToolCard key={t.slug} tool={t} />
            ))}
          </div>
        </Section>
      )}
    </article>
  );
}
