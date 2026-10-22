import { useMemo, useState } from 'react';
import { EU_VAT_COUNTRIES, EU_VAT_SOURCE } from '@toolnest/shared';
import { Alert, CopyButton, Stat } from '@/components/ui/Feedback';
import { TextInput, Select, Segmented } from '@/components/ui/Fields';
import { parseVatNumber, calculateVat } from './logic';
import type { VatMode } from './logic';

const numberFormat = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const formatAmount = (value: number) => numberFormat.format(value);

export default function EuVatTool() {
  const [mode, setMode] = useState<VatMode>('add');
  const [countryCode, setCountryCode] = useState('DE');
  const [customRate, setCustomRate] = useState('');
  const [amount, setAmount] = useState('100');

  const country = EU_VAT_COUNTRIES.find((item) => item.code === countryCode);
  const rateText = country ? String(country.standardRate) : customRate;
  const parsedAmount = parseVatNumber(amount);
  const parsedRate = parseVatNumber(rateText);
  const result = useMemo(
    () => parsedAmount === null || parsedRate === null ? null : calculateVat(parsedAmount, parsedRate, mode),
    [parsedAmount, parsedRate, mode],
  );
  const amountError = amount !== '' && (parsedAmount === null || parsedAmount < 0)
    ? 'Enter a valid amount of zero or more. A decimal comma or dot is accepted.'
    : null;
  const rateError = parsedRate === null || parsedRate < 0 || parsedRate > 100
    ? 'Enter a VAT rate from 0% to 100%.'
    : null;

  const copyText = result
    ? `Net: ${formatAmount(result.net)}\nVAT (${formatAmount(parsedRate ?? 0)}%): ${formatAmount(result.vat)}\nGross: ${formatAmount(result.gross)}`
    : '';

  return (
    <div className="space-y-6">
      <Segmented
        label="Calculation"
        value={mode}
        onChange={setMode}
        options={[{ value: 'add', label: 'Add VAT to a net price' }, { value: 'remove', label: 'Remove VAT from a gross price' }]}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="EU country (standard rate)" value={countryCode} onChange={(event) => setCountryCode(event.target.value)}>
          {EU_VAT_COUNTRIES.map((item) => <option key={item.code} value={item.code}>{item.name} — {item.standardRate}%</option>)}
          <option value="custom">Custom rate (reduced or non-EU)</option>
        </Select>
        {countryCode === 'custom' ? (
          <TextInput label="VAT rate (%)" inputMode="decimal" value={customRate} onChange={(event) => setCustomRate(event.target.value)} error={rateError} placeholder="e.g. 20 or 20,5" />
        ) : (
          <TextInput label="VAT rate (%)" value={rateText} readOnly hint="Using the selected country's standard rate." />
        )}
      </div>

      <div className="max-w-sm">
        <TextInput
          label={mode === 'add' ? 'Net price before VAT' : 'Gross price including VAT'}
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          error={amountError}
          hint="Enter the amount in your own currency. Use a comma or dot for decimals."
          placeholder="100,00"
        />
      </div>

      {rateError && countryCode === 'custom' && <Alert tone="error">{rateError}</Alert>}
      {result && !amountError && !rateError && (
        <section aria-live="polite" aria-label="VAT calculation result" className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Net price" value={formatAmount(result.net)} />
            <Stat label={`VAT (${formatAmount(parsedRate ?? 0)}%)`} value={formatAmount(result.vat)} tone="brand" />
            <Stat label="Gross total" value={formatAmount(result.gross)} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-soft px-4 py-3 text-sm text-brand-strong">
            <span>{mode === 'add' ? `${formatAmount(result.net)} + ${formatAmount(result.vat)} VAT = ${formatAmount(result.gross)}` : `${formatAmount(result.gross)} including VAT = ${formatAmount(result.net)} net + ${formatAmount(result.vat)} VAT`}</span>
            <CopyButton text={copyText} label="Copy result" />
          </div>
        </section>
      )}

      <div className="space-y-3 border-t border-line pt-4">
        <Alert tone="info">Standard rate presets are for general estimates. Reduced rates, exemptions and territorial rules depend on the goods or service and may differ within a country.</Alert>
        <p className="text-xs leading-5 text-muted">
          EU standard VAT rates last checked 13 July 2026.{' '}
          <a href={EU_VAT_SOURCE.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline underline-offset-2">Check the European Commission’s country rates</a>.
        </p>
      </div>
    </div>
  );
}
