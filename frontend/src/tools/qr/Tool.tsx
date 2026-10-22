import { useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Select, TextArea } from '@/components/ui/Fields';
import { Icon } from '@/components/ui/Icon';
import { downloadBlob } from '@/lib/files';
import { QR_MAX_CHARS, QR_MAX_SIZE, QR_MIN_SIZE, clampSize, darkOnLight, hasGoodContrast, validateQrText } from './logic';
import type { ErrorCorrection } from './logic';

export default function QrTool() {
  const [text, setText] = useState('https://example.com');
  const [size, setSize] = useState(320);
  const [margin, setMargin] = useState(2);
  const [ec, setEc] = useState<ErrorCorrection>('M');
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const [error, setError] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  const problem = validateQrText(text);
  const options = { errorCorrectionLevel: ec, margin, color: { dark: fg, light: bg } };

  useEffect(() => {
    if (problem) {
      setError(null);
      return undefined;
    }
    let cancelled = false;
    const t = window.setTimeout(async () => {
      try {
        const QRCode = (await import('qrcode')).default;
        if (cancelled || !canvas.current) return;
        await QRCode.toCanvas(canvas.current, text, { ...options, width: clampSize(size) });
        setError(null);
      } catch {
        if (!cancelled) setError('This text does not fit in a QR code at the chosen error-correction level. Shorten it or use level L.');
      }
    }, 150);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, size, margin, ec, fg, bg, problem]);

  const png = () => canvas.current?.toBlob((b) => b && downloadBlob(b, 'qr-code.png'), 'image/png');
  const svg = async () => {
    const QRCode = (await import('qrcode')).default;
    const markup = await QRCode.toString(text, { ...options, type: 'svg' });
    downloadBlob(new Blob([markup], { type: 'image/svg+xml' }), 'qr-code.svg');
  };

  const lowContrast = !hasGoodContrast(fg, bg);
  const inverted = !darkOnLight(fg, bg);
  const ready = !problem && !error;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-5">
        <TextArea
          label="Text or link"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          error={text !== '' ? problem : null}
          hint={`${text.length} / ${QR_MAX_CHARS} characters`}
          maxLength={QR_MAX_CHARS + 200}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="qs" className="mb-1.5 block text-sm font-semibold text-ink">Size: {clampSize(size)} px</label>
            <input id="qs" type="range" min={QR_MIN_SIZE} max={QR_MAX_SIZE} step={16} value={size} onChange={(e) => setSize(Number(e.target.value))} className="h-11 w-full accent-[rgb(var(--brand))]" />
          </div>
          <div>
            <label htmlFor="qm" className="mb-1.5 block text-sm font-semibold text-ink">Quiet margin: {margin}</label>
            <input id="qm" type="range" min={0} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="h-11 w-full accent-[rgb(var(--brand))]" />
          </div>
          <Select label="Error correction" value={ec} onChange={(e) => setEc(e.target.value as ErrorCorrection)} hint="Higher levels survive more damage but make a denser code.">
            <option value="L">L – low (7%)</option>
            <option value="M">M – medium (15%)</option>
            <option value="Q">Q – quartile (25%)</option>
            <option value="H">H – high (30%)</option>
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="qf" className="mb-1.5 block text-sm font-semibold text-ink">Code colour</label>
              <input id="qf" type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="h-11 w-full cursor-pointer rounded-xl border border-line bg-surface p-1" />
            </div>
            <div>
              <label htmlFor="qb" className="mb-1.5 block text-sm font-semibold text-ink">Background</label>
              <input id="qb" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="h-11 w-full cursor-pointer rounded-xl border border-line bg-surface p-1" />
            </div>
          </div>
        </div>
        {lowContrast && <Alert tone="warn">The contrast between the two colours is low. The code may not scan. Use a dark code on a light background.</Alert>}
        {!lowContrast && inverted && <Alert tone="warn">A light code on a dark background is not read by some scanners. Test it before printing.</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </div>

      <div className="flex flex-col items-center gap-5">
        <div className="flex w-full items-center justify-center rounded-2xl border border-line bg-sunken p-4 sm:p-6">
          {problem ? (
            <p className="py-16 text-center text-sm text-muted">{problem}</p>
          ) : (
            <canvas ref={canvas} aria-label="Generated QR code" role="img" className="h-auto max-w-full rounded-lg" style={{ maxWidth: '100%', height: 'auto' }} />
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button onClick={png} disabled={!ready}><Icon name="download" size={16} /> Download PNG</Button>
          <Button variant="secondary" onClick={svg} disabled={!ready}><Icon name="download" size={16} /> Download SVG</Button>
        </div>
        <p className="text-center text-xs text-muted">Scan the preview with your phone before you print or share it.</p>
      </div>
    </div>
  );
}
