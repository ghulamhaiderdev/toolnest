import { useState } from 'react';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { Checkbox, Select, TextArea } from '@/components/ui/Fields';

type Replacement = { value: string };
type Match = {
  message: string;
  shortMessage?: string;
  offset: number;
  length: number;
  context: { text: string; offset: number; length: number };
  replacements: Replacement[];
  rule: { category?: { name?: string }; issueType?: string };
};
const MAX_TEXT_BYTES = 20 * 1024;
const SAMPLE = 'She dont like recieveing emails late. Please send it to me and I will review it.';

export default function GrammarCheckerTool() {
  const [text, setText] = useState(SAMPLE);
  const [language, setLanguage] = useState('en-US');
  const [consent, setConsent] = useState(false);
  const [matches, setMatches] = useState<Match[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [checkedLanguage, setCheckedLanguage] = useState('');
  const bytes = new Blob([text]).size;
  const check = async () => {
    if (!consent) { setError('Please confirm that you want to send this text to LanguageTool for checking.'); return; }
    if (!text.trim()) { setError('Enter some text to check.'); return; }
    if (bytes > MAX_TEXT_BYTES) { setError('The public checker accepts up to 20 KB of text per request.'); return; }
    setChecking(true); setError(''); setMatches(null);
    try {
      const body = new URLSearchParams({ text, language });
      const response = await fetch('https://api.languagetool.org/v2/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body,
        signal: AbortSignal.timeout(20000),
      });
      if (!response.ok) throw new Error(response.status === 429 ? 'LanguageTool request limit reached. Please wait and try again later.' : `LanguageTool returned an error (${response.status}).`);
      const result = await response.json() as { matches?: Match[]; language?: { name?: string } };
      setMatches(Array.isArray(result.matches) ? result.matches : []);
      setCheckedLanguage(result.language?.name || language);
    } catch (reason) {
      setError(reason instanceof Error && reason.name === 'TimeoutError' ? 'The check timed out. Try again later.' : reason instanceof Error ? reason.message : 'Could not check the text. Check your connection and try again.');
    } finally { setChecking(false); }
  };
  const apply = (match: Match, replacement: string) => {
    setText((current) => current.slice(0, match.offset) + replacement + current.slice(match.offset + match.length));
    setMatches(null); setError('');
  };

  return <div className="space-y-5">
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
      <TextArea label="Text to check" value={text} onChange={(event) => { setText(event.target.value); setMatches(null); setError(''); }} rows={10} maxLength={20000} className="font-sans" hint={`${text.length.toLocaleString()} characters · ${(bytes / 1024).toFixed(1)} KB · up to 20 KB per check`} />
      <Select label="Language" value={language} onChange={(event) => { setLanguage(event.target.value); setMatches(null); }}><option value="auto">Auto detect</option><option value="en-US">English (US)</option><option value="en-GB">English (UK)</option><option value="en-AU">English (Australia)</option><option value="de-DE">German</option><option value="es">Spanish</option><option value="fr">French</option><option value="pt-BR">Portuguese (Brazil)</option></Select>
    </div>
    <div className="rounded-xl border border-line bg-sunken p-4"><Checkbox label="I agree to send this text directly to LanguageTool for grammar and style checking." checked={consent} onChange={(event) => setConsent(event.target.checked)} /><p className="ml-7 mt-1 text-xs leading-5 text-muted">Do not submit passwords, private records, or confidential text. LanguageTool receives your text and standard request information such as your IP address. <a href="https://languagetool.org/legal/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Read its privacy policy</a>.</p></div>
    <div className="flex flex-wrap items-center gap-3"><Button onClick={check} disabled={checking || !text.trim() || !consent || bytes > MAX_TEXT_BYTES}>{checking ? 'Checking writing…' : 'Check grammar and style'}</Button><Button variant="ghost" onClick={() => { setText(''); setMatches(null); setError(''); }} disabled={checking}>Clear text</Button><span className="text-xs text-muted">Checks only when you press the button. Public API has request limits.</span></div>
    {error && <Alert tone="error">{error}</Alert>}
    {matches && <section className="space-y-3" aria-live="polite"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-ink">{matches.length ? `${matches.length} suggestion${matches.length === 1 ? '' : 's'} found` : 'No issues found'}</h2><p className="text-sm text-muted">Language checked: {checkedLanguage}</p></div><span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-strong">{matches.length ? 'Review before applying' : 'Looks good'}</span></div>{matches.map((match, index) => <article key={`${match.offset}-${match.length}-${index}`} className="rounded-xl border border-line bg-surface p-4"><p className="text-sm font-semibold text-ink">{match.shortMessage || match.rule.category?.name || 'Writing suggestion'}</p><p className="mt-1 text-sm leading-6 text-muted">{match.message}</p><p className="mt-2 rounded-lg bg-sunken p-2 font-mono text-xs text-ink">{match.context.text}</p>{match.replacements.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs text-muted">Suggestions:</span>{match.replacements.slice(0, 4).map((replacement, i) => <Button key={`${replacement.value}-${i}`} variant="secondary" className="min-h-9 px-3 py-1 text-xs" onClick={() => apply(match, replacement.value)}>Use “{replacement.value || 'remove'}”</Button>)}</div>}</article>)}</section>}
    <Alert tone="info"><div className="space-y-2"><p>Your text is sent directly from your browser to LanguageTool only after you check the consent box and click the check button. LanguageTool states that texts sent to its API are not stored; read its privacy policy before sending anything sensitive. The free public API has size and request limits and may be unavailable.</p><p><a href="https://languagetool.org/" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Powered by LanguageTool</a> · Review each suggestion before applying it.</p></div></Alert>
  </div>;
}
