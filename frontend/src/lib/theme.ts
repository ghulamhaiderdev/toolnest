import { useCallback, useEffect, useState } from 'react';
import { readPreferenceCookie, writePreferenceCookie } from './preferenceCookies';

export type ThemeChoice = 'light' | 'dark' | 'system';
const KEY = 'toolnest-theme';

function readChoice(): ThemeChoice {
  const cookieChoice = readPreferenceCookie(KEY);
  if (cookieChoice === 'light' || cookieChoice === 'dark' || cookieChoice === 'system') return cookieChoice;
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'light' || v === 'dark' || v === 'system') {
      if (writePreferenceCookie(KEY, v)) localStorage.removeItem(KEY);
      return v;
    }
  } catch {
    // Browser storage may be disabled; use the default theme for this visit.
  }
  return 'light';
}

function apply(choice: ThemeChoice) {
  const dark = choice === 'dark' || (choice === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function useTheme(): { choice: ThemeChoice; isDark: boolean; toggle: () => void } {
  const [choice, setChoice] = useState<ThemeChoice>(readChoice);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    apply(choice);
    setIsDark(document.documentElement.classList.contains('dark'));
    if (choice !== 'system') return undefined;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      apply('system');
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [choice]);

  const toggle = useCallback(() => {
    const next: ThemeChoice = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
    if (!writePreferenceCookie(KEY, next)) {
      try {
        localStorage.setItem(KEY, next);
      } catch {
        console.warn('Could not save the theme preference because browser storage is unavailable.');
      }
    }
    setChoice(next);
  }, []);

  return { choice, isDark, toggle };
}
