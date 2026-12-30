import { useCallback, useSyncExternalStore } from 'react';
import { readPreferenceCookie, removePreferenceCookie, writePreferenceCookie } from './preferenceCookies';

export type Consent = 'granted' | 'denied' | null;
const KEY = 'toolnest-ads-consent-v1';
const listeners = new Set<() => void>();

function read(): Consent {
  const cookieConsent = readPreferenceCookie(KEY);
  if (cookieConsent === 'granted' || cookieConsent === 'denied') return cookieConsent;
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'granted' || v === 'denied') {
      if (writePreferenceCookie(KEY, v)) localStorage.removeItem(KEY);
      return v;
    }
  } catch {
    // Browser storage may be disabled; no advertising consent is assumed.
  }
  return null;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useAdConsent(): { consent: Consent; set: (c: 'granted' | 'denied') => void; reset: () => void } {
  const consent = useSyncExternalStore(subscribe, read, () => null);
  const set = useCallback((c: 'granted' | 'denied') => {
    if (!writePreferenceCookie(KEY, c)) {
      try {
        localStorage.setItem(KEY, c);
      } catch {
        console.warn('Could not save the advertising preference because browser storage is unavailable.');
      }
    }
    listeners.forEach((l) => l());
  }, []);
  const reset = useCallback(() => {
    const cookieRemoved = removePreferenceCookie(KEY);
    let legacyRemoved = true;
    try {
      localStorage.removeItem(KEY);
    } catch {
      legacyRemoved = false;
    }
    if (!cookieRemoved && !legacyRemoved) console.warn('Could not clear the advertising preference because browser storage is unavailable.');
    listeners.forEach((l) => l());
  }, []);
  return { consent, set, reset };
}
