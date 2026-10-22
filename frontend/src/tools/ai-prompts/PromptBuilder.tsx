import { useMemo, useState } from 'react';
import { Alert, CopyButton } from '@/components/ui/Feedback';
import { TextArea, TextInput } from '@/components/ui/Fields';

export type PromptKind = 'general' | 'email' | 'product' | 'study';
type PromptField = { id: string; label: string; hint?: string; placeholder?: string; long?: boolean; required?: boolean; initial?: string };
const FIELDS: Record<PromptKind, PromptField[]> = {
  general: [
    { id: 'task', label: 'What do you want the AI to do?', placeholder: 'e.g. Compare these two phone plans and recommend one for a student', long: true, required: true },
    { id: 'context', label: 'Background or context', placeholder: 'Share the facts the AI needs', long: true },
    { id: 'audience', label: 'Who is the answer for?', placeholder: 'e.g. A first-time buyer' },
    { id: 'tone', label: 'Tone', placeholder: 'e.g. Clear and friendly', initial: 'Clear and helpful' },
    { id: 'format', label: 'Preferred format', placeholder: 'e.g. A short comparison table followed by a recommendation', initial: 'Use headings and bullets where they make the answer easier to scan.' },
    { id: 'constraints', label: 'Requirements or things to avoid', placeholder: 'e.g. Keep under 300 words; explain any assumptions', long: true },
  ],
  email: [
    { id: 'purpose', label: 'What should this email achieve?', placeholder: 'e.g. Ask for an update on a delayed order', long: true, required: true },
    { id: 'recipient', label: 'Recipient and relationship', placeholder: 'e.g. Customer support team' },
    { id: 'details', label: 'Key facts to include', placeholder: 'Order number, date, what happened, what you need next', long: true },
    { id: 'tone', label: 'Tone', placeholder: 'e.g. Polite and firm', initial: 'Polite and clear' },
    { id: 'language', label: 'Language', placeholder: 'e.g. English, Urdu, or both', initial: 'English' },
    { id: 'length', label: 'Length', placeholder: 'e.g. Short, under 120 words', initial: 'Concise' },
  ],
  product: [
    { id: 'product', label: 'Product name and category', placeholder: 'e.g. Insulated stainless-steel water bottle', required: true },
    { id: 'features', label: 'Verified features and specifications', placeholder: 'Materials, size, capacity, included items, care instructions', long: true, required: true },
    { id: 'audience', label: 'Target customer', placeholder: 'e.g. Commuters and students' },
    { id: 'channel', label: 'Store or marketplace', placeholder: 'e.g. Shopify, Daraz, Etsy, or Amazon' },
    { id: 'keywords', label: 'Search terms to include', placeholder: 'Add only relevant keywords' },
    { id: 'avoid', label: 'Claims or wording to avoid', placeholder: 'e.g. Do not claim it is leakproof unless verified', long: true },
  ],
  study: [
    { id: 'topic', label: 'Topic or question', placeholder: 'e.g. How does compound interest work?', long: true, required: true },
    { id: 'level', label: 'Learner level', placeholder: 'e.g. Beginner, grade 9, university level' },
    { id: 'goal', label: 'What do you want to understand or do?', placeholder: 'e.g. Solve basic examples on my own' },
    { id: 'known', label: 'What you already know or find confusing', placeholder: 'Mention your starting point or sticking point', long: true },
    { id: 'format', label: 'Helpful explanation format', placeholder: 'e.g. Step-by-step with one worked example', initial: 'Explain in small steps and include one simple worked example.' },
    { id: 'language', label: 'Language', placeholder: 'e.g. English or Urdu', initial: 'English' },
  ],
};

