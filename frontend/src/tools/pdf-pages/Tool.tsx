import { useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Dropzone } from '@/components/ui/Dropzone';
import { Segmented, TextInput } from '@/components/ui/Fields';
import { Icon } from '@/components/ui/Icon';
import { downloadBlob } from '@/lib/files';
import { formatBytes } from '../image-compressor/logic';
import { moveFile, parsePageRanges } from './logic';

interface Output { name: string; blob: Blob; }
const LIMIT = 50 * 1024 * 1024;

export default function PdfPagesTool() {
  const [mode, setMode] = useState<'merge' | 'split'>('merge');
  const [files, setFiles] = useState<File[]>([]);
  const [ranges, setRanges] = useState('1-2, 3');
  const [outputName, setOutputName] = useState('merged-document');
  const [outputs, setOutputs] = useState<Output[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const add = (incoming: File[]) => {
    setError(''); setOutputs([]);
    const valid: File[] = []; const issues: string[] = [];
    for (const file of incoming) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) issues.push(`${file.name}: choose a PDF file.`);
      else if (file.size > LIMIT) issues.push(`${file.name}: maximum size is 50 MB.`);
      else if (file.size === 0) issues.push(`${file.name}: file is empty.`);
      else valid.push(file);
    }
    if (mode === 'split') setFiles(valid.slice(0, 1));
    else setFiles((current) => [...current, ...valid].slice(0, 20));
    if (issues.length) setError(issues.join(' '));
  };

  const process = async () => {
    setBusy(true); setError(''); setOutputs([]);
    try {
      const { PDFDocument } = await import('pdf-lib');
      if (mode === 'merge') {
        if (files.length < 2) throw new Error('Choose at least two PDFs to merge.');
        const merged = await PDFDocument.create();
        for (const file of files) {
          const source = await PDFDocument.load(await file.arrayBuffer());
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        const bytes = await merged.save();
        const safeName = outputName.trim().replace(/\.pdf$/i, '').replace(/[^\w.-]+/g, '-') || 'merged-document';
        setOutputs([{ name: `${safeName}.pdf`, blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }) }]);
      } else {
        if (!files[0]) throw new Error('Choose a PDF to split.');
        const source = await PDFDocument.load(await files[0].arrayBuffer());
        const groups = parsePageRanges(ranges, source.getPageCount());
        const split: Output[] = [];
        for (let index = 0; index < groups.length; index += 1) {
          const part = await PDFDocument.create();
          const pages = await part.copyPages(source, groups[index]);
          pages.forEach((page) => part.addPage(page));
          const bytes = await part.save();
          split.push({ name: `pages-${groups[index][0] + 1}${groups[index].length > 1 ? `-${groups[index].at(-1)! + 1}` : ''}.pdf`, blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }) });
        }
        setOutputs(split);
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not process the selected PDF files.'); }
    finally { setBusy(false); }
  };

  const isMerge = mode === 'merge';
  return <div className="space-y-6">
    <Segmented label="PDF action" value={mode} onChange={(value) => { setMode(value); setFiles([]); setOutputs([]); setError(''); }} options={[{ value: 'merge', label: 'Merge PDFs' }, { value: 'split', label: 'Split PDF' }]} />
    <Dropzone accept="application/pdf,.pdf" multiple={isMerge} title={isMerge ? 'Choose PDFs or drop them here' : 'Choose one PDF or drop it here'} hint={isMerge ? 'PDF · up to 20 files · 50 MB each · order is preserved' : 'PDF · up to 50 MB · processed locally'} onFiles={add} disabled={busy} />
    {files.length > 0 && <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line">{files.map((file, index) => <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-3 bg-surface p-3"><span className="w-6 text-center text-sm font-bold text-muted">{index + 1}</span><Icon name="pdf" className="shrink-0 text-brand" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-ink">{file.name}</p><p className="text-xs text-muted">{formatBytes(file.size)}</p></div>{isMerge && <div className="flex gap-1"><Button variant="secondary" className="min-h-[38px] px-3" aria-label={`Move ${file.name} up`} disabled={busy || index === 0} onClick={() => { setFiles(moveFile(files, index, index - 1)); setOutputs([]); }}><Icon name="up" size={16} /></Button><Button variant="secondary" className="min-h-[38px] px-3" aria-label={`Move ${file.name} down`} disabled={busy || index === files.length - 1} onClick={() => { setFiles(moveFile(files, index, index + 1)); setOutputs([]); }}><Icon name="down" size={16} /></Button></div>}<Button variant="ghost" className="min-h-[38px] px-2" aria-label={`Remove ${file.name}`} disabled={busy} onClick={() => { setFiles(files.filter((_, i) => i !== index)); setOutputs([]); }}><Icon name="trash" size={16} /></Button></li>)}</ol>}
    {!isMerge && <TextInput label="Page groups" value={ranges} onChange={(event) => { setRanges(event.target.value); setOutputs([]); }} hint="Comma-separated pages or ranges become separate files. Example: 1-3, 4-6, 7" placeholder="1-3, 4-6" />}
    {isMerge && <TextInput label="Merged file name" value={outputName} onChange={(event) => setOutputName(event.target.value)} hint="The .pdf extension is added automatically." />}
    <div className="flex flex-wrap gap-3"><Button onClick={process} disabled={busy || (isMerge ? files.length < 2 : files.length === 0)}>{busy ? 'Processing…' : isMerge ? 'Merge PDFs' : 'Split PDF'}</Button><Button variant="ghost" disabled={busy || files.length === 0} onClick={() => { setFiles([]); setOutputs([]); }}>Clear files</Button></div>
    {error && <Alert tone="error">{error}</Alert>}
    {outputs.length > 0 && <div className="space-y-3"><Alert tone="ok">Ready: {outputs.length} PDF {outputs.length === 1 ? 'file' : 'files'} created in your browser.</Alert><ul className="space-y-2">{outputs.map((output) => <li key={output.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-3"><span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{output.name} · {formatBytes(output.blob.size)}</span><Button className="min-h-[40px]" onClick={() => downloadBlob(output.blob, output.name)}><Icon name="download" size={16} /> Download</Button></li>)}</ul></div>}
    <Alert tone="info">PDFs are processed locally. Files with passwords, damaged structures, forms or digital signatures may not preserve all features; the output is not digitally signed.</Alert>
  </div>;
}
