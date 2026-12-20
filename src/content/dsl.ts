import type { L, Option, Weights, Picks } from '../types';

/** Localized string */
export const t = (en: string, th: string): L => ({ en, th });

/** Option */
export const o = (id: string, en: string, th: string, w?: Weights, icon?: string, pick?: Picks): Option =>
  ({ id, label: { en, th }, w, icon, pick });
