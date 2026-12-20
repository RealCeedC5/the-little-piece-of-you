import type { SceneId } from '../types';
import type { SceneDef } from './types';
import { W, H } from './pixel';
import { character } from './sprites';
import { windowScene, kidroom, balcony, cafe, rainstreet, attic, lanterns, rooftop } from './scenesA';
import { mountainScene, skyisland, lighthouse, desk, flowerfield, bookstore, beach } from './scenesB';
import { garden, cabin, forest, lake, station, starhill, stargarden } from './scenesC';

export const SCENES: Record<SceneId, SceneDef> = {
  window: windowScene, kidroom, balcony, cafe, rainstreet, attic, lanterns, rooftop,
  mountain: mountainScene, skyisland, lighthouse, desk, flowerfield, bookstore, beach,
  garden, cabin, forest, lake, station, starhill, stargarden,
};
export const SCENE_ORDER: SceneId[] = [
  'window', 'kidroom', 'balcony', 'cafe', 'rainstreet', 'attic', 'lanterns', 'rooftop', 'mountain', 'skyisland',
  'lighthouse', 'desk', 'flowerfield', 'bookstore', 'beach', 'garden', 'cabin', 'forest', 'lake', 'station', 'starhill', 'stargarden',
];
export { W, H };
export type { SceneDef };

/** Render a still frame of a scene (for gallery thumbnails). */
const thumbs = new Map<string, string>();
export function sceneThumb(id: SceneId, phase = 0, withChar = true): string {
  const key = `${id}:${phase}:${withChar}`;
  const hit = thumbs.get(key); if (hit) return hit;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!; const s = SCENES[id];
  s.bg(g, phase); s.fx?.(g, 3, phase, false);
  if (withChar && s.char) character(g, s.char.x, s.char.y, s.char.pose, 0, { motion: false, flip: s.char.flip });
  s.fg?.(g, 3, phase, false);
  const url = c.toDataURL(); thumbs.set(key, url); return url;
}
