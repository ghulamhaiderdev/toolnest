import { useMemo, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, Segmented, TextArea } from '@/components/ui/Fields';
import { decodeUrl, encodeUrl } from './logic';
import type { UrlMode } from './logic';

export default function UrlCodecTool() {
  const [action, setAction] = useState<'encode' | 'decode'>('encode');
  const [mode, setMode] = useState<UrlMode>('component');
  const [plus, setPlus] = useState(false);
  const [input, setInput] = useState('');

  const result = useMemo(
    () => (input === '' ? null : action === 'encode' ? encodeUrl(input, mode) : decodeUrl(input, mode, plus)),
    [input, action, mode, plus],
  );
  const output = result?.ok ? result.output : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <Segmented label="Action" value={action} onChange={setAction} options={[{ value: 'encode', label: 'Encode' }, { value: 'decode', label: 'Decode' }]} />
        <Segmented label="Mode" value={mode} onChange={setMode} options={[{ value: 'component', label: 'Component' }, { value: 'full', label: 'Full URL' }]} />
        {action === 'decode' && <Checkbox label="Treat + as space" checked={plus} onChange={(e) => setPlus(e.target.checked)} />}
      </div>

      <TextArea
        label={action === 'encode' ? 'Text or URL to encode' : 'Encoded text to decode'}
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        className="font-mono"
        placeholder={action === 'encode' ? 'tea & biscuits' : 'tea%20%26%20biscuits'}
      />

      {result && !result.ok && <Alert tone="error">{result.message}</Alert>}

      <TextArea label="Result" rows={6} value={output} readOnly spellCheck={false} className="bg-sunken font-mono" />
      <div className="flex flex-wrap gap-3">
        <CopyButton text={output} />
        <Button variant="secondary" disabled={output === ''} onClick={() => { setInput(output); setAction(action === 'encode' ? 'decode' : 'encode'); }}>
          Use result as input
        </Button>
        <Button variant="ghost" onClick={() => setInput('')} disabled={input === ''}>Clear</Button>
      </div>
    </div>
  );
}
