import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { copyText } from '@/lib/files';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { Icon } from './Icon';

type Tone = 'error' | 'ok' | 'warn' | 'info';

const TONES: Record<Tone, { box: string; icon: string }> = {
  error: { box: 'border-danger/30 bg-danger-soft text-danger', icon: 'alert' },
  ok: { box: 'border-ok/30 bg-ok-soft text-ok', icon: 'check' },
  warn: { box: 'border-warn/30 bg-warn-soft text-warn', icon: 'alert' },
  info: { box: 'border-brand/30 bg-brand-soft text-brand-strong', icon: 'info' },
};

export function Alert({ tone = 'info', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  const t = TONES[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-xl border p-3.5 text-sm', t.box, className)}>
      <Icon name={t.icon} size={18} className="mt-0.5 shrink-0" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  );
}

export function CopyButton({ text, label = 'Copy', disabled }: { text: string; label?: string; disabled?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <Button
      variant="secondary"
      disabled={disabled || text === ''}
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), 1600);
        }
      }}
    >
      <Icon name={copied ? 'check' : 'copy'} size={16} />
      <span aria-live="polite">{copied ? 'Copied' : label}</span>
    </Button>
  );
}

export function Stat({ label, value, sub, tone = 'default' }: { label: string; value: string; sub?: string; tone?: 'default' | 'brand' }) {
  return (
    <div className={cn('rounded-xl border p-4', tone === 'brand' ? 'border-brand/30 bg-brand-soft' : 'border-line bg-sunken')}>
      <div className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</div>
      <div className={cn('mt-1 break-words text-2xl font-extrabold tabular-nums', tone === 'brand' ? 'text-brand-strong' : 'text-ink')}>{value}</div>
      {sub && <div className="mt-0.5 text-xs text-muted">{sub}</div>}
    </div>
  );
}
