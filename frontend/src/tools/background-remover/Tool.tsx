import { useEffect, useRef, useState } from 'react';
import type { ProgressInfo } from '@huggingface/transformers';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Icon } from '@/components/ui/Icon';
import { downloadBlob } from '@/lib/files';
import { formatBytes } from '../image-compressor/logic';

const MAX_BYTES = 25 * 1024 * 1024;
const MAX_PIXELS = 25_000_000;
const MODEL_ID = 'xrds/isnet-general-onnx-int8';

type ImageInput = { width: number; height: number; channels: number; data: Uint8Array | Uint8ClampedArray };
type Remover = (image: Blob) => Promise<ImageInput>;
let removerPromise: Promise<Remover> | undefined;

async function getRemover(onProgress: (progress: ProgressInfo) => void): Promise<Remover> {
  if (!removerPromise) {
    removerPromise = (async () => {
      const { pipeline } = await import('@huggingface/transformers');
      const options = { dtype: 'q8' as const, progress_callback: onProgress };
      const hasWebGpu = Boolean((navigator as Navigator & { gpu?: unknown }).gpu);
      if (hasWebGpu) {
        try {
          const remover = await pipeline('background-removal', MODEL_ID, { ...options, device: 'webgpu' });
          return async (image: Blob) => await remover(image) as ImageInput;
        } catch {
          // Some browsers expose WebGPU but cannot initialize this model; fall back to WASM.
        }
      }
      const remover = await pipeline('background-removal', MODEL_ID, { ...options, device: 'wasm' });
      return async (image: Blob) => await remover(image) as ImageInput;
    })().catch((error: unknown) => {
      removerPromise = undefined;
      throw error;
    });
  }
  const promise = removerPromise;
  if (!promise) throw new Error('Could not initialize the AI model.');
  return promise;
}

