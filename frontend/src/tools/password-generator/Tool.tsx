import { useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Fields';
import { Icon } from '@/components/ui/Icon';
import { generatePassword } from './logic';
import type { PasswordOptions } from './logic';

const DEFAULTS: PasswordOptions = {
  length: 20,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: true,
};

function strength(options: PasswordOptions): { label: string; percent: number; tone: string } {
  const types = [options.uppercase, options.lowercase, options.numbers, options.symbols].filter(Boolean).length;
  if (options.length >= 20 && types >= 3) return { label: 'Very strong', percent: 100, tone: 'bg-ok' };
  if (options.length >= 16 && types >= 2) return { label: 'Strong', percent: 75, tone: 'bg-ok' };
  if (options.length >= 12 && types >= 2) return { label: 'Fair', percent: 50, tone: 'bg-warn' };
  return { label: 'Could be stronger', percent: 25, tone: 'bg-danger' };
}

export default function PasswordGeneratorTool() {
  const [options, setOptions] = useState<PasswordOptions>(DEFAULTS);
  const [password, setPassword] = useState(() => {
    try { return generatePassword(DEFAULTS); } catch { return ''; }
  });
  const [error, setError] = useState('');
  const rating = strength(options);

  const update = (key: keyof PasswordOptions, value: boolean | number) => {
    setOptions((current) => ({ ...current, [key]: value }));
  };

  const create = () => {
    try {
      setPassword(generatePassword(options));
      setError('');
    } catch (reason) {
      setPassword('');
      setError(reason instanceof Error ? reason.message : 'Could not generate a password.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line bg-sunken p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold text-muted">Your password</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok"><Icon name="shield" size={14} /> Made on this device</span>
        </div>
        <div className="mt-3 flex gap-2">
          <input aria-label="Generated password" readOnly value={password} className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 font-mono text-base font-semibold tracking-wide text-ink sm:text-lg" />
          <CopyButton text={password} label="Copy" />
        </div>
        <div className="mt-4 flex items-center justify-between text-xs"><span className="font-semibold text-ink">Estimated strength</span><span className="font-semibold text-muted">{rating.label}</span></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" role="meter" aria-label="Estimated password strength" aria-valuemin={0} aria-valuemax={100} aria-valuenow={rating.percent}>
          <div className={`h-full rounded-full transition-all ${rating.tone}`} style={{ width: `${rating.percent}%` }} />
        </div>
        <p className="mt-2 text-xs leading-5 text-muted">This is a rough guide based on length and selected character types.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(220px,.7fr)]">
        <div>
          <div className="flex items-center justify-between gap-4">
            <label htmlFor="password-length" className="text-sm font-semibold text-ink">Password length</label>
            <span className="rounded-lg bg-brand-soft px-3 py-1.5 text-sm font-bold tabular-nums text-brand-strong">{options.length} characters</span>
          </div>
          <input id="password-length" type="range" min={8} max={64} value={options.length} onChange={(event) => update('length', Number(event.target.value))} className="mt-3 h-8 w-full accent-[rgb(var(--brand))]" />
          <div className="flex justify-between text-xs text-muted"><span>8</span><span>64</span></div>
        </div>
        <fieldset className="grid grid-cols-2 gap-x-4 gap-y-1">
          <legend className="mb-2 text-sm font-semibold text-ink">Include characters</legend>
          <Checkbox label="Uppercase" checked={options.uppercase} onChange={(event) => update('uppercase', event.target.checked)} />
          <Checkbox label="Lowercase" checked={options.lowercase} onChange={(event) => update('lowercase', event.target.checked)} />
          <Checkbox label="Numbers" checked={options.numbers} onChange={(event) => update('numbers', event.target.checked)} />
          <Checkbox label="Symbols" checked={options.symbols} onChange={(event) => update('symbols', event.target.checked)} />
        </fieldset>
      </div>

      <Checkbox label="Avoid confusing characters (O, 0, I, l, 1)" checked={options.excludeAmbiguous} onChange={(event) => update('excludeAmbiguous', event.target.checked)} />
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap gap-3">
        <Button onClick={create}><Icon name="refresh" size={16} /> Generate password</Button>
      </div>
      <Alert tone="info">Save the password in a trusted password manager. Anyone who can see this screen can see the generated password.</Alert>
    </div>
  );
}
