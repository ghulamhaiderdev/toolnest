import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { TOOLS } from '@toolnest/shared';
import { Icon } from '@/components/ui/Icon';
import { useSeo } from '@/lib/seo';
import { SITE } from '@/config/site';

interface DailyViews {
  date: string;
  views: number;
}

interface SourceViews {
  domain: string;
  views: number;
}

interface ToolViews {
  toolSlug: string;
  totalViews: number;
  periodViews: number;
  dailyViews: DailyViews[];
  sources: SourceViews[];
}

interface ApiError extends Error {
  status?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isDailyViews(value: unknown): value is DailyViews[] {
  return Array.isArray(value) && value.every((item) => isRecord(item)
    && typeof item.date === 'string'
    && typeof item.views === 'number'
    && Number.isSafeInteger(item.views)
    && item.views >= 0);
}

function isSourceViews(value: unknown): value is SourceViews[] {
  return Array.isArray(value) && value.every((item) => isRecord(item)
    && typeof item.domain === 'string'
    && typeof item.views === 'number'
    && Number.isSafeInteger(item.views)
    && item.views >= 0);
}

function isToolViews(value: unknown): value is ToolViews {
  return isRecord(value)
    && typeof value.toolSlug === 'string'
    && typeof value.totalViews === 'number'
    && Number.isSafeInteger(value.totalViews)
    && value.totalViews >= 0
    && typeof value.periodViews === 'number'
    && Number.isSafeInteger(value.periodViews)
    && value.periodViews >= 0
    && isDailyViews(value.dailyViews)
    && isSourceViews(value.sources);
}

function apiMessage(payload: unknown): string | undefined {
  if (!isRecord(payload) || !isRecord(payload.error) || typeof payload.error.message !== 'string') return undefined;
  return payload.error.message;
}

async function requestApi(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(`${SITE.apiUrl}/api/v1${path}`, {
    ...init,
    credentials: 'include',
    headers: { ...(init?.headers ?? {}), ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error(response.ok ? 'The API returned an unreadable response.' : `The API request failed (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    const error = new Error(apiMessage(payload) ?? `The API request failed (HTTP ${response.status}).`) as ApiError;
    error.status = response.status;
    throw error;
  }
  return payload;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

function friendlyDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
}

function lastDays(days: number): string[] {
  const today = new Date();
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - (days - index - 1)));
    return date.toISOString().slice(0, 10);
  });
}

function DayBars({ days, tools }: { days: number; tools: ToolViews[] }) {
  const series = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tool of tools) {
      for (const day of tool.dailyViews) counts.set(day.date, (counts.get(day.date) ?? 0) + day.views);
    }
    return lastDays(days).map((date) => ({ date, views: counts.get(date) ?? 0 }));
  }, [days, tools]);
  const max = Math.max(1, ...series.map((day) => day.views));

  return (
    <div role="img" aria-label={`Daily tool page views over the last ${days} days`} className="flex h-44 items-end gap-1.5 sm:gap-2">
      {series.map((day, index) => {
        const showLabel = index === 0 || index === series.length - 1 || index === Math.floor((series.length - 1) / 2);
        return (
          <div key={day.date} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
            <div className="flex w-full flex-1 items-end">
              <div
                className="w-full rounded-t-md bg-[#d6f36b] transition-[height] duration-500"
                style={{ height: `${day.views === 0 ? 2 : Math.max(8, (day.views / max) * 100)}%` }}
                title={`${friendlyDate(day.date)}: ${formatNumber(day.views)} views`}
              />
            </div>
            {showLabel && <span className="whitespace-nowrap text-[10px] text-white/50">{friendlyDate(day.date)}</span>}
          </div>
        );
      })}
    </div>
  );
}

function getCompleteTools(records: ToolViews[]): ToolViews[] {
  const bySlug = new Map(records.map((record) => [record.toolSlug, record]));
  return TOOLS.map((tool) => bySlug.get(tool.slug) ?? {
    toolSlug: tool.slug,
    totalViews: 0,
    periodViews: 0,
    dailyViews: [],
    sources: [],
  });
}

function AccessDenied({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#121713] px-4 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1b221d] p-7 shadow-2xl sm:p-9">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 hover:text-white">
          <Icon name="arrow" size={16} className="rotate-180" /> Back to ToolNest
        </Link>
        <div className="mt-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d6f36b] text-[#182016]">
          <Icon name="lock" size={22} />
        </div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#d6f36b]">Private workspace</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">ToolNest Control Room</h1>
        <p className="mt-3 text-sm leading-6 text-white/60">{message}</p>
        <Link to="/" className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-[#d6f36b] px-5 text-sm font-bold text-[#182016] hover:bg-[#e6ff84]">
          Return to the website
        </Link>
      </div>
    </div>
  );
}

export default function Admin() {
  useSeo({ title: 'Private Admin | ToolNest', description: 'Private ToolNest admin dashboard.', path: '/admin', noindex: true });
  const [authState, setAuthState] = useState<'checking' | 'signed-out' | 'signed-in'>('checking');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState(30);
  const [tools, setTools] = useState<ToolViews[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState('');

  const loadAnalytics = useCallback(async (period: number) => {
    setError('');
    setLoaded(false);
    try {
      const payload = await requestApi(`/admin/analytics?days=${period}`);
      if (!isRecord(payload) || !Array.isArray(payload.tools) || !payload.tools.every(isToolViews)) {
        throw new Error('The analytics response has an unexpected format.');
      }
      setTools(getCompleteTools(payload.tools));
      setLoaded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analytics could not be loaded.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    void requestApi('/admin/session').then(() => {
      if (!active) return;
      setAuthState('signed-in');
    }).catch((err: unknown) => {
      if (!active) return;
      if ((err as ApiError).status === 401) {
        setAuthState('signed-out');
        return;
      }
      setError(err instanceof Error ? err.message : 'Admin access could not be checked.');
      setAuthState('signed-out');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authState === 'signed-in') void loadAnalytics(days);
  }, [authState, days, loadAnalytics]);

  const totals = useMemo(() => {
    const periodViews = tools.reduce((sum, tool) => sum + tool.periodViews, 0);
    const totalViews = tools.reduce((sum, tool) => sum + tool.totalViews, 0);
    const sources = new Map<string, number>();
    for (const tool of tools) {
      for (const source of tool.sources) sources.set(source.domain, (sources.get(source.domain) ?? 0) + source.views);
    }
    const topSources = [...sources.entries()].map(([domain, views]) => ({ domain, views })).sort((a, b) => b.views - a.views);
    const topTool = [...tools].sort((a, b) => b.periodViews - a.periodViews)[0];
    return { periodViews, totalViews, topSources, topTool };
  }, [tools]);

  const filteredTools = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return tools.filter((tool) => !normalized || TOOLS.find((meta) => meta.slug === tool.toolSlug)?.name.toLowerCase().includes(normalized));
  }, [query, tools]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await requestApi('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) });
      setPassword('');
      setAuthState('signed-in');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setError('');
    try {
      await requestApi('/admin/logout', { method: 'POST' });
      setTools([]);
      setAuthState('signed-out');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setBusy(false);
    }
  };

  if (authState === 'checking') {
    return <AccessDenied message="Checking your secure session…" />;
  }

  if (authState === 'signed-out') {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#121713] px-4 py-12 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#1b221d] p-7 shadow-2xl sm:p-9">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/65 hover:text-white">
            <Icon name="arrow" size={16} className="rotate-180" /> Back to ToolNest
          </Link>
          <div className="mt-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d6f36b] text-[#182016]">
            <Icon name="lock" size={22} />
          </div>
          <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-[#d6f36b]">Private workspace · Admin only</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">ToolNest Control Room</h1>
          <p className="mt-3 text-sm leading-6 text-white/60">Sign in to review daily tool views and referral sources. Visitor IPs and identifiers are not stored in this dashboard.</p>
          <form onSubmit={signIn} className="mt-8 space-y-4">
            <label className="block text-sm font-semibold text-white/80">
              Username
              <input
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#111712] px-4 text-white outline-none focus:border-[#d6f36b]"
                required
              />
            </label>
            <label className="block text-sm font-semibold text-white/80">
              Password
              <input
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-[#111712] px-4 text-white outline-none focus:border-[#d6f36b]"
                required
              />
            </label>
            {error && <p className="rounded-xl border border-[#f38a73]/30 bg-[#f38a73]/10 p-3 text-sm text-[#ffb4a4]" role="alert">{error}</p>}
            <button type="submit" disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#d6f36b] px-5 text-sm font-extrabold text-[#182016] transition hover:bg-[#e6ff84] disabled:cursor-wait disabled:opacity-60">
              {busy ? 'Signing in…' : 'Unlock dashboard'} <Icon name="arrow" size={17} />
            </button>
          </form>
          <p className="mt-5 text-xs leading-5 text-white/40">Admin credentials are set only in the backend environment. There is no shared default password.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#121713] text-white">
      <header className="border-b border-white/10 bg-[#171e18]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d6f36b] text-[#182016]"><Icon name="trend" size={20} /></span>
            <span><span className="block text-xs font-bold uppercase tracking-[0.2em] text-[#d6f36b]">ToolNest</span><span className="block text-sm font-semibold text-white/75">Control Room</span></span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/" className="hidden min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-white/65 hover:bg-white/5 hover:text-white sm:inline-flex"><Icon name="arrow" size={15} className="rotate-180" /> Website</Link>
            <button type="button" onClick={() => void loadAnalytics(days)} disabled={!loaded} className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 text-white/70 hover:bg-white/5 disabled:opacity-40" aria-label="Refresh analytics"><Icon name="refresh" size={17} /></button>
            <button type="button" onClick={() => void signOut()} disabled={busy} className="min-h-10 rounded-xl border border-white/10 px-4 text-sm font-semibold text-white/75 hover:bg-white/5">Sign out</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#d6f36b]">Private analytics</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Your tools, in focus.</h1>
            <p className="mt-2 text-sm text-white/55">Aggregate page views and referral domains. No visitor profiles or IP history.</p>
          </div>
          <label className="text-xs font-bold uppercase tracking-wider text-white/50">
            Reporting window
            <select value={days} onChange={(event) => setDays(Number(event.target.value))} className="mt-2 block h-11 rounded-xl border border-white/10 bg-[#1b221d] px-3 text-sm font-semibold normal-case tracking-normal text-white focus:border-[#d6f36b] focus:outline-none">
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </label>
        </div>

        {error && <p className="mt-6 rounded-xl border border-[#f38a73]/30 bg-[#f38a73]/10 p-4 text-sm text-[#ffb4a4]" role="alert">{error}</p>}

        <section className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Analytics summary">
          {[
            { label: `Views · ${days} days`, value: formatNumber(totals.periodViews), note: 'Tool page opens', icon: 'trend' },
            { label: 'All-time views', value: formatNumber(totals.totalViews), note: 'Since analytics started', icon: 'globe' },
            { label: 'Tools tracked', value: formatNumber(TOOLS.length), note: 'Every published tool', icon: 'bolt' },
            { label: 'Top tool', value: totals.topTool?.periodViews ? TOOLS.find((tool) => tool.slug === totals.topTool?.toolSlug)?.name ?? '—' : '—', note: 'By selected period views', icon: 'sparkles' },
          ].map((item, index) => (
            <article key={item.label} className={`rounded-2xl border p-5 ${index === 0 ? 'border-[#d6f36b]/35 bg-[#20291c]' : 'border-white/10 bg-[#1b221d]'}`}>
              <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-white/50">{item.label}</span><Icon name={item.icon} size={18} className={index === 0 ? 'text-[#d6f36b]' : 'text-white/35'} /></div>
              <p className="mt-4 truncate text-2xl font-extrabold tabular-nums text-white">{item.value}</p>
              <p className="mt-1 text-xs text-white/40">{item.note}</p>
            </article>
          ))}
        </section>

        <section className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_.85fr]">
          <article className="rounded-2xl border border-white/10 bg-[#1b221d] p-5 sm:p-6">
            <div className="mb-6 flex items-start justify-between gap-3">
              <div><h2 className="font-bold">Traffic over time</h2><p className="mt-1 text-xs text-white/45">Combined page views across all tools</p></div>
              <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs font-semibold text-white/55">{days}D</span>
            </div>
            {loaded ? <DayBars days={days} tools={tools} /> : <div className="h-44 animate-pulse rounded-xl bg-white/5" aria-label="Loading analytics" />}
          </article>
          <article className="rounded-2xl border border-white/10 bg-[#1b221d] p-5 sm:p-6">
            <h2 className="font-bold">Where visitors come from</h2>
            <p className="mt-1 text-xs text-white/45">Referrer hostnames · selected period</p>
            <div className="mt-5 space-y-4">
              {loaded && totals.topSources.length > 0 ? totals.topSources.slice(0, 5).map((source, index) => {
                const share = totals.periodViews > 0 ? (source.views / totals.periodViews) * 100 : 0;
                return <div key={source.domain}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm"><span className="truncate font-medium text-white/80">{source.domain}</span><span className="shrink-0 tabular-nums text-white/50">{formatNumber(source.views)}</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/7"><div className={`h-full rounded-full ${index === 0 ? 'bg-[#d6f36b]' : 'bg-[#d6f36b]/45'}`} style={{ width: `${Math.min(100, share)}%` }} /></div>
                </div>;
              }) : loaded ? <p className="rounded-xl border border-dashed border-white/10 px-4 py-7 text-center text-sm text-white/45">No referral data yet. New views will appear here.</p> : <div className="h-40 animate-pulse rounded-xl bg-white/5" />}
            </div>
          </article>
        </section>

        <section className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#1b221d]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5 sm:px-6">
            <div><h2 className="font-bold">Every tool</h2><p className="mt-1 text-xs text-white/45">Views, ranked by the selected period</p></div>
            <label className="relative block w-full sm:w-64">
              <span className="sr-only">Search tools in analytics</span>
              <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a tool…" className="h-10 w-full rounded-lg border border-white/10 bg-[#121713] pl-9 pr-3 text-sm text-white placeholder:text-white/35 focus:border-[#d6f36b] focus:outline-none" />
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-white/[0.025] text-[10px] uppercase tracking-[0.15em] text-white/40">
                <tr><th className="px-5 py-3 font-bold sm:px-6">Tool</th><th className="px-4 py-3 text-right font-bold">{days} day views</th><th className="px-4 py-3 text-right font-bold">All time</th><th className="px-5 py-3 text-right font-bold sm:px-6">Top source</th></tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {[...filteredTools].sort((a, b) => b.periodViews - a.periodViews).map((item) => {
                  const meta = TOOLS.find((tool) => tool.slug === item.toolSlug);
                  const topSource = [...item.sources].sort((a, b) => b.views - a.views)[0]?.domain ?? '—';
                  return <tr key={item.toolSlug} className="transition hover:bg-white/[0.025]">
                    <td className="px-5 py-3.5 sm:px-6"><span className="font-semibold text-white/85">{meta?.name ?? item.toolSlug}</span><span className="mt-0.5 block text-[11px] text-white/35">{item.toolSlug}</span></td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums text-[#d6f36b]">{formatNumber(item.periodViews)}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-white/60">{formatNumber(item.totalViews)}</td>
                    <td className="max-w-44 truncate px-5 py-3.5 text-right text-xs text-white/50 sm:px-6">{topSource}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <div className="border-t border-white/10 px-5 py-3 text-xs text-white/35 sm:px-6">{TOOLS.length} tools · aggregate page views only · referrer hostnames, not full URLs</div>
        </section>
      </div>
    </main>
  );
}
