import { Link, useLocation } from 'react-router-dom';

const LINKS = [
  ['/about', 'About'],
  ['/contact', 'Contact'],
  ['/privacy-policy', 'Privacy Policy'],
  ['/terms', 'Terms'],
  ['/disclaimer', 'Disclaimer'],
];

export function InfoSidebar() {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Information pages" className="h-fit rounded-2xl border border-line bg-surface p-2">
      {LINKS.map(([to, label]) => <Link key={to} to={to} aria-current={pathname === to ? 'page' : undefined} className={`block rounded-xl px-4 py-2.5 text-sm font-semibold ${pathname === to ? 'bg-brand-soft text-brand-strong' : 'text-ink hover:bg-sunken'}`}>{label}</Link>)}
    </nav>
  );
}
