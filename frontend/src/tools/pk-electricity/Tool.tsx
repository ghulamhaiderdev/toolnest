import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { TextInput } from '@/components/ui/Fields';
import { estimateElectricityBill, formatPKR } from './logic';

const n = (value: string) => Math.max(0, Number(value) || 0);

export default function PakistanElectricityTool() {
  const [units, setUnits] = useState('200');
  const [rate, setRate] = useState('35');
  const [fixed, setFixed] = useState('0');
  const [adjustment, setAdjustment] = useState('0');
  const [other, setOther] = useState('0');
  const [tax, setTax] = useState('0');
  const estimate = useMemo(() => estimateElectricityBill({ units: n(units), rate: n(rate), fixed: n(fixed), adjustment: Number(adjustment) || 0, other: Number(other) || 0, taxPercent: n(tax) }), [units, rate, fixed, adjustment, other, tax]);
  const fields = [
    <TextInput key="units" label="Units used (kWh)" type="number" min="0" step="1" value={units} onChange={(e) => setUnits(e.target.value)} />,
    <TextInput key="rate" label="Energy rate (PKR per unit)" type="number" min="0" step="0.01" value={rate} onChange={(e) => setRate(e.target.value)} hint="Replace the sample rate with the rate shown on your current bill." />,
    <TextInput key="fixed" label="Monthly fixed charges (PKR)" type="number" min="0" step="1" value={fixed} onChange={(e) => setFixed(e.target.value)} />,
    <TextInput key="adjustment" label="Fuel or other per-unit adjustment (PKR)" type="number" step="0.01" value={adjustment} onChange={(e) => setAdjustment(e.target.value)} hint="Enter a negative amount if your adjustment is a credit." />,
    <TextInput key="other" label="Other charges (PKR)" type="number" step="1" value={other} onChange={(e) => setOther(e.target.value)} />,
    <TextInput key="tax" label="Estimated tax on entered charges (%)" type="number" min="0" max="100" step="0.1" value={tax} onChange={(e) => setTax(e.target.value)} hint="Optional. Use this only if you know the applicable percentage." />,
  ];
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2">{fields}</div>
    <section aria-live="polite" className="rounded-2xl bg-brand-soft p-5 sm:p-6">
      <p className="text-sm font-semibold text-muted">Estimated bill</p>
      <p className="mt-1 text-3xl font-bold text-brand">{formatPKR(estimate.total)}</p>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div className="flex justify-between gap-3"><dt className="text-muted">Energy charges</dt><dd className="font-semibold text-ink">{formatPKR(estimate.energy)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted">Fixed + adjustments + other</dt><dd className="font-semibold text-ink">{formatPKR(estimate.fixed + estimate.adjustment * estimate.units + estimate.other)}</dd></div>
        <div className="flex justify-between gap-3"><dt className="text-muted">Entered tax estimate</dt><dd className="font-semibold text-ink">{formatPKR(estimate.tax)}</dd></div>
      </dl>
    </section>
    <Alert tone="warn">This is a customizable estimate, not an official DISCO or K-Electric bill. Pakistan tariffs, protected status, slabs, fixed charges, fuel adjustments, duties and taxes vary and change. Enter the current figures from your bill or tariff schedule. See <a className="font-semibold underline" href="https://www.nepra.org.pk/tariff/Tariff/Ex-WAPDA%20DISCOS/2026/TRF-100%20XWDISCOS%20AND%20KE%20RATIONALIZATION%20OF%20TARIFF%2011-02-2026%202935-57.pdf" target="_blank" rel="noreferrer">NEPRA’s notified schedule</a>.</Alert>
  </div>;
}
