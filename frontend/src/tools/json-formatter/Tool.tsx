import { useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, Segmented, TextArea } from '@/components/ui/Fields';
import { downloadBlob } from '@/lib/files';
import { formatJson, minifyJson } from './logic';
import type { IndentOption, JsonResult } from './logic';

const SAMPLE = '{"name":"Ali","city":"Lahore","skills":["js","css"],"active":true}';
const MAX_CHARS = 2_000_000;

export default function JsonFormatterTool() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<'2' | '4' | 'tab'>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const [result, setResult] = useState<JsonResult | null>(null);

  const run = (mode: 'format' | 'minify') => {
    if (input.length > MAX_CHARS) {
      setResult({ ok: false, message: 'This input is too large for the browser tool (limit about 2 million characters).' });
      return;
    }
    const ind: IndentOption = indent === 'tab' ? 'tab' : indent === '4' ? 4 : 2;
    setResult(mode === 'format' ? formatJson(input, ind, sortKeys) : minifyJson(input, sortKeys));
  };

  const output = result?.ok ? result.output : '';

  return (
    <div className="space-y-6">
      <TextArea
        label="Your JSON"
        rows={10}
        value={input}
        onChange={(e) => { setInput(e.target.value); setResult(null); }}
        spellCheck={false}
        className="font-mono"
        placeholder='{"name": "ToolNest"}'
      />

      <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
        <Segmented
          label="Indent"
          value={indent}
          onChange={setIndent}
          options={[{ value: '2', label: '2 spaces' }, { value: '4', label: '4 spaces' }, { value: 'tab', label: 'Tab' }]}
        />
        <Checkbox label="Sort keys A–Z" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => run('format')}>Format</Button>
        <Button variant="secondary" onClick={() => run('minify')}>Minify</Button>
        <Button variant="ghost" onClick={() => { setInput(SAMPLE); setResult(null); }}>Load example</Button>
        <Button variant="ghost" onClick={() => { setInput(''); setResult(null); }}>Clear</Button>
      </div>

      {result && !result.ok && <Alert tone="error">{result.message}</Alert>}
      {result?.ok && (
        <Alert tone="ok">
          Valid JSON. Top level: {result.stats.type}
          {result.stats.size !== undefined && ` with ${result.stats.size} ${result.stats.type === 'array' ? 'items' : 'keys'}`}.
        </Alert>
      )}

      {result?.ok && (
        <div className="space-y-3">
          <TextArea label="Result" rows={10} value={output} readOnly spellCheck={false} className="bg-sunken font-mono" />
          <div className="flex flex-wrap gap-3">
            <CopyButton text={output} />
            <Button variant="secondary" onClick={() => downloadBlob(new Blob([output], { type: 'application/json' }), 'formatted.json')}>
              Download .json
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
