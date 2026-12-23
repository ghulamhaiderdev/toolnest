import { Link } from 'react-router-dom';
import { CATEGORIES, type ToolMeta } from '@toolnest/shared';
import { Icon, TOOL_ICONS } from '@/components/ui/Icon';

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const category = CATEGORIES.find((c) => c.id === tool.category)?.name ?? '';
  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group flex h-full flex-col gap-3 rounded-3xl border border-line/80 bg-surface/90 p-5 shadow-card transition duration-200 hover:-translate-y-1 hover:border-brand/50 hover:shadow-pop"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand transition-transform group-hover:rotate-[-4deg]">
        <Icon name={TOOL_ICONS[tool.slug] ?? 'info'} size={22} />
      </span>
      <span className="text-base font-bold text-ink">{tool.name}</span>
      <span className="flex-1 text-sm leading-6 text-muted">{tool.short}</span>
      <span className="flex items-center justify-between border-t border-line/70 pt-3 text-xs font-semibold text-brand">
        <span className="rounded-full bg-sunken px-2.5 py-1 text-muted">{category}</span>
        <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
