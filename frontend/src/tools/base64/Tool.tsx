import { useMemo, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, Segmented, TextArea } from '@/components/ui/Fields';
import { decodeBase64, encodeBase64 } from './logic';

export default function Base64Tool() {
  const [action, setAction] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState('');

  const result = useMemo(
    () => (input === '' ? null : action === 'encode' ? encodeBase64(input, urlSafe) : decodeBase64(input)),
    [input, action, urlSafe],
  );
  const output = result?.ok ? result.output : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <Segmented label="Action" value={action} onChange={setAction} options={[{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }]} />
        {action === 'encode' && <Checkbox label="URL-safe Base64" checked={urlSafe} onChange={(e) => setUrlSafe(e.target.checked)} />}
      </div>

      <TextArea
        label={action === 'encode' ? 'Text to encode' : 'Base64 to decode'}
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        dir="auto"
        className="font-mono"
        placeholder={action === 'encode' ? 'Hello, پاکستان' : 'SGVsbG8='}
      />

      {result && !result.ok && <Alert tone="error">{result.message}</Alert>}

      <TextArea label="Result" rows={6} value={output} readOnly spellCheck={false} dir="auto" className="bg-sunken font-mono" />
      <div className="flex flex-wrap gap-3">
        <CopyButton text={output} />
        <Button variant="secondary" disabled={output === ''} onClick={() => { setInput(output); setAction(action === 'encode' ? 'decode' : 'encode'); }}>
          Use result as input
        </Button>
        <Button variant="ghost" onClick={() => setInput('')} disabled={input === ''}>Clear</Button>
      </div>
      <Alert tone="info">Base64 is not encryption. Anyone can decode it.</Alert>
    </div>
  );
}
