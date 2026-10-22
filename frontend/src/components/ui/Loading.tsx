import { cn } from '@/lib/cn';

export function Loading({ message = 'Getting things ready', compact = false }: { message?: string; compact?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'flex flex-col items-center justify-center text-center',
        compact ? 'min-h-40 py-10' : 'min-h-[60vh] px-6 py-16',
      )}
    >
      <div className="relative flex h-16 w-16 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-2xl bg-brand-soft" />
        <span className="absolute -inset-1 rounded-[20px] border-2 border-brand/20 border-t-brand motion-safe:animate-spin" />
        <svg className="relative h-8 w-8 text-brand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 9h16M12 9v11M8 4h8" />
        </svg>
      </div>
      <p className="mt-6 text-base font-bold tracking-tight text-ink">{message}</p>
      <p className="mt-1.5 text-sm text-muted">Just a moment</p>
      <div className="mt-5 flex gap-1.5" aria-hidden="true">
        <span className="h-1.5 w-7 animate-pulse rounded-full bg-brand [animation-delay:0ms]" />
        <span className="h-1.5 w-7 animate-pulse rounded-full bg-brand/60 [animation-delay:150ms]" />
        <span className="h-1.5 w-7 animate-pulse rounded-full bg-brand/30 [animation-delay:300ms]" />
      </div>
    </div>
  );
}