function makePrompt(kind: PromptKind, values: Record<string, string>): string {
  const v = (id: string) => values[id]?.trim() ?? '';
  if (kind === 'email') return [
    'Help me draft an email. Do not send it.',
    `Purpose: ${v('purpose')}`,
    v('recipient') && `Recipient: ${v('recipient')}`,
    v('details') && `Facts to use (do not add unsupported facts):\n${v('details')}`,
    `Tone: ${v('tone') || 'Polite and clear'}`,
    `Language: ${v('language') || 'English'}`,
    `Length: ${v('length') || 'Concise'}`,
    'Provide a useful subject line and email body. Keep the request easy to understand, preserve my meaning, and use placeholders for any missing details.',
  ].filter(Boolean).join('\n\n');
  if (kind === 'product') return [
    'Write an accurate product listing using only the facts provided below. Do not invent specifications, guarantees, certifications, health benefits, or performance claims.',
    `Product: ${v('product')}`,
    `Verified features:\n${v('features')}`,
    v('audience') && `Target customer: ${v('audience')}`,
    v('channel') && `Store or marketplace: ${v('channel')}`,
    v('keywords') && `Relevant search terms to consider naturally: ${v('keywords')}`,
    v('avoid') && `Avoid:\n${v('avoid')}`,
    'Return a clear title, a concise description, and scannable feature bullets. If a required fact is missing, use a placeholder or ask me; do not guess.',
  ].filter(Boolean).join('\n\n');
  if (kind === 'study') return [
    `Teach me about: ${v('topic')}`,
    v('level') && `My level: ${v('level')}`,
    v('goal') && `My learning goal: ${v('goal')}`,
    v('known') && `What I already know or find difficult:\n${v('known')}`,
    `Language: ${v('language') || 'English'}`,
    `Format: ${v('format') || 'Explain in small steps with an example.'}`,
    'Define unfamiliar terms, explain the reasoning, and check for understanding with one short practice question and its answer. If the topic is ambiguous, ask a clarifying question first.',
  ].filter(Boolean).join('\n\n');
  return [
    `Task: ${v('task')}`,
    v('context') && `Context and facts:\n${v('context')}`,
    v('audience') && `Audience: ${v('audience')}`,
    `Tone: ${v('tone') || 'Clear and helpful'}`,
    `Output format: ${v('format') || 'Use headings and bullets where helpful.'}`,
    v('constraints') && `Requirements and constraints:\n${v('constraints')}`,
    'Use only the facts I provided. Do not invent details. If a crucial detail is missing, ask up to three focused questions before completing the task.',
  ].filter(Boolean).join('\n\n');
}

export default function PromptBuilder({ kind }: { kind: PromptKind }) {
  const fields = FIELDS[kind];
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((field) => [field.id, field.initial ?? ''])));
  const ready = fields.filter((field) => field.required).every((field) => values[field.id]?.trim());
  const prompt = useMemo(() => makePrompt(kind, values), [kind, values]);
  const update = (id: string, value: string) => setValues((current) => ({ ...current, [id]: value }));
  return <div className="space-y-5">
    <div className="grid gap-4 sm:grid-cols-2">{fields.map((field) => field.long
      ? <TextArea key={field.id} label={field.label} value={values[field.id] ?? ''} onChange={(event) => update(field.id, event.target.value)} placeholder={field.placeholder} rows={3} required={field.required} className="sm:col-span-2" />
      : <TextInput key={field.id} label={field.label} value={values[field.id] ?? ''} onChange={(event) => update(field.id, event.target.value)} placeholder={field.placeholder} required={field.required} />)}</div>
    <section className="space-y-3 rounded-2xl border border-line bg-sunken p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-ink">Ready-to-copy prompt</h2><p className="text-sm text-muted">Fill the required fields, then copy this into an AI assistant.</p></div><CopyButton text={prompt} label="Copy prompt" disabled={!ready} /></div><pre className="max-h-[28rem] overflow-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-surface p-4 font-mono text-sm leading-6 text-ink">{prompt}</pre></section>
    <Alert tone="info">This tool builds a prompt; it does not generate the AI answer. Copy it into a service you choose, such as ChatGPT, Gemini, or Claude. ToolNest does not send your entries to those services.</Alert>
  </div>;
}