export default function BackgroundRemoverTool() {
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [phase, setPhase] = useState<'idle' | 'loading' | 'processing' | 'done'>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const busy = phase === 'loading' || phase === 'processing';
  const latestUrl = useRef('');

  useEffect(() => {
    if (!file) { setSourceUrl(''); return; }
    const url = URL.createObjectURL(file);
    setSourceUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => () => { if (latestUrl.current) URL.revokeObjectURL(latestUrl.current); }, []);

  const resetResult = () => {
    if (latestUrl.current) URL.revokeObjectURL(latestUrl.current);
    latestUrl.current = '';
    setResultUrl(''); setResultBlob(null); setDimensions(null);
  };

  const addFiles = (files: File[]) => {
    const picked = files[0];
    if (!picked) return;
    resetResult(); setError(''); setPhase('idle'); setProgress(0);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(picked.type)) {
      setFile(null); setError('Choose a JPG, PNG or WebP image.'); return;
    }
    if (picked.size > MAX_BYTES) { setFile(null); setError('Choose an image smaller than 25 MB.'); return; }
    setFile(picked);
  };

  const removeBackground = async () => {
    if (!file) return;
    setError(''); resetResult(); setProgress(0); setPhase('loading');
    try {
      const bitmap = await createImageBitmap(file);
      if (bitmap.width * bitmap.height > MAX_PIXELS) {
        bitmap.close();
        throw new Error('This image is over 25 megapixels. Resize it first to keep browser memory use manageable.');
      }
      bitmap.close();

      const remover = await getRemover((info) => {
        if (info.status === 'progress') setProgress(Math.max(0, Math.min(100, Math.round(info.progress))));
      });
      setPhase('processing');
      const cutout = await remover(file);
      if (cutout.channels !== 4) throw new Error('The AI model returned an unsupported image format. Please try again.');
      const canvas = document.createElement('canvas'); canvas.width = cutout.width; canvas.height = cutout.height;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable in this browser.');
      const pixels = new Uint8ClampedArray(cutout.width * cutout.height * 4);
      pixels.set(cutout.data);
      context.putImageData(new ImageData(pixels, cutout.width, cutout.height), 0, 0);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Could not export the transparent PNG.');
      const url = URL.createObjectURL(blob);
      latestUrl.current = url;
      setResultUrl(url); setResultBlob(blob); setDimensions({ width: cutout.width, height: cutout.height }); setPhase('done');
    } catch (reason) {
      setPhase('idle');
      const message = reason instanceof Error ? reason.message : 'Could not remove the image background.';
      setError(/fetch|network|download|load.*model|HTTP|404/i.test(message)
        ? 'Could not download the AI model. Check your internet connection and try again. The image itself is not uploaded.'
        : message);
    }
  };

  const download = () => {
    if (!resultBlob || !file) return;
    downloadBlob(resultBlob, `${file.name.replace(/\.[^.]+$/, '') || 'image'}-background-removed.png`);
  };

  return <div className="space-y-6">
    <Dropzone accept="image/jpeg,image/png,image/webp" multiple={false} title="Choose a photo or drop it here" hint="JPG, PNG or WebP · up to 25 MB · transparent PNG output" disabled={busy} onFiles={addFiles} />
    {error && <Alert tone="error">{error}</Alert>}
    {file && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-sunken p-4"><div className="min-w-0"><p className="truncate font-semibold text-ink">{file.name}</p><p className="text-sm text-muted">{formatBytes(file.size)}{dimensions ? ` · ${dimensions.width} × ${dimensions.height} px` : ''}</p></div><Button variant="ghost" disabled={busy} onClick={() => { setFile(null); setError(''); setPhase('idle'); resetResult(); }}>Remove</Button></div>}
    {busy && <div className="rounded-2xl border border-line bg-sunken p-5" role="status" aria-live="polite"><div className="flex items-center gap-3"><span className="h-5 w-5 animate-spin rounded-full border-2 border-brand/30 border-t-brand" /><div><p className="font-semibold text-ink">{phase === 'loading' ? 'Preparing AI background remover…' : 'Removing background…'}</p><p className="mt-1 text-sm text-muted">{phase === 'loading' ? 'First use downloads about 42 MB of model weights. A browser without WebGPU may also download a larger processing runtime. These files may be cached by your browser.' : 'This can take a little while on older devices.'}</p></div></div>{phase === 'loading' && <div className="mt-4 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="AI model download progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} /></div>}</div>}
    <div className="flex flex-wrap gap-3"><Button onClick={removeBackground} disabled={!file || busy}>{busy ? phase === 'loading' ? 'Loading model…' : 'Removing background…' : 'Remove background'}</Button>{resultBlob && <Button variant="secondary" onClick={download}><Icon name="download" size={16} /> Download transparent PNG</Button>}</div>
    {resultUrl && sourceUrl && <section className="space-y-3" aria-label="Background removal result"><h2 className="font-bold text-ink">Before and after</h2><div className="grid gap-3 sm:grid-cols-2"><figure className="overflow-hidden rounded-xl border border-line bg-sunken"><img src={sourceUrl} alt="Original image" className="aspect-square max-h-[420px] w-full object-contain" /><figcaption className="border-t border-line px-3 py-2 text-xs font-medium text-muted">Original</figcaption></figure><figure className="overflow-hidden rounded-xl border border-line"><img src={resultUrl} alt="Image with background removed and transparency" className="aspect-square max-h-[420px] w-full object-contain [background-image:linear-gradient(45deg,#dfe7e4_25%,transparent_25%),linear-gradient(-45deg,#dfe7e4_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#dfe7e4_75%),linear-gradient(-45deg,transparent_75%,#dfe7e4_75%)] [background-position:0_0,0_8px,8px_-8px,-8px_0] [background-size:16px_16px]" /><figcaption className="border-t border-line px-3 py-2 text-xs font-medium text-muted">Transparent PNG · {resultBlob ? formatBytes(resultBlob.size) : ''}</figcaption></figure></div></section>}
    <Alert tone="info"><span>AI model runs in your browser. Model weights download from Hugging Face on first use (about 42 MB); browsers without WebGPU may also need a larger processing runtime. Your photo stays on your device. Output keeps the source dimensions up to 25 megapixels. Hair, glass and complex edges may need manual touch-up.{' '}<a className="font-semibold underline underline-offset-2" href={`https://huggingface.co/${MODEL_ID}`} target="_blank" rel="noopener noreferrer">Model and license details</a>.</span></Alert>
  </div>;
}
