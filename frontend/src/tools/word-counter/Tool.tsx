import { useDeferredValue, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Stat } from '@/components/ui/Feedback';
import { TextArea } from '@/components/ui/Fields';
import { analyzeText } from './logic';

const fmt = (n: number) => n.toLocaleString('en-US');
const minutes = (n: number) => (n === 0 ? '0 min' : n === 1 ? 'about 1 min' : `about ${n} min`);

export default function WordCounterTool() {
  const [text, setText] = useState('');
  const deferred = useDeferredValue(text);
  const stats = useMemo(() => analyzeText(deferred), [deferred]);

  return (
    <div className="space-y-6">
      <TextArea
        label="Your text"
        rows={9}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste your text here…"
        dir="auto"
      />
      <div className="flex flex-wrap gap-3">
        <Button variant="ghost" onClick={() => setText('')} disabled={text === ''}>Clear</Button>
      </div>
      <div role="status" aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Words" value={fmt(stats.words)} tone="brand" />
        <Stat label="Characters" value={fmt(stats.characters)} tone="brand" />
        <Stat label="No spaces" value={fmt(stats.charactersNoSpaces)} />
        <Stat label="Sentences" value={fmt(stats.sentences)} />
        <Stat label="Paragraphs" value={fmt(stats.paragraphs)} />
        <Stat label="Lines" value={fmt(stats.lines)} />
        <Stat label="Reading time" value={minutes(stats.readingMinutes)} sub="at 200 words/min" />
        <Stat label="Speaking time" value={minutes(stats.speakingMinutes)} sub="at 130 words/min" />
      </div>
    </div>
  );
}
