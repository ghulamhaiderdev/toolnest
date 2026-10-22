import { Link } from 'react-router-dom';
import { CATEGORIES, type ToolMeta } from '@toolnest/shared';
import { Icon, TOOL_ICONS } from '@/components/ui/Icon';

export function ToolCard({ tool }: { tool: ToolMeta }) {
  const category = CATEGORIES.find((c) => c.id === tool.category)?.name ?? '';
  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:border-brand/60"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon name={TOOL_ICONS[tool.slug] ?? 'info'} size={22} />
      </span>
      <span className="text-base font-bold text-ink">{tool.name}</span>
      <span className="flex-1 text-sm leading-6 text-muted">{tool.short}</span>
      <span className="flex items-center justify-between text-xs font-semibold text-brand">
        {category}
        <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
