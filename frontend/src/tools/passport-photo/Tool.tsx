import { useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Select, TextInput } from '@/components/ui/Fields';
import { downloadBlob } from '@/lib/files';

const MAX_BYTES = 15 * 1024 * 1024;
type Background = 'white' | '#d9efff' | '#e7e7e7';

export default function PassportPhotoTool() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [widthMm, setWidthMm] = useState('35');
  const [heightMm, setHeightMm] = useState('45');
  const [dpi, setDpi] = useState('300');
  const [background, setBackground] = useState<Background>('white');
  const [result, setResult] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => () => { if (sourceUrl) URL.revokeObjectURL(sourceUrl); }, [sourceUrl]);
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl); }, [previewUrl]);

  const choose = (files: File[]) => {
    const picked = files[0]; setError(''); setResult(null);
    if (!picked) return;
    if (!picked.type.startsWith('image/')) { setError('Choose an image file.'); return; }
    if (picked.size > MAX_BYTES) { setError('Choose an image smaller than 15 MB.'); return; }
    setFile(picked); setSourceUrl(URL.createObjectURL(picked));
  };

  const resize = async () => {
    if (!sourceUrl || !file) return;
    const w = Number(widthMm), h = Number(heightMm), resolution = Number(dpi);
    if (!Number.isFinite(w) || !Number.isFinite(h) || w < 10 || h < 10 || w > 100 || h > 150) { setError('Enter dimensions between 10 and 100 mm wide and 10 and 150 mm high.'); return; }
    if (![150, 200, 300, 600].includes(resolution)) { setError('Choose a supported output resolution.'); return; }
    setError(''); setResult(null);
    try {
      const image = new Image(); image.src = sourceUrl; await image.decode();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const outW = Math.round(w / 25.4 * resolution), outH = Math.round(h / 25.4 * resolution);
      canvas.width = outW; canvas.height = outH;
      const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Canvas is not available in this browser.');
      ctx.fillStyle = background; ctx.fillRect(0, 0, outW, outH);
      const scale = Math.min(outW / image.naturalWidth, outH / image.naturalHeight);
      const drawW = image.naturalWidth * scale, drawH = image.naturalHeight * scale;
      ctx.drawImage(image, (outW - drawW) / 2, (outH - drawH) / 2, drawW, drawH);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Could not create the resized image.')), 'image/jpeg', 0.94));
      setResult(blob); setPreviewUrl(URL.createObjectURL(blob));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not resize this image.'); }
  };

  const px = `${Math.round(Number(widthMm) / 25.4 * Number(dpi))} × ${Math.round(Number(heightMm) / 25.4 * Number(dpi))} px`;
  return <div className="space-y-6">
    <Dropzone accept="image/*" multiple={false} title="Choose a portrait or drop it here" hint="Image · up to 15 MB · processed on this device" onFiles={choose} />
    {file && <p className="truncate text-sm text-muted">Selected: {file.name}</p>}
    <div className="grid gap-4 sm:grid-cols-2">
      <TextInput label="Photo width (mm)" type="number" min="10" max="100" step="1" value={widthMm} onChange={(e) => setWidthMm(e.target.value)} />
      <TextInput label="Photo height (mm)" type="number" min="10" max="150" step="1" value={heightMm} onChange={(e) => setHeightMm(e.target.value)} />
      <Select label="Print resolution" value={dpi} onChange={(e) => setDpi(e.target.value)}><option value="150">150 DPI · smaller file</option><option value="200">200 DPI</option><option value="300">300 DPI · print quality</option><option value="600">600 DPI · high resolution</option></Select>
      <Select label="Background color" value={background} onChange={(e) => setBackground(e.target.value as Background)}><option value="white">White</option><option value="#d9efff">Light blue</option><option value="#e7e7e7">Light gray</option></Select>
    </div>
    <p className="text-sm text-muted">Output size: {px}. The entire photo is fitted inside the selected dimensions, with no automatic face crop.</p>
    <Button onClick={resize} disabled={!file}>Resize passport photo</Button>
    {error && <Alert tone="error">{error}</Alert>}
    {previewUrl && result && <div className="flex flex-wrap items-start gap-4 rounded-xl border border-line bg-sunken p-4"><img src={previewUrl} alt="Resized passport photo preview" className="max-h-72 w-auto rounded-lg border border-line" /><div className="space-y-3"><p className="text-sm text-muted">JPEG · {px} · {(result.size / 1024).toFixed(0)} KB</p><Button variant="secondary" onClick={() => downloadBlob(result, `passport-photo-${widthMm}x${heightMm}mm.jpg`)}>Download photo</Button></div></div>}
    <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
    <Alert tone="info">Photo requirements vary by passport authority and visa type. This tool only resizes and adds a plain background; it does not verify facial position, expression, lighting, head size or acceptance rules. Check the official application requirements before submitting.</Alert>
  </div>;
}
