import { createContext, useContext } from 'react';
import type { L, Lang } from '../types';
import { en, type Strings } from './en';
import { th } from './th';

export const STRINGS: Record<Lang, Strings> = { en, th };
export type StrKey = keyof Strings;

/** Fill {placeholders} */
export function fmt(s: string, vars?: Record<string, string | number>) {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

export interface I18n {
  lang: Lang;
  /** UI string by key */
  t: (k: StrKey, vars?: Record<string, string | number>) => string;
  /** pick a localized content string */
  l: (x: L | undefined) => string;
}

export const makeI18n = (lang: Lang): I18n => ({
  lang,
  t: (k, vars) => fmt(STRINGS[lang][k] ?? STRINGS.en[k] ?? k, vars),
  l: x => (x ? x[lang] || x.en : ''),
});

export const I18nCtx = createContext<I18n>(makeI18n('en'));
export const useI18n = () => useContext(I18nCtx);
