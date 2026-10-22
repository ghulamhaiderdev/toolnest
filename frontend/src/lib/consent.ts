import { useCallback, useSyncExternalStore } from 'react';

export type Consent = 'granted' | 'denied' | null;
const KEY = 'toolnest-ads-consent-v1';
const listeners = new Set<() => void>();

function read(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'granted' || v === 'denied' ? v : null;
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useAdConsent(): { consent: Consent; set: (c: 'granted' | 'denied') => void; reset: () => void } {
  const consent = useSyncExternalStore(subscribe, read, () => null);
  const set = useCallback((c: 'granted' | 'denied') => {
    try {
      localStorage.setItem(KEY, c);
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l());
  }, []);
  const reset = useCallback(() => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l());
  }, []);
  return { consent, set, reset };
}
