import { Link } from 'react-router-dom';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 rounded-lg text-xl font-extrabold tracking-tight" aria-label="ToolNest home">
      <span className="flex h-10 w-10 items-center justify-center rounded-[14px] bg-brand text-on-brand shadow-sm">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9h16v11H4zM8 9V6.5A2.5 2.5 0 0 1 10.5 4h3A2.5 2.5 0 0 1 16 6.5V9" />
          <path d="M4 13h16M10 13v2h4v-2" />
        </svg>
      </span>
      <span className={light ? 'text-white' : 'text-ink'}>ToolNest<span className="text-brand">.</span></span>
    </Link>
  );
}
