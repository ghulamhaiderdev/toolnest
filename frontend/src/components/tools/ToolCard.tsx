import { Link } from 'react-router-dom';
import { CATEGORIES, type ToolMeta } from '@toolnest/shared';
import { Icon, TOOL_ICONS } from '@/components/ui/Icon';

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const category = CATEGORIES.find((c) => c.id === tool.category)?.name ?? '';
  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="interactive-card group flex h-full flex-col gap-4 rounded-3xl border border-line/80 bg-surface/90 p-5 shadow-card hover:border-brand/45 hover:shadow-pop focus-visible:outline-none sm:p-6"
    >
      <span className="relative z-10 flex w-full items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand shadow-sm transition-all duration-200 group-hover:rotate-[-5deg] group-hover:scale-105 group-hover:bg-brand group-hover:text-on-brand">
          <Icon name={TOOL_ICONS[tool.slug] ?? 'info'} size={22} />
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-muted transition-all duration-200 group-hover:border-brand group-hover:bg-brand group-hover:text-on-brand">
          <Icon name="arrow" size={16} className="-rotate-45 transition-transform duration-200 group-hover:rotate-0" />
        </span>
      </span>
      <span className="relative z-10 text-base font-bold leading-snug text-ink sm:text-lg">{tool.name}</span>
      <span className="relative z-10 flex-1 text-sm leading-6 text-muted">{tool.short}</span>
      <span className="relative z-10 flex items-center justify-between border-t border-line/70 pt-3 text-xs font-semibold text-brand">
        <span className="rounded-full bg-sunken px-2.5 py-1 text-muted">{category}</span>
        <span className="opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">Open tool</span>
      </span>
    </Link>
  );
}
