import { useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Icon } from '@/components/ui/Icon';
import { downloadBlob } from '@/lib/files';
import { formatBytes } from '../image-compressor/logic';

const LIMIT = 40 * 1024 * 1024;

export default function HeicToJpgTool() {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(90);
  const [result, setResult] = useState<{ blob: Blob; width: number; height: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const add = (files: File[]) => {
    const picked = files[0];
    if (!picked) return;
    setResult(null); setError('');
    if (!/\.(heic|heif)$/i.test(picked.name) && !['image/heic', 'image/heif'].includes(picked.type)) { setFile(null); setError('Choose a HEIC or HEIF image.'); return; }
    if (picked.size > LIMIT) { setFile(null); setError('This file is larger than 40 MB.'); return; }
    setFile(picked);
  };

  const convert = async () => {
    if (!file) return;
    setBusy(true); setError('');
    try {
      if (typeof createImageBitmap !== 'function') throw new Error('This browser does not support local image conversion. Try a current version of Safari, Chrome or Edge.');
      const bitmap = await createImageBitmap(file);
      try {
        if (bitmap.width * bitmap.height > 80_000_000) throw new Error('This image has too many pixels for safe conversion in a browser tab.');
        const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas image conversion is not available in this browser.');
        context.fillStyle = '#fff'; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(bitmap, 0, 0);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality / 100));
        if (!blob) throw new Error('The browser could not encode this image as JPG.');
        setResult({ blob, width: bitmap.width, height: bitmap.height });
      } finally { bitmap.close(); }
    } catch (reason) {
      const detail = reason instanceof Error ? reason.message : 'Unknown image format error.';
      setError(/decode|unsupported|could not be decoded|not supported/i.test(detail)
        ? 'This browser cannot decode HEIC/HEIF files on this device. Try Safari on macOS or iOS, or convert the image with your device’s Photos app first.'
        : detail);
    } finally { setBusy(false); }
  };

  return <div className="space-y-6">
    <Dropzone accept="image/heic,image/heif,.heic,.heif" multiple={false} title="Choose a HEIC image or drop it here" hint="HEIC or HEIF · up to 40 MB · converted locally" onFiles={add} disabled={busy} />
    {file && <div className="rounded-xl border border-line bg-sunken p-4"><p className="truncate font-semibold text-ink">{file.name}</p><p className="text-sm text-muted">{formatBytes(file.size)}</p></div>}
    <div className="max-w-sm"><label htmlFor="heic-quality" className="mb-1.5 block text-sm font-semibold text-ink">JPG quality: {quality}%</label><input id="heic-quality" type="range" min={50} max={100} step={5} value={quality} onChange={(event) => { setQuality(Number(event.target.value)); setResult(null); }} className="h-10 w-full accent-[rgb(var(--brand))]" /><p className="text-xs text-muted">Higher quality can create larger files. Transparent areas become white.</p></div>
    <div className="flex flex-wrap gap-3"><Button onClick={convert} disabled={!file || busy}>{busy ? 'Converting…' : 'Convert to JPG'}</Button>{result && file && <Button variant="secondary" onClick={() => downloadBlob(result.blob, `${file.name.replace(/\.(heic|heif)$/i, '') || 'image'}.jpg`)}><Icon name="download" size={16} /> Download JPG</Button>}</div>
    {error && <Alert tone="error">{error}</Alert>}
    {result && file && <Alert tone="ok">Converted {result.width} × {result.height} px · {formatBytes(file.size)} → {formatBytes(result.blob.size)}.</Alert>}
    <Alert tone="info">HEIC decoding depends on the image formats supported by your browser and operating system. Photos are not uploaded. EXIF metadata is removed during conversion.</Alert>
  </div>;
}
