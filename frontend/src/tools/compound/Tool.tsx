import { useState } from 'react';
import type { FormEvent } from 'react';
import { Alert, Stat } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Select, TextInput } from '@/components/ui/Fields';
import { formatMoney } from '@/lib/files';
import { parseNumber } from '@/tools/percentage/logic';
import { calculateCompound } from './logic';
import type { Compounding, CompoundOutcome } from './logic';

const CURRENCIES = ['PKR', 'EUR', 'GBP', 'USD'];

const DEFAULTS = { principal: '100000', rate: '10', years: '5', deposit: '0' };

function run(principal: string, rate: string, years: string, deposit: string, n: Compounding): CompoundOutcome {
  const p = parseNumber(principal);
  const r = parseNumber(rate);
  const y = parseNumber(years);
  const d = parseNumber(deposit === '' ? '0' : deposit);
  if (p === null || r === null || y === null || d === null) return { ok: false, message: 'Enter valid numbers in every field.' };
  return calculateCompound({ principal: p, annualRatePercent: r, years: y, compoundsPerYear: n, monthlyDeposit: d });
}

export default function CompoundTool() {
  const [principal, setPrincipal] = useState(DEFAULTS.principal);
  const [rate, setRate] = useState(DEFAULTS.rate);
  const [years, setYears] = useState(DEFAULTS.years);
  const [deposit, setDeposit] = useState(DEFAULTS.deposit);
  const [n, setN] = useState<Compounding>(12);
  const [currency, setCurrency] = useState('PKR');
  const [outcome, setOutcome] = useState<CompoundOutcome>(() => run(DEFAULTS.principal, DEFAULTS.rate, DEFAULTS.years, DEFAULTS.deposit, 12));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setOutcome(run(principal, rate, years, deposit, n));
  };
  const money = (v: number) => formatMoney(v, currency);
  const rows = outcome.ok ? outcome.result.rows : [];
  const maxBalance = rows.length ? Math.max(...rows.map((r) => r.balance)) : 1;

  return (
    <div className="space-y-8">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextInput label="Starting amount" value={principal} onChange={(e) => setPrincipal(e.target.value)} inputMode="decimal" />
          <TextInput label="Monthly deposit (optional)" value={deposit} onChange={(e) => setDeposit(e.target.value)} inputMode="decimal" hint="Added at the end of each month." />
          <TextInput label="Yearly interest rate (%)" value={rate} onChange={(e) => setRate(e.target.value)} inputMode="decimal" />
          <TextInput label="Years" value={years} onChange={(e) => setYears(e.target.value)} inputMode="numeric" hint="Whole years, 1 to 100." />
          <Select label="Compounding" value={String(n)} onChange={(e) => setN(Number(e.target.value) as Compounding)}>
            <option value="1">Yearly</option>
            <option value="2">Half-yearly</option>
            <option value="4">Quarterly</option>
            <option value="12">Monthly</option>
            <option value="365">Daily</option>
          </Select>
          <Select label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Calculate</Button>
          <Button variant="ghost" onClick={() => { setPrincipal(DEFAULTS.principal); setRate(DEFAULTS.rate); setYears(DEFAULTS.years); setDeposit(DEFAULTS.deposit); setN(12); setOutcome(run(DEFAULTS.principal, DEFAULTS.rate, DEFAULTS.years, DEFAULTS.deposit, 12)); }}>
            Reset
          </Button>
        </div>
      </form>

      <div aria-live="polite">
        {!outcome.ok && <Alert tone="error">{outcome.message}</Alert>}
        {outcome.ok && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="Final balance" value={money(outcome.result.finalBalance)} tone="brand" />
              <Stat label="Total deposits" value={money(outcome.result.totalDeposits)} sub="Starting amount plus deposits" />
              <Stat label="Interest earned" value={money(outcome.result.interestEarned)} />
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-ink">Growth by year</h3>
              <div className="flex h-44 items-end gap-1 rounded-2xl border border-line bg-sunken p-3 sm:gap-1.5" aria-hidden="true">
                {rows.map((r) => (
                  <div key={r.year} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`Year ${r.year}: ${money(r.balance)}`}>
                    <div className="w-full rounded-t bg-accent" style={{ height: `${(r.interest / maxBalance) * 100}%` }} />
                    <div className="w-full bg-brand" style={{ height: `${(r.deposits / maxBalance) * 100}%` }} />
                  </div>
                ))}
              </div>
              <p className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
                <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-brand" />Deposits</span>
                <span><span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-sm bg-accent" />Interest</span>
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-line">
              <table className="w-full min-w-[480px] text-sm">
                <caption className="sr-only">Balance at the end of each year</caption>
                <thead className="bg-sunken text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3">Year</th>
                    <th scope="col" className="px-4 py-3 text-right">Deposits</th>
                    <th scope="col" className="px-4 py-3 text-right">Interest</th>
                    <th scope="col" className="px-4 py-3 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line tabular-nums">
                  {rows.map((r) => (
                    <tr key={r.year}>
                      <th scope="row" className="px-4 py-2.5 text-left font-semibold">{r.year}</th>
                      <td className="px-4 py-2.5 text-right">{money(r.deposits)}</td>
                      <td className="px-4 py-2.5 text-right">{money(r.interest)}</td>
                      <td className="px-4 py-2.5 text-right font-semibold">{money(r.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
