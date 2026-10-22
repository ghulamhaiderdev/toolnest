import { useMemo, useState } from 'react';
import { EU_VAT_COUNTRIES, EU_VAT_SOURCE } from '@toolnest/shared';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, Select, Segmented, TextArea, TextInput } from '@/components/ui/Fields';
import { Icon } from '@/components/ui/Icon';
import { parseVatNumber } from '../eu-vat/logic';
import './print.css';

type Treatment = 'domestic' | 'reverse-charge';

const today = new Date().toISOString().slice(0, 10);
const defaultInvoiceNumber = `INV-${today.replaceAll('-', '')}`;

export default function CrossBorderInvoiceTool() {
  const [treatment, setTreatment] = useState<Treatment>('domestic');
  const [sellerCountry, setSellerCountry] = useState('DE');
  const [buyerCountry, setBuyerCountry] = useState('FR');
  const [rateOverride, setRateOverride] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(defaultInvoiceNumber);
  const [invoiceDate, setInvoiceDate] = useState(today);
  const [sellerName, setSellerName] = useState('');
  const [sellerVatId, setSellerVatId] = useState('');
  const [buyerName, setBuyerName] = useState('');
  const [buyerVatId, setBuyerVatId] = useState('');
  const [description, setDescription] = useState('');
  const [netAmount, setNetAmount] = useState('1000');
  const [currency, setCurrency] = useState('EUR');
  const [viesConfirmed, setViesConfirmed] = useState(false);
  const [eligibleConfirmed, setEligibleConfirmed] = useState(false);

  const seller = EU_VAT_COUNTRIES.find((country) => country.code === sellerCountry);
  const parsedNet = parseVatNumber(netAmount);
  const customRate = rateOverride.trim() === '' ? null : parseVatNumber(rateOverride);
  const rate = customRate ?? seller?.standardRate ?? 0;
  const amountError = netAmount !== '' && (parsedNet === null || parsedNet < 0)
    ? 'Enter a valid amount of zero or more.'
    : null;
  const rateError = treatment === 'domestic' && rateOverride.trim() !== '' &&
    (customRate === null || customRate < 0 || customRate > 100)
    ? 'Enter a valid VAT rate from 0% to 100%.'
    : null;
  const reverseChargeErrors = treatment === 'reverse-charge'
    ? [
      sellerCountry === buyerCountry ? 'Choose different seller and buyer countries for this cross-border scenario.' : '',
      !sellerVatId.trim() ? 'Enter the seller VAT ID.' : '',
      !buyerVatId.trim() ? 'Enter the buyer VAT ID.' : '',
      !viesConfirmed ? 'Check the buyer VAT ID in VIES and confirm the check.' : '',
      !eligibleConfirmed ? 'Confirm that you independently verified this supply qualifies for reverse charge.' : '',
    ].filter(Boolean)
    : [];
  const canPreview = Boolean(
    invoiceNumber.trim() && invoiceDate && sellerName.trim() && buyerName.trim() && description.trim() &&
    currency.trim() && /^[A-Za-z]{3}$/.test(currency.trim()) && parsedNet !== null && parsedNet >= 0 &&
    !amountError && !rateError && reverseChargeErrors.length === 0,
  );
  const vatAmount = useMemo(() => {
    if (!canPreview || parsedNet === null || treatment === 'reverse-charge') return 0;
    return Math.round((parsedNet * rate / 100 + Number.EPSILON) * 100) / 100;
  }, [canPreview, parsedNet, treatment, rate]);
  const total = (parsedNet ?? 0) + vatAmount;
  const currencyCode = currency.trim().toUpperCase();

  const formatMoney = (amount: number) => {
    try {
      return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(amount);
    } catch {
      return `${currencyCode} ${amount.toFixed(2)}`;
    }
  };

  const clearReverseChargeChecks = () => {
    setViesConfirmed(false);
    setEligibleConfirmed(false);
  };

  return (
    <div className="space-y-6">
      <div className="no-print space-y-5">
        <Segmented
          label="VAT treatment estimate"
          value={treatment}
          onChange={(value) => setTreatment(value)}
          options={[
            { value: 'domestic', label: 'Domestic VAT' },
            { value: 'reverse-charge', label: 'Potential EU reverse charge' },
          ]}
        />

        <section className="space-y-4 rounded-xl border border-line p-4">
          <h2 className="font-bold text-ink">Invoice details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Invoice number" value={invoiceNumber} onChange={(event) => setInvoiceNumber(event.target.value)} />
            <TextInput label="Invoice date" type="date" value={invoiceDate} onChange={(event) => setInvoiceDate(event.target.value)} />
          </div>
          <TextArea label="Goods or services supplied" value={description} onChange={(event) => setDescription(event.target.value)} rows={2} placeholder="Describe what you supplied" />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Net amount" inputMode="decimal" value={netAmount} onChange={(event) => setNetAmount(event.target.value)} error={amountError} hint="Decimal comma or dot accepted." />
            <TextInput label="Currency code" value={currency} onChange={(event) => setCurrency(event.target.value.toUpperCase().slice(0, 3))} maxLength={3} hint="Three-letter code, for example EUR or USD." error={currency !== '' && !/^[A-Za-z]{3}$/.test(currency) ? 'Enter a three-letter currency code.' : null} />
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-2">
          <section className="space-y-4 rounded-xl border border-line p-4">
            <h2 className="font-bold text-ink">Seller</h2>
            <TextInput label="Business name" value={sellerName} onChange={(event) => setSellerName(event.target.value)} autoComplete="organization" />
            <Select label="EU country" value={sellerCountry} onChange={(event) => { setSellerCountry(event.target.value); clearReverseChargeChecks(); }}>
              {EU_VAT_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
            </Select>
            {treatment === 'reverse-charge' && <TextInput label="Seller VAT ID" value={sellerVatId} onChange={(event) => setSellerVatId(event.target.value)} placeholder="Country prefix and number" autoComplete="off" />}
            {treatment === 'domestic' && <TextInput label={`VAT rate (%) · ${seller?.name ?? 'seller country'} standard rate`} inputMode="decimal" value={rateOverride || String(seller?.standardRate ?? '')} onChange={(event) => setRateOverride(event.target.value)} error={rateError} hint="Edit this to estimate a known reduced or other applicable rate." />}
          </section>

          <section className="space-y-4 rounded-xl border border-line p-4">
            <h2 className="font-bold text-ink">Buyer</h2>
            <TextInput label="Business name" value={buyerName} onChange={(event) => setBuyerName(event.target.value)} autoComplete="organization" />
            <Select label="EU country" value={buyerCountry} onChange={(event) => { setBuyerCountry(event.target.value); clearReverseChargeChecks(); }}>
              {EU_VAT_COUNTRIES.map((country) => <option key={country.code} value={country.code}>{country.name}</option>)}
            </Select>
            {treatment === 'reverse-charge' && <TextInput label="Buyer VAT ID" value={buyerVatId} onChange={(event) => setBuyerVatId(event.target.value)} placeholder="Country prefix and number" autoComplete="off" />}
          </section>
        </div>

        {treatment === 'reverse-charge' && (
          <div className="space-y-3 rounded-xl border border-warn/30 bg-warn-soft p-4">
            <Alert tone="warn">A VAT ID alone does not establish eligibility. Cross-border goods and services have different rules and exceptions. This tool does not verify the number or determine the tax treatment.</Alert>
            <p className="text-sm text-ink">Check the buyer’s VAT number with the European Commission’s <a className="font-semibold text-brand underline underline-offset-2" href="https://ec.europa.eu/taxation_customs/vies/?locale=en" target="_blank" rel="noopener noreferrer">VIES service</a>, then confirm both statements:</p>
            <Checkbox label="I checked the buyer’s VAT ID in VIES and confirmed it is valid for this transaction." checked={viesConfirmed} onChange={(event) => setViesConfirmed(event.target.checked)} />
            <Checkbox label="I independently confirmed this particular supply qualifies for intra-EU reverse charge." checked={eligibleConfirmed} onChange={(event) => setEligibleConfirmed(event.target.checked)} />
            {reverseChargeErrors.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{reverseChargeErrors.map((error) => <li key={error}>{error}</li>)}</ul>}
          </div>
        )}

        {rateError && <Alert tone="error">{rateError}</Alert>}
        {!canPreview && <p className="text-sm text-muted">Complete the required invoice details{treatment === 'reverse-charge' ? ' and confirmations' : ''} to preview the estimate.</p>}
      </div>

      {canPreview && (
        <section className="invoice-print rounded-xl border border-line bg-surface p-5 sm:p-7" aria-label="Invoice estimate preview">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand">Invoice estimate</p>
              <h2 className="mt-2 text-2xl font-extrabold text-ink">{sellerName}</h2>
              <p className="mt-1 text-sm text-muted">{seller?.name}{sellerVatId.trim() ? ` · VAT ID ${sellerVatId}` : ''}</p>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <dt className="text-muted">Invoice</dt><dd className="font-semibold text-ink">{invoiceNumber}</dd>
              <dt className="text-muted">Date</dt><dd className="font-semibold text-ink">{invoiceDate}</dd>
            </dl>
          </div>
          <div className="grid gap-5 py-5 sm:grid-cols-2">
            <div><p className="text-xs font-semibold uppercase tracking-wide text-muted">Bill to</p><p className="mt-1 font-bold text-ink">{buyerName}</p><p className="text-sm text-muted">{EU_VAT_COUNTRIES.find((country) => country.code === buyerCountry)?.name}</p>{buyerVatId.trim() && <p className="text-sm text-muted">VAT ID {buyerVatId}</p>}</div>
            <div><p className="text-xs font-semibold uppercase tracking-wide text-muted">Supply</p><p className="mt-1 whitespace-pre-wrap text-ink">{description}</p></div>
          </div>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead className="bg-sunken text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Description</th><th className="px-4 py-3 text-right">Net</th><th className="px-4 py-3 text-right">VAT</th></tr></thead>
              <tbody><tr className="border-t border-line"><td className="px-4 py-4 font-medium text-ink">{description}</td><td className="px-4 py-4 text-right tabular-nums text-ink">{formatMoney(parsedNet ?? 0)}</td><td className="px-4 py-4 text-right tabular-nums text-ink">{treatment === 'reverse-charge' ? formatMoney(0) : `${rate}% · ${formatMoney(vatAmount)}`}</td></tr></tbody>
            </table>
          </div>
          <div className="ml-auto mt-5 max-w-sm space-y-2 text-sm">
            <div className="flex justify-between gap-4 text-muted"><span>Net amount</span><span className="tabular-nums">{formatMoney(parsedNet ?? 0)}</span></div>
            <div className="flex justify-between gap-4 text-muted"><span>{treatment === 'reverse-charge' ? 'VAT · reverse charge' : `VAT · ${rate}%`}</span><span className="tabular-nums">{formatMoney(vatAmount)}</span></div>
            <div className="flex justify-between gap-4 border-t border-line pt-3 text-base font-extrabold text-ink"><span>Total due</span><span className="tabular-nums">{formatMoney(total)}</span></div>
          </div>
          {treatment === 'reverse-charge' && <p className="mt-5 rounded-lg bg-brand-soft p-3 text-sm font-semibold text-brand-strong">Reverse charge — VAT to be accounted for by the customer.</p>}
          <p className="mt-5 border-t border-line pt-3 text-xs leading-5 text-muted">Estimate only. Confirm invoice requirements and VAT treatment with the relevant tax authority or a qualified adviser.</p>
        </section>
      )}

      <div className="no-print space-y-3 border-t border-line pt-4">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => window.print()} disabled={!canPreview}><Icon name="download" size={16} /> Print / Save PDF</Button>
        </div>
        <Alert tone="info">The invoice is prepared in this browser only. No invoice, name or VAT ID is uploaded. Domestic estimates use EU standard-rate presets last checked 13 July 2026. <a className="font-semibold underline underline-offset-2" href={EU_VAT_SOURCE.url} target="_blank" rel="noopener noreferrer">Check EU VAT rates</a>.</Alert>
        <p className="text-xs leading-5 text-muted">Reverse-charge guidance: <a className="font-semibold text-brand underline underline-offset-2" href="https://europa.eu/youreurope/business/finance-and-tax/vat/cross-border-vat/" target="_blank" rel="noopener noreferrer">European Commission cross-border VAT</a> · <a className="font-semibold text-brand underline underline-offset-2" href="https://europa.eu/youreurope/business/finance-and-tax/vat/charging-deducting-vat/index_en.htm" target="_blank" rel="noopener noreferrer">VAT invoicing basics</a>.</p>
      </div>
    </div>
  );
}
