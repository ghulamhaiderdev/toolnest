import { Link } from 'react-router-dom';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 rounded-lg text-xl font-extrabold tracking-tight" aria-label="ToolNest home">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-on-brand shadow-sm">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9h16M12 9v11M8 4h8" />
        </svg>
      </span>
      <span className={light ? 'text-white' : 'text-ink'}>ToolNest</span>
    </Link>
  );
}
