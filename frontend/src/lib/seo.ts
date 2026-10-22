import { useEffect } from 'react';
import { SITE, absoluteUrl } from '@/config/site';

export interface SeoOptions {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  jsonLd?: object[];
}

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string | null) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (href === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/** Sets title, description, canonical, Open Graph and JSON-LD for the current page. */
export function useSeo({ title, description, path, noindex = false, jsonLd }: SeoOptions): void {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : null);

    const url = SITE.url ? absoluteUrl(path) : null;
    setCanonical(url);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', SITE.name);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:card', 'summary');

    const old = document.head.querySelector('script[data-toolnest-jsonld]');
    old?.remove();
    if (ld) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-toolnest-jsonld', '');
      script.textContent = ld;
      document.head.appendChild(script);
    }
    return () => {
      document.head.querySelector('script[data-toolnest-jsonld]')?.remove();
      setMeta('name', 'robots', null);
    };
  }, [title, description, path, noindex, ld]);
}
