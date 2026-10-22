import { useState } from 'react';
import type { FormEvent } from 'react';
import { STATIC_PAGES } from '@toolnest/shared';
import { Alert } from '@/components/ui/Feedback';
import { Button } from '@/components/ui/Button';
import { TextArea, TextInput } from '@/components/ui/Fields';
import { SITE } from '@/config/site';
import { useSeo } from '@/lib/seo';
import { InfoSidebar } from '@/components/layout/InfoSidebar';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; message: string };

export default function Contact() {
  const meta = STATIC_PAGES.find((p) => p.path === '/contact');
  useSeo({ title: meta?.title ?? 'Contact', description: meta?.description ?? '', path: '/contact' });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot: real people never fill this in
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 1 || name.length > 100) e.name = 'Enter your name (up to 100 characters).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter a valid email address.';
    if (message.trim().length < 10 || message.length > 2000) e.message = 'Write between 10 and 2000 characters.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(`${SITE.apiUrl}/api/v1/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), message: message.trim(), website }),
      });
      if (res.status === 201) {
        setStatus({ kind: 'sent' });
        setName(''); setEmail(''); setMessage('');
      } else if (res.status === 429) {
        setStatus({ kind: 'error', message: 'Too many messages from your network. Please try again later.' });
      } else if (res.status === 503) {
        setStatus({ kind: 'error', message: 'The contact form is not available right now. Please email us instead.' });
      } else {
        setStatus({ kind: 'error', message: 'Your message could not be sent. Please check the fields and try again.' });
      }
    } catch {
      setStatus({ kind: 'error', message: 'Could not reach the server. Check your connection and try again.' });
    }
  };

  const mailto = SITE.contactEmail
    ? `mailto:${SITE.contactEmail}?subject=${encodeURIComponent('ToolNest message')}&body=${encodeURIComponent(message)}`
    : '';

  return (
    <div className="container-page py-8 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[210px_minmax(0,1fr)]">
      <InfoSidebar />
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold text-ink sm:text-4xl">Contact</h1>
        <p className="mt-3 text-lg leading-8 text-muted">Report a bug, suggest a tool or ask a question. We read every message.</p>

        {SITE.apiUrl ? (
          status.kind === 'sent' ? (
            <Alert tone="ok" className="mt-8">Thank you. Your message was sent.</Alert>
          ) : (
            <form onSubmit={submit} noValidate className="mt-8 space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7">
              <TextInput label="Your name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} autoComplete="name" maxLength={100} />
              <TextInput label="Email address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} autoComplete="email" inputMode="email" />
              <TextArea label="Message" rows={6} value={message} onChange={(e) => setMessage(e.target.value)} error={errors.message} maxLength={2000} />
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label>Leave this field empty<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              </div>
              {status.kind === 'error' && <Alert tone="error">{status.message}</Alert>}
              <Button type="submit" disabled={status.kind === 'sending'} className="w-full sm:w-auto">
                {status.kind === 'sending' ? 'Sending…' : 'Send message'}
              </Button>
              <p className="text-xs leading-5 text-muted">We use your details only to reply. See the Privacy Policy.</p>
            </form>
          )
        ) : SITE.contactEmail ? (
          <div className="mt-8 rounded-3xl border border-line bg-surface p-5 shadow-card sm:p-7">
            <p className="mb-4 leading-7 text-muted">Send us an email and we will reply as soon as we can.</p>
            <a href={mailto} className="inline-flex min-h-[48px] items-center rounded-xl bg-brand px-6 font-bold text-on-brand hover:bg-brand-strong">
              Email {SITE.contactEmail}
            </a>
          </div>
        ) : (
          <Alert tone="warn" className="mt-8">
            Contact details have not been set up for this site yet. The site owner needs to set VITE_CONTACT_EMAIL or VITE_API_URL (see docs/DEPLOYMENT.md).
          </Alert>
        )}
      </div>
      </div>
    </div>
  );
}
