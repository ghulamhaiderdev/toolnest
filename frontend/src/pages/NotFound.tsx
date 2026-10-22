import { Link } from 'react-router-dom';
import { TOOLS } from '@toolnest/shared';
import { useSeo } from '@/lib/seo';

export default function NotFound() {
  useSeo({ title: 'Page not found | ToolNest', description: 'This page could not be found.', path: '/404', noindex: true });
  return (
    <div className="container-page py-20 text-center sm:py-28">
      <p className="text-7xl font-extrabold text-brand sm:text-9xl">404</p>
      <h1 className="mt-4 text-2xl font-extrabold text-ink sm:text-4xl">This page could not be found</h1>
      <p className="mx-auto mt-3 max-w-md text-lg leading-8 text-muted">The link may be old or mistyped. Try the tool list, or pick one of these.</p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {TOOLS.slice(0, 5).map((t) => (
          <Link key={t.slug} to={`/tools/${t.slug}`} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:border-brand hover:text-brand">
            {t.name}
          </Link>
        ))}
      </div>
      <Link to="/" className="mt-8 inline-flex min-h-[48px] items-center rounded-xl bg-brand px-7 font-bold text-on-brand hover:bg-brand-strong">
        Back to home
      </Link>
    </div>
  );
}
