import { useCallback, useEffect, useState } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';
const KEY = 'toolnest-theme';

function readChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'light';
  } catch {
    return 'light';
  }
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
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage may be blocked; the theme still changes for this visit */
    }
    setChoice(next);
  }, []);

  return { choice, isDark, toggle };
}
