import { useMemo, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, TextArea } from '@/components/ui/Fields';
import { Dropzone } from '@/components/ui/Dropzone';
import { downloadBlob } from '@/lib/files';
import { cleanCsv } from './logic';

const MAX_BYTES = 10 * 1024 * 1024;

export default function CsvCleanerTool() {
  const [input, setInput] = useState('name, email ,city\nAmina, amina@example.com ,Lahore\n\nAmina, amina@example.com ,Lahore');
  const [trim, setTrim] = useState(true);
  const [removeBlank, setRemoveBlank] = useState(true);
  const [removeDuplicates, setRemoveDuplicates] = useState(false);
  const [error, setError] = useState('');
  const [cleaned, setCleaned] = useState(false);
  const result = useMemo(() => {
    if (!cleaned || !input.trim()) return null;
    try { return cleanCsv(input, { trimCells: trim, removeBlankRows: removeBlank, removeDuplicateRows: removeDuplicates }); }
    catch (reason) { return { error: reason instanceof Error ? reason.message : 'Could not read this CSV.' }; }
  }, [cleaned, input, trim, removeBlank, removeDuplicates]);
  const onFiles = async (files: File[]) => {
    const file = files[0]; if (!file) return;
    if (file.size > MAX_BYTES) { setError('Choose a CSV file smaller than 10 MB.'); return; }
    try { setInput(await file.text()); setError(''); setCleaned(false); }
    catch { setError('Could not read this file.'); }
  };
  const clean = () => {
    if (new Blob([input]).size > MAX_BYTES) { setError('Paste or choose a CSV smaller than 10 MB.'); return; }
    setError(''); setCleaned(true);
  };
  return <div className="space-y-5">
    <Dropzone accept=".csv,text/csv,text/plain" multiple={false} title="Choose a CSV or drop it here" hint="CSV · up to 10 MB · processed on this device" onFiles={onFiles} />
    <TextArea label="CSV data" value={input} onChange={(e) => { setInput(e.target.value); setCleaned(false); }} rows={10} spellCheck={false} className="font-mono text-sm" hint="Comma, semicolon and tab delimiters are detected automatically." />
    <div className="grid gap-1 sm:grid-cols-3"><Checkbox label="Trim spaces around cells" checked={trim} onChange={(e) => { setTrim(e.target.checked); setCleaned(false); }} /><Checkbox label="Remove completely blank rows" checked={removeBlank} onChange={(e) => { setRemoveBlank(e.target.checked); setCleaned(false); }} /><Checkbox label="Remove duplicate rows" checked={removeDuplicates} onChange={(e) => { setRemoveDuplicates(e.target.checked); setCleaned(false); }} /></div>
    <Button onClick={clean} disabled={!input.trim()}>Clean CSV</Button>
    {error && <Alert tone="error">{error}</Alert>}
    {result && 'error' in result && <Alert tone="error">{result.error}</Alert>}
    {result && !('error' in result) && <section className="space-y-3" aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted">{result.inputRows} rows read · {result.outputRows} rows kept</p><div className="flex gap-2"><CopyButton text={result.csv} label="Copy CSV" /><Button variant="secondary" onClick={() => downloadBlob(new Blob([result.csv], { type: 'text/csv;charset=utf-8' }), 'cleaned.csv')}>Download CSV</Button></div></div><TextArea label="Cleaned CSV" value={result.csv} readOnly rows={10} spellCheck={false} className="font-mono text-sm" /></section>}
    <Alert tone="info">CSV stays in your browser. The cleaner preserves quoted commas and newlines and writes a standard comma-separated output. Duplicate row removal compares every cell, including the header; leave it off if repeated rows are meaningful.</Alert>
  </div>;
}
