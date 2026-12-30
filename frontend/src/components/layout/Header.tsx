import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/cn';
import { Logo } from './Logo';

const NAV = [
  { to: '/tools', label: 'All tools' },
  { to: '/category/calculators', label: 'Categories' },
  { to: '/category/ai-tools', label: 'AI tools' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { isDark, toggle } = useTheme();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const link = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-200',
      isActive ? 'bg-brand-soft text-brand shadow-sm' : 'text-muted hover:bg-sunken hover:text-ink',
    );

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-bg/80 shadow-[0_4px_24px_-20px_rgb(16_24_40_/_0.3)] backdrop-blur-2xl">
      <div className="container-page flex h-[72px] items-center justify-between gap-3">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 rounded-full border border-line/70 bg-surface/70 p-1 shadow-sm md:flex">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} className={link}>
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggle}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
          >
            <Icon name={isDark ? 'sun' : 'moon'} size={18} />
          </button>
          <Link to="/tools" className="hidden min-h-[42px] items-center rounded-full bg-brand px-5 text-sm font-bold text-on-brand shadow-[0_8px_18px_-8px_rgb(var(--brand)/.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-strong hover:shadow-pop sm:inline-flex">Explore tools <Icon name="arrow" size={15} className="ml-1 transition-transform group-hover:translate-x-1" /></Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-sm transition-all hover:border-brand/40 hover:text-brand md:hidden"
          >
            <Icon name={open ? 'x' : 'menu'} />
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-bg/95 backdrop-blur md:hidden">
          <ul className="container-page flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} className={({ isActive }) => cn(link({ isActive }), 'block py-3 text-base')}>
                  {n.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
