import { createContext, useContext, type ReactNode } from 'react';

export type Locale = 'zh-CN' | 'en';

export interface LocaleContextValue {
  locale: Locale;
  isEn: boolean;
  setLocale: (next: Locale) => void;
  t: <T>(zh: T, en: T) => T;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: 'zh-CN',
  isEn: false,
  setLocale: () => {},
  t: (zh) => zh,
});

export function parseLocaleParam(raw: string | null | undefined): Locale | null {
  if (!raw) return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'en' || lower.startsWith('en-')) return 'en';
  if (lower === 'zh' || lower === 'zh-cn' || lower.startsWith('zh-')) return 'zh-CN';
  return null;
}

export function readClientLocale(fallback: Locale = 'zh-CN'): Locale {
  if (typeof window === 'undefined') return fallback;
  const fromQuery = parseLocaleParam(new URLSearchParams(window.location.search).get('lang'));
  if (fromQuery) return fromQuery;
  try {
    const saved = parseLocaleParam(window.localStorage.getItem('od-locale'));
    if (saved) return saved;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

export function LocaleProvider({
  locale,
  setLocale,
  children,
}: {
  locale: Locale;
  setLocale: (next: Locale) => void;
  children: ReactNode;
}) {
  const isEn = locale === 'en';
  const value: LocaleContextValue = {
    locale,
    isEn,
    setLocale,
    t: (zh, en) => (isEn ? en : zh),
  };
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
