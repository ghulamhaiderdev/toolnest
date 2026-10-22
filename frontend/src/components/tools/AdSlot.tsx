import { useEffect, useRef } from 'react';
import { ADS } from '@/config/ads';
import { useAdConsent } from '@/lib/consent';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

let scriptRequested = false;

function loadScript() {
  if (scriptRequested) return;
  scriptRequested = true;
  const s = document.createElement('script');
  s.async = true;
  s.crossOrigin = 'anonymous';
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS.client)}`;
  document.head.appendChild(s);
}

/** Renders nothing unless ads are configured AND the visitor accepted ads. */
export function AdSlot() {
  const { consent } = useAdConsent();
  const pushed = useRef(false);
  const active = ADS.enabled && consent === 'granted' && ADS.slotInContent !== '';

  useEffect(() => {
    if (!active || pushed.current) return;
    loadScript();
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      /* the ad script may be blocked by the browser; the page keeps working */
    }
  }, [active]);

  if (!active) return (
    <aside aria-label="Advertisement space" className="flex min-h-[76px] items-center justify-center rounded-2xl border-2 border-dashed border-line px-4 text-center text-xs font-medium text-muted">
      Ad space · stays disabled until AdSense is approved and consent is set up
    </aside>
  );
  return (
    <aside aria-label="Advertisement" className="my-8">
      <p className="mb-1 text-center text-[11px] uppercase tracking-wide text-muted">Advertisement</p>
      <ins className="adsbygoogle block" style={{ display: 'block' }} data-ad-client={ADS.client} data-ad-slot={ADS.slotInContent} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
