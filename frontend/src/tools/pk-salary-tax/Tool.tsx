import { useState } from 'react';
import type { FormEvent } from 'react';
import { PK_SALARY_SLABS, PK_SALARY_TAX_SOURCE, calculateSalaryTax } from '@toolnest/shared';
import type { SalaryTaxResult } from '@toolnest/shared';
import { Alert, Stat } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Segmented, TextInput } from '@/components/ui/Fields';
import { formatMoney, formatPercent } from '@/lib/files';
import { cn } from '@/lib/cn';
import { parseNumber } from '@/tools/percentage/logic';

const pkr = (n: number) => formatMoney(n, 'PKR');

export default function PkSalaryTaxTool() {
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [amount, setAmount] = useState('150000');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SalaryTaxResult | null>(() => {
    const r = calculateSalaryTax(150000 * 12);
    return r.ok ? r.result : null;
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = parseNumber(amount);
    if (n === null) {
      setError('Enter your salary as a number, for example 150,000.');
      setResult(null);
      return;
    }
    const r = calculateSalaryTax(period === 'monthly' ? n * 12 : n);
    if (!r.ok) {
      setError(r.error);
      setResult(null);
      return;
    }
    setError(null);
    setResult(r.result);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={submit} noValidate className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Segmented label="I am entering my" value={period} onChange={setPeriod} options={[{ value: 'monthly', label: 'Monthly salary' }, { value: 'yearly', label: 'Yearly salary' }]} />
          <TextInput
            label={period === 'monthly' ? 'Monthly taxable salary (PKR)' : 'Yearly taxable salary (PKR)'}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            error={error}
            hint="Use your taxable salary, not necessarily your gross pay."
          />
        </div>
        <div className="flex gap-3">
          <Button type="submit">Calculate tax</Button>
        </div>
      </form>

      <div aria-live="polite">
        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Tax per year" value={pkr(result.annualTax)} tone="brand" />
              <Stat label="Tax per month" value={pkr(result.monthlyTax)} tone="brand" />
              <Stat label="Take-home per month" value={pkr(result.monthlyTakeHome)} sub="After this tax only" />
              <Stat label="Effective rate" value={formatPercent(result.effectiveRate)} sub={`Top slab rate ${formatPercent(result.marginalRate, 0)}`} />
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-ink">Slab-by-slab breakdown (per year)</h3>
              <div className="overflow-x-auto rounded-2xl border border-line">
                <table className="w-full min-w-[560px] text-sm">
                  <caption className="sr-only">Tax by income slab</caption>
                  <thead className="bg-sunken text-left text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3">Income slab</th>
                      <th scope="col" className="px-4 py-3 text-right">Rate</th>
                      <th scope="col" className="px-4 py-3 text-right">Your income in slab</th>
                      <th scope="col" className="px-4 py-3 text-right">Tax</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line tabular-nums">
                    {result.breakdown.map((row) => {
                      const active = row.incomeInSlab > 0;
                      return (
                        <tr key={row.slab.from} className={cn(active ? 'bg-brand-soft/60' : 'text-muted')}>
                          <th scope="row" className="px-4 py-2.5 text-left font-medium">
                            {row.slab.from === 0 ? 'Up to ' : `${pkr(row.slab.from)} to `}
                            {row.slab.to === null ? 'and above' : pkr(row.slab.to)}
                            {row.slab.from === 0 ? '' : ''}
                          </th>
                          <td className="px-4 py-2.5 text-right">{formatPercent(row.slab.rate, 0)}</td>
                          <td className="px-4 py-2.5 text-right">{active ? pkr(row.incomeInSlab) : '–'}</td>
                          <td className="px-4 py-2.5 text-right font-semibold">{active ? pkr(row.taxInSlab) : '–'}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-line bg-sunken font-bold">
                      <th scope="row" className="px-4 py-3 text-left">Total</th>
                      <td />
                      <td className="px-4 py-3 text-right">{pkr(result.annualIncome)}</td>
                      <td className="px-4 py-3 text-right">{pkr(result.annualTax)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <Alert tone="warn">
        This is an estimate for salary income only. It does not include deductions, credits, allowances, bonuses taxed separately, other income or any surcharge. Check with FBR or a tax adviser for your own case.
      </Alert>

      <div className="rounded-2xl border border-line bg-sunken p-4 text-sm leading-6 text-muted">
        <p className="font-semibold text-ink">Source of the slabs</p>
        <p className="mt-1">
          {PK_SALARY_TAX_SOURCE.documentName}, for Tax Year {PK_SALARY_TAX_SOURCE.taxYear} ({PK_SALARY_TAX_SOURCE.periodLabel}). Slabs last checked against the document on {PK_SALARY_TAX_SOURCE.verifiedOn}.{' '}
          <a href={PK_SALARY_TAX_SOURCE.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
            Open the FBR document
          </a>
          . There are {PK_SALARY_SLABS.length} slabs, from 0% up to 35%.
        </p>
      </div>
    </div>
  );
}
