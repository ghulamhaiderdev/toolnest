import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Stat } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Segmented, Select, TextInput } from '@/components/ui/Fields';
import { calculatePercent, parseNumber } from './logic';
import type { PercentMode, PercentResult } from './logic';

const MODES: Record<PercentMode, { label: string; a: string; b: string; sentence: string; defA: string; defB: string }> = {
  percentOf: { label: 'What is X% of Y?', a: 'Percentage (X)', b: 'Number (Y)', sentence: 'X% of Y', defA: '15', defB: '2400' },
  whatPercent: { label: 'X is what % of Y?', a: 'Number (X)', b: 'Total (Y)', sentence: 'X as a percentage of Y', defA: '25', defB: '200' },
  change: { label: '% change', a: 'From (old value)', b: 'To (new value)', sentence: 'Change from old to new', defA: '80', defB: '100' },
  increase: { label: 'Add X% to Y', a: 'Percentage (X)', b: 'Number (Y)', sentence: 'Y increased by X%', defA: '10', defB: '200' },
  decrease: { label: 'Subtract X% from Y', a: 'Percentage (X)', b: 'Number (Y)', sentence: 'Y decreased by X%', defA: '10', defB: '200' },
};

export default function PercentageTool() {
  const [mode, setMode] = useState<PercentMode>('percentOf');
  const [a, setA] = useState(MODES.percentOf.defA);
  const [b, setB] = useState(MODES.percentOf.defB);
  const [errors, setErrors] = useState<{ a?: string; b?: string }>({});
  const [result, setResult] = useState<PercentResult | null>(null);
  const m = MODES[mode];

  const pick = (next: string) => {
    const nm = next as PercentMode;
    setMode(nm);
    setA(MODES[nm].defA);
    setB(MODES[nm].defB);
    setErrors({});
    setResult(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const na = parseNumber(a);
    const nb = parseNumber(b);
    const next: { a?: string; b?: string } = {};
    if (na === null) next.a = 'Enter a number, for example 15 or 2,400.';
    if (nb === null) next.b = 'Enter a number, for example 15 or 2,400.';
    setErrors(next);
    if (na === null || nb === null) { setResult(null); return; }
    setResult(calculatePercent(mode, na, nb));
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div className="sm:hidden">
        <Select label="What do you want to find?" value={mode} onChange={(e) => pick(e.target.value)}>
          {(Object.keys(MODES) as PercentMode[]).map((k) => <option key={k} value={k}>{MODES[k].label}</option>)}
        </Select>
      </div>
      <div className="hidden sm:block">
        <Segmented
          label="What do you want to find?"
          value={mode}
          onChange={pick}
          options={(Object.keys(MODES) as PercentMode[]).map((k) => ({ value: k, label: MODES[k].label }))}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label={m.a} value={a} onChange={(e) => setA(e.target.value)} error={errors.a} inputMode="decimal" autoComplete="off" />
        <TextInput label={m.b} value={b} onChange={(e) => setB(e.target.value)} error={errors.b} inputMode="decimal" autoComplete="off" />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button type="submit">Calculate</Button>
        <Button variant="ghost" onClick={() => { setA(''); setB(''); setErrors({}); setResult(null); }}>Reset</Button>
      </div>

      <div aria-live="polite">
        {result && !result.ok && <Alert tone="error">{result.message}</Alert>}
        {result?.ok && (
          <div className="space-y-3">
            <Stat label={m.sentence} value={result.display} tone="brand" />
            <p className="text-sm text-muted">Working: <span className="font-mono text-ink">{result.formula} = {result.display}</span></p>
          </div>
        )}
      </div>
    </form>
  );
}
