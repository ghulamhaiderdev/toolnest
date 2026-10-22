import { useEffect, useRef, useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Icon } from '@/components/ui/Icon';
import { Select } from '@/components/ui/Fields';
import { downloadBlob } from '@/lib/files';
import { MAX_FILE_BYTES, formatBytes, validateImageFile } from '@/tools/image-compressor/logic';
import { MAX_PDF_IMAGES, moveItem, pdfFileName, placeImage, readJpegOrientation } from './logic';
import type { PageSizeId } from './logic';

interface Item {
  id: string;
  file: File;
  preview: string;
}

/** Draws an image upright onto a canvas and returns PNG or JPEG bytes. */
async function rasterize(file: File, type: 'image/png' | 'image/jpeg'): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser does not support image processing here.');
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, type, 0.92));
    if (!blob) throw new Error('Could not convert the image.');
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    bitmap.close();
  }
}

export default function ImageToPdfTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [notes, setNotes] = useState<string[]>([]);
  const [size, setSize] = useState<PageSizeId>('a4');
  const [margin, setMargin] = useState(36);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ blob: Blob; pages: number } | null>(null);
  const previews = useRef<string[]>([]);

  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = (files: File[]) => {
    const messages: string[] = [];
    const accepted: Item[] = [];
    let total = items.reduce((s, i) => s + i.file.size, 0);
    for (const file of files) {
      if (items.length + accepted.length >= MAX_PDF_IMAGES) {
        messages.push(`Only ${MAX_PDF_IMAGES} images at a time. "${file.name}" was skipped.`);
        continue;
      }
      const problem = validateImageFile(file);
      if (problem) {
        messages.push(`${file.name}: ${problem}`);
        continue;
      }
      if (total + file.size > MAX_FILE_BYTES * 5) {
        messages.push(`"${file.name}" was skipped: the total size would be over ${(MAX_FILE_BYTES * 5) / 1024 / 1024} MB.`);
        continue;
      }
      total += file.size;
      const preview = URL.createObjectURL(file);
      previews.current.push(preview);
      accepted.push({ id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`, file, preview });
    }
    setNotes(messages);
    if (accepted.length) {
      setItems((prev) => [...prev, ...accepted]);
      setDone(null);
    }
  };

  const create = async () => {
    setBusy(true);
    setError(null);
    setDone(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      for (const item of items) {
        const raw = new Uint8Array(await item.file.arrayBuffer());
        let image;
        if (item.file.type === 'image/jpeg') {
          const upright = readJpegOrientation(raw) === 1 ? raw : await rasterize(item.file, 'image/jpeg');
          image = await doc.embedJpg(upright);
        } else if (item.file.type === 'image/png') {
          image = await doc.embedPng(raw);
        } else {
          image = await doc.embedPng(await rasterize(item.file, 'image/png'));
        }
        const p = placeImage(image.width, image.height, size, margin);
        const page = doc.addPage([p.pageWidth, p.pageHeight]);
        page.drawImage(image, { x: p.x, y: p.y, width: p.width, height: p.height });
      }
      const bytes = await doc.save();
      setDone({ blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), pages: items.length });
    } catch (e) {
      setError(e instanceof Error ? `Could not create the PDF: ${e.message}` : 'Could not create the PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Dropzone
        accept="image/jpeg,image/png,image/webp"
        title="Choose images or drop them here"
        hint={`JPG, PNG or WebP · up to ${MAX_PDF_IMAGES} images · 20 MB each`}
        disabled={busy}
        onFiles={add}
      />
      {notes.length > 0 && (
        <Alert tone="warn">
          <ul className="space-y-1">{notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </Alert>
      )}

      {items.length > 0 && (
        <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
          {items.map((item, index) => (
            <li key={item.id} className="flex items-center gap-3 bg-surface p-3 sm:p-4">
              <span className="w-6 shrink-0 text-center text-sm font-bold text-muted">{index + 1}</span>
              <img src={item.preview} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-line object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{item.file.name}</p>
                <p className="text-xs text-muted">{formatBytes(item.file.size)}</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                <Button variant="secondary" className="min-h-[40px] px-3" aria-label={`Move ${item.file.name} up`} disabled={busy || index === 0} onClick={() => { setItems(moveItem(items, index, index - 1)); setDone(null); }}>
                  <Icon name="up" size={16} />
                </Button>
                <Button variant="secondary" className="min-h-[40px] px-3" aria-label={`Move ${item.file.name} down`} disabled={busy || index === items.length - 1} onClick={() => { setItems(moveItem(items, index, index + 1)); setDone(null); }}>
                  <Icon name="down" size={16} />
                </Button>
                <Button variant="secondary" className="min-h-[40px] px-3" aria-label={`Remove ${item.file.name}`} disabled={busy} onClick={() => { setItems(items.filter((i) => i.id !== item.id)); setDone(null); }}>
                  <Icon name="trash" size={16} />
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Page size" value={size} onChange={(e) => { setSize(e.target.value as PageSizeId); setDone(null); }}>
          <option value="a4">A4</option>
          <option value="letter">US Letter</option>
          <option value="image">Match each image</option>
        </Select>
        <Select label="Margin" value={String(margin)} disabled={size === 'image'} onChange={(e) => { setMargin(Number(e.target.value)); setDone(null); }}>
          <option value="0">None</option>
          <option value="18">Small</option>
          <option value="36">Normal</option>
        </Select>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={create} disabled={busy || items.length === 0}>{busy ? 'Creating PDF…' : 'Create PDF'}</Button>
        <Button variant="ghost" disabled={busy || items.length === 0} onClick={() => { setItems([]); setDone(null); }}>Clear all</Button>
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      {done && (
        <Alert tone="ok">
          <div className="flex flex-wrap items-center gap-3">
            <span>PDF ready: {done.pages} {done.pages === 1 ? 'page' : 'pages'}, {formatBytes(done.blob.size)}.</span>
            <Button className="min-h-[40px]" onClick={() => downloadBlob(done.blob, pdfFileName())}>
              <Icon name="download" size={16} /> Download PDF
            </Button>
          </div>
        </Alert>
      )}
    </div>
  );
}
