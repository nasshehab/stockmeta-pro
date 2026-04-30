// lib/useTranslation.ts
'use client';

import { useCallback } from 'react';
import en from './en.json';
import bn from './bn.json';
import { useAppStore } from './store';

type TranslationKey = keyof typeof en;

const translations: Record<string, Record<string, string>> = { en, bn };

export function useTranslation() {
  const lang = useAppStore((s) => s.lang);

  const t = useCallback(
    (key: TranslationKey): string => {
      return translations[lang]?.[key] ?? translations['en'][key] ?? key;
    },
    [lang]
  );

  return { t, lang };
}
