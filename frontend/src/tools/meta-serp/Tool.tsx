import { useMemo, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { TextArea, TextInput } from '@/components/ui/Fields';

function validUrl(value: string): string {
  if (!value.trim()) return '';
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : '';
  } catch { return ''; }
}

export default function MetaSerpTool() {
  const [title, setTitle] = useState('Your page title');
  const [description, setDescription] = useState('Write a useful summary that tells people what they will find on this page.');
  const [url, setUrl] = useState('https://example.com/page');
  const [siteName, setSiteName] = useState('Example');
  const canonical = validUrl(url);
  const tags = useMemo(() => {
    const esc = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return `<title>${esc(title)}</title>\n<meta name="description" content="${esc(description)}" />${canonical ? `\n<link rel="canonical" href="${esc(canonical)}" />` : ''}`;
  }, [title, description, canonical]);
  const host = canonical ? new URL(canonical).host : 'example.com';
  const path = canonical ? new URL(canonical).pathname : '/your-page';

  return <div className="space-y-6">
    <div className="grid gap-4"><TextInput label="Page title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} hint={`${title.length} characters · keep it clear and specific`} /><TextArea label="Meta description" value={description} onChange={(event) => setDescription(event.target.value)} rows={3} maxLength={320} hint={`${description.length} characters · Google may generate a different snippet for each search`} /><TextInput label="Page URL" type="url" value={url} onChange={(event) => setUrl(event.target.value)} error={url.trim() !== '' && !canonical ? 'Enter a complete http or https URL.' : null} /><TextInput label="Site name" value={siteName} onChange={(event) => setSiteName(event.target.value)} maxLength={80} /></div>
    <section className="space-y-3" aria-label="Search result preview"><div className="flex items-center justify-between gap-3"><h2 className="font-bold text-ink">Search result preview</h2><span className="text-xs text-muted">Approximate · desktop</span></div><div className="max-w-[600px] rounded-xl border border-line bg-surface p-4 shadow-sm"><p className="truncate text-sm text-muted">{siteName || host} › {path.split('/').filter(Boolean).join(' › ')}</p><h3 className="mt-1 line-clamp-2 text-xl leading-7 text-[#1a0dab]">{title || 'Your page title'}</h3><p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">{description || 'Your page description will appear here.'}</p></div></section>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-sunken p-4"><div><p className="font-semibold text-ink">HTML meta tags</p><p className="text-xs text-muted">Copy these into the page’s &lt;head&gt;.</p></div><CopyButton text={tags} label="Copy tags" /></div>
    <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-xl bg-sunken p-4 font-mono text-xs leading-6 text-ink">{tags}</pre>
    <Alert tone="info">Search engines choose snippets based on the query and may rewrite titles or descriptions. Character counts and this preview are guides, not a guarantee of how a result will appear.</Alert>
  </div>;
}
