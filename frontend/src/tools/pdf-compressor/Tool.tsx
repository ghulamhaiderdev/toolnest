import { useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Icon } from '@/components/ui/Icon';
import { downloadBlob } from '@/lib/files';
import { formatBytes } from '../image-compressor/logic';

const LIMIT = 50 * 1024 * 1024;

export default function PdfCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const add = (files: File[]) => {
    const picked = files[0];
    if (!picked) return;
    setResult(null); setError(''); setNotice('');
    if (picked.type !== 'application/pdf' && !picked.name.toLowerCase().endsWith('.pdf')) { setFile(null); setError('Choose a PDF file.'); return; }
    if (picked.size > LIMIT) { setFile(null); setError('This file is larger than 50 MB.'); return; }
    if (picked.size === 0) { setFile(null); setError('This file is empty.'); return; }
    setFile(picked);
  };

  const compress = async () => {
    if (!file) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const bytes = await doc.save({ useObjectStreams: true, objectsPerTick: 50 });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      setResult(blob);
      setNotice(blob.size < file.size
        ? `Reduced by ${Math.round((1 - blob.size / file.size) * 100)}%.`
        : blob.size === file.size ? 'The optimized file is the same size as the original.' : 'Rewriting the PDF increased its size. The original is still available; this result may not be useful.');
    } catch (reason) {
      setError(reason instanceof Error ? `Could not read this PDF. It may be password-protected or damaged. ${reason.message}` : 'Could not read this PDF.');
    } finally { setBusy(false); }
  };

  return <div className="space-y-6">
    <Dropzone accept="application/pdf,.pdf" multiple={false} title="Choose a PDF or drop it here" hint="PDF · up to 50 MB · processed on this device" onFiles={add} disabled={busy} />
    {file && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-sunken p-4"><div className="min-w-0"><p className="truncate font-semibold text-ink">{file.name}</p><p className="text-sm text-muted">Original · {formatBytes(file.size)}</p></div><Button variant="ghost" onClick={() => { setFile(null); setResult(null); }} disabled={busy}>Remove</Button></div>}
    <div className="flex flex-wrap gap-3"><Button onClick={compress} disabled={!file || busy}>{busy ? 'Optimizing PDF…' : 'Optimize PDF'}</Button>{result && <Button variant="secondary" onClick={() => downloadBlob(result, `${file?.name.replace(/\.pdf$/i, '') ?? 'document'}-optimized.pdf`)}><Icon name="download" size={16} /> Download optimized PDF</Button>}</div>
    {error && <Alert tone="error">{error}</Alert>}
    {result && file && <Alert tone={result.size < file.size ? 'ok' : 'warn'}><div className="space-y-1"><p>{notice}</p><p>{formatBytes(file.size)} → {formatBytes(result.size)}</p></div></Alert>}
    <Alert tone="info">This tool rewrites PDF structure using object streams. It cannot downsample photos or remove embedded image data, so scanned PDFs may not get smaller. Size reduction is not guaranteed. Password-protected files are not supported.</Alert>
  </div>;
}
