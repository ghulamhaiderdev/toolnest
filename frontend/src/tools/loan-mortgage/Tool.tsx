import { useMemo, useState } from 'react';
import { Alert, Stat } from '@/components/ui/Feedback';
import { Select, TextInput } from '@/components/ui/Fields';
import { calculateLoan } from './logic';

const parse = (value: string) => value.trim() === '' ? null : Number(value.replaceAll(',', ''));

export default function LoanMortgageTool() {
  const [price, setPrice] = useState('300000');
  const [downPayment, setDownPayment] = useState('60000');
  const [rate, setRate] = useState('6.5');
  const [years, setYears] = useState('30');
  const [extra, setExtra] = useState('0');
  const [currency, setCurrency] = useState('USD');
  const numeric = useMemo(() => [price, downPayment, rate, years, extra].map(parse), [price, downPayment, rate, years, extra]);
  const result = useMemo(() => {
    if (numeric.some((value) => value === null || !Number.isFinite(value))) return null;
    try { return calculateLoan({ price: numeric[0]!, downPayment: numeric[1]!, annualRate: numeric[2]!, years: numeric[3]!, monthlyExtra: numeric[4]! }); }
    catch { return null; }
  }, [numeric]);
  const validation = useMemo(() => {
    if (numeric.some((value) => value === null || !Number.isFinite(value))) return 'Enter valid numbers in all fields.';
    try { calculateLoan({ price: numeric[0]!, downPayment: numeric[1]!, annualRate: numeric[2]!, years: numeric[3]!, monthlyExtra: numeric[4]! }); return ''; }
    catch (error) { return error instanceof Error ? error.message : 'Check your inputs.'; }
  }, [numeric]);
  const format = (amount: number) => {
    try { return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount); }
    catch { return `${currency} ${Math.round(amount).toLocaleString()}`; }
  };

  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2">
      <TextInput label="Home price or loan amount" value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" />
      <TextInput label="Down payment" value={downPayment} onChange={(event) => setDownPayment(event.target.value)} inputMode="decimal" hint="Use 0 for a personal loan estimate." />
      <TextInput label="Annual interest rate (%)" value={rate} onChange={(event) => setRate(event.target.value)} inputMode="decimal" />
      <Select label="Loan term" value={years} onChange={(event) => setYears(event.target.value)}>{[5, 10, 15, 20, 25, 30, 35, 40, 50].map((year) => <option key={year} value={year}>{year} years</option>)}</Select>
      <TextInput label="Extra payment each month" value={extra} onChange={(event) => setExtra(event.target.value)} inputMode="decimal" hint="Optional principal overpayment." />
      <Select label="Display currency" value={currency} onChange={(event) => setCurrency(event.target.value)}>{['USD', 'EUR', 'GBP', 'PKR', 'CAD', 'AUD', 'INR', 'AED'].map((code) => <option key={code}>{code}</option>)}</Select>
    </div>
    {validation && <Alert tone="error">{validation}</Alert>}
    {result && <section aria-live="polite" className="space-y-4"><div className="grid gap-3 sm:grid-cols-2"><Stat label="Estimated monthly payment" value={format(result.monthlyPayment)} tone="brand" sub="Principal, interest and optional extra payment" /><Stat label="Loan principal" value={format(result.principal)} /></div><div className="grid gap-3 sm:grid-cols-3"><Stat label="Principal & interest" value={format(result.monthlyPrincipalInterest)} /><Stat label="Total interest" value={format(result.totalInterest)} /><Stat label="Total of payments" value={format(result.totalPaid)} sub={`${result.payments} monthly payments`} /></div></section>}
    <Alert tone="info">Estimate only: fixed rate and equal monthly payments assumed. Taxes, insurance, fees, variable rates and local lending rules are not included. Actual lender quotes may differ.</Alert>
  </div>;
}
