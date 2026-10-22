import { useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Icon } from '@/components/ui/Icon';
import { Select } from '@/components/ui/Fields';
import { downloadBlob } from '@/lib/files';
import { cn } from '@/lib/cn';
import { MAX_IMAGES, formatBytes, outputName, savingsPercent, scaleDimensions, validateImageFile } from './logic';
import type { OutputFormat } from './logic';

interface Item {
  id: string;
  file: File;
  preview: string;
  status: 'ready' | 'working' | 'done' | 'error';
  message?: string;
  result?: { blob: Blob; width: number; height: number };
}

const MAX_PIXELS = 100_000_000;

async function compress(file: File, format: OutputFormat, quality: number, maxWidth: number) {
  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width * bitmap.height > MAX_PIXELS) throw new Error('This image has too many pixels for the browser to handle safely.');
    const { width, height } = scaleDimensions(bitmap.width, bitmap.height, maxWidth);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser does not support image processing here.');
    if (format === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, format, quality / 100));
    if (!blob) throw new Error('Could not create the compressed image.');
    return { blob, width, height };
  } finally {
    bitmap.close();
  }
}

export default function ImageCompressorTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [format, setFormat] = useState<OutputFormat>('image/jpeg');
  const [quality, setQuality] = useState(75);
  const [maxWidth, setMaxWidth] = useState(1920);
  const [busy, setBusy] = useState(false);
  const previews = useRef<string[]>([]);

  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = (files: File[]) => {
    const messages: string[] = [];
    const accepted: Item[] = [];
    for (const file of files) {
      if (items.length + accepted.length >= MAX_IMAGES) {
        messages.push(`Only ${MAX_IMAGES} images at a time. "${file.name}" was skipped.`);
        continue;
      }
      const problem = validateImageFile(file);
      if (problem) {
        messages.push(`${file.name}: ${problem}`);
        continue;
      }
      const preview = URL.createObjectURL(file);
      previews.current.push(preview);
      accepted.push({ id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`, file, preview, status: 'ready' });
    }
    setNotes(messages);
    if (accepted.length) setItems((prev) => [...prev, ...accepted].map((i) => ({ ...i, status: 'ready', result: undefined, message: undefined })));
  };

  const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

  const run = async () => {
    setBusy(true);
    for (const item of items) {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'working' } : i)));
      try {
        const result = await compress(item.file, format, quality, maxWidth);
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'done', result } : i)));
      } catch (e) {
        const message = e instanceof Error ? e.message : 'Could not process this image.';
        setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, status: 'error', message } : i)));
      }
    }
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <Dropzone
        accept="image/jpeg,image/png,image/webp"
        title="Choose images or drop them here"
        hint={`JPG, PNG or WebP · up to ${MAX_IMAGES} images · 20 MB each`}
        disabled={busy}
        onFiles={add}
      />
      {notes.length > 0 && (
        <Alert tone="warn">
          <ul className="space-y-1">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Select label="Output format" value={format} onChange={(e) => setFormat(e.target.value as OutputFormat)}>
          <option value="image/jpeg">JPG (smallest for photos)</option>
          <option value="image/webp">WebP (small, modern)</option>
          <option value="image/png">PNG (lossless)</option>
        </Select>
        <div>
          <label htmlFor="iq" className="mb-1.5 block text-sm font-semibold text-ink">Quality: {quality}%</label>
          <input
            id="iq"
            type="range"
            min={30}
            max={95}
            step={5}
            value={quality}
            disabled={format === 'image/png'}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="h-11 w-full accent-[rgb(var(--brand))]"
          />
          {format === 'image/png' && <p className="text-xs text-muted">PNG is lossless, so quality has no effect.</p>}
        </div>
        <Select label="Maximum width" value={String(maxWidth)} onChange={(e) => setMaxWidth(Number(e.target.value))}>
          <option value="0">Keep original size</option>
          <option value="3840">3840 px</option>
          <option value="1920">1920 px (Full HD)</option>
          <option value="1280">1280 px</option>
          <option value="800">800 px</option>
        </Select>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={run} disabled={busy || items.length === 0}>{busy ? 'Compressing…' : 'Compress images'}</Button>
        <Button variant="ghost" disabled={busy || items.length === 0} onClick={() => setItems([])}>Clear all</Button>
      </div>

      {items.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line" aria-live="polite">
          {items.map((i) => {
            const saved = i.result ? savingsPercent(i.file.size, i.result.blob.size) : 0;
            return (
              <li key={i.id} className="flex flex-col gap-3 bg-surface p-3 sm:flex-row sm:items-center sm:p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <img src={i.preview} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{i.file.name}</p>
                    <p className="text-xs text-muted">
                      {formatBytes(i.file.size)}
                      {i.status === 'working' && ' · working…'}
                      {i.result && (
                        <>
                          {' → '}<span className="font-semibold text-ink">{formatBytes(i.result.blob.size)}</span>{' · '}
                          <span className={cn('font-semibold', saved > 0 ? 'text-ok' : 'text-warn')}>
                            {saved > 0 ? `${saved}% smaller` : `${Math.abs(saved)}% larger`}
                          </span>
                          {` · ${i.result.width}×${i.result.height}`}
                        </>
                      )}
                    </p>
                    {i.status === 'error' && <p className="text-xs font-medium text-danger">{i.message}</p>}
                    {i.result && saved <= 0 && <p className="text-xs text-warn">Larger than the original. Try lower quality or a smaller width.</p>}
                  </div>
                </div>
                <div className="flex gap-2">
                  {i.result && (
                    <Button className="min-h-[40px] px-4" onClick={() => downloadBlob(i.result!.blob, outputName(i.file.name, format))}>
                      <Icon name="download" size={16} /> Download
                    </Button>
                  )}
                  <Button variant="secondary" className="min-h-[40px] px-3" aria-label={`Remove ${i.file.name}`} disabled={busy} onClick={() => remove(i.id)}>
                    <Icon name="trash" size={16} />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
