import type { Option, ResultCategory, ResultItem, Weights } from '../../types';
import { ANIMALS } from './animals';
import { FLOWERS } from './flowers';
import { COLORS } from './colors';
import { SEASONS, WEATHERS, ELEMENTS, ENVIRONMENTS, HOMES } from './world';
import { ARCHETYPES } from './archetypes';

export { ANIMALS, FLOWERS, COLORS, SEASONS, WEATHERS, ELEMENTS, ENVIRONMENTS, HOMES, ARCHETYPES };
export { TRAIT_NAMES, STRENGTHS } from './archetypes';

export const RESULT_SETS: Record<ResultCategory, ResultItem[]> = {
  animal: ANIMALS, flower: FLOWERS, color: COLORS, season: SEASONS, weather: WEATHERS,
  element: ELEMENTS, environment: ENVIRONMENTS, home: HOMES, archetype: ARCHETYPES,
};

/** Build an answer option straight from a result item, so "If you were…" questions stay in sync with results. */
export function fromRes(cat: ResultCategory, id: string, extraW?: Weights): Option {
  const item = RESULT_SETS[cat].find(r => r.id === id);
  if (!item) throw new Error(`Unknown ${cat} result: ${id}`);
  const w: Weights = { ...extraW };
  // a direct pick still nudges the traits that item represents (lightly)
  for (const [k, v] of Object.entries(item.traits)) w[k as keyof Weights] = (w[k as keyof Weights] ?? 0) + (v as number) * 0.4;
  return { id, label: item.name, icon: item.icon, color: item.color, w, pick: { [cat]: id } };
}
