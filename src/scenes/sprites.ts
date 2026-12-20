import { type G, type Palette, drawSprite, disc, ellipse, px, rect, line, glow } from './pixel';
import type { FlowerShape } from '../types';

export const CHAR_PAL: Palette = {
  k: '#2b2238', h: '#5b3f5e', H: '#86658a', s: '#f8d5bd', S: '#e2ab92', e: '#2b2238', b: '#f4a0ab',
  w: '#ff9f9a', W: '#e07c7c', p: '#56679a', P: '#44527c', o: '#3a2f45', u: '#fff3e6',
};

const FRONT = [
  '..kkkkkk..',
  '.khhhhhhk.',
  'khhHHhhhhk',
  'khhhhhhhhk',
  'khsshhsshk',
  'kssssssssk',
  'ksessssesk',
  'ksbssssbsk',
  '.kssssssk.',
  '..kwuuwk..',
  '.kwwwwwwk.',
  'kwwwWWwwwk',
  'kswwwwwwsk',
  '.kppppppk.',
  '.kppkkppk.',
  'kook..kook',
];
const FRONT_BLINK = FRONT.map((r, i) => (i === 6 ? 'ksSssssSsk' : r));
const BACK = [
  '..kkkkkk..',
  '.khhhhhhk.',
  'khhHHhhhhk',
  'khhhhhhhhk',
  'khhhhhhhhk',
  'khhhHhhhhk',
  'khhhhhhhhk',
  '.khhhhhhk.',
  '..kssssk..',
  '..kwwwwk..',
  '.kwwwwwwk.',
  'kwwwwwwwwk',
  'kswwwwwwsk',
  '.kppppppk.',
  '.kppkkppk.',
  'kook..kook',
];
const SIT_BACK = [...BACK.slice(0, 13), 'kppppppppk', '.kkkkkkkk.'];

export type Pose = 'front' | 'back' | 'sit';
/** The little player character. (x, y) is the top-left; height 16. Gentle breathing + blinking. */
export function character(g: G, x: number, y: number, pose: Pose, t: number, opts: { hop?: number; flip?: boolean; motion?: boolean; pal?: Palette; palKey?: string } = {}) {
  const breathe = opts.motion === false ? 0 : (Math.sin(t * 2.2) > 0.6 ? -1 : 0);
  const hop = opts.hop ?? 0;
  const rows = pose === 'front' ? ((t % 3.7) < 0.14 && opts.motion !== false ? FRONT_BLINK : FRONT) : pose === 'sit' ? SIT_BACK : BACK;
  const key = pose + (rows === FRONT_BLINK ? 'b' : '') + (opts.palKey ?? '');
  const pal = opts.pal ?? CHAR_PAL;
  // shadow
  g.globalAlpha = 0.25; ellipse(g, x + 5, y + 16, 5, 1, '#1d1626'); g.globalAlpha = 1;
  drawSprite(g, rows.slice(0, 9), pal, key + 'head', x, y + breathe - hop, opts.flip);
  drawSprite(g, rows.slice(9), pal, key + 'body', x, y + 9 - hop, opts.flip);
}
export const CHAR_W = 10, CHAR_H = 16;

/** A sleepy cat drawn procedurally. (x, y) is the body center. */
export function cat(g: G, x: number, y: number, t: number, c = '#f2b880', stripe = '#d98f5a', sleeping = true, motion = true) {
  const o = '#2b2238';
  const tail = motion ? Math.round(Math.sin(t * 1.4) * 2) : 0;
  line(g, x + 7, y + 1, x + 11, y - 2 + tail, o); line(g, x + 7, y, x + 10, y - 3 + tail, c);
  ellipse(g, x, y, 8, 4, o); ellipse(g, x, y, 7, 3, c);
  rect(g, x - 1, y - 3, 1, 2, stripe); rect(g, x + 2, y - 3, 1, 2, stripe);
  disc(g, x - 6, y - 2, 4, o); disc(g, x - 6, y - 2, 3, c);
  px(g, x - 9, y - 6, o); px(g, x - 8, y - 5, o); px(g, x - 9, y - 5, c); rect(g, x - 9, y - 5, 1, 1, c);
  px(g, x - 3, y - 6, o); px(g, x - 4, y - 5, o); px(g, x - 3, y - 5, c);
  if (sleeping) { px(g, x - 8, y - 2, o); px(g, x - 7, y - 2, o); px(g, x - 5, y - 2, o); px(g, x - 4, y - 2, o); }
  else { px(g, x - 8, y - 2, o); px(g, x - 4, y - 2, o); }
  px(g, x - 6, y - 1, '#f48a9b');
  if (sleeping && motion) {
    const z = (t * 0.6) % 1; g.globalAlpha = 1 - z; px(g, x - 2 + z * 4, y - 8 - z * 6, '#ffffff'); px(g, x - 1 + z * 4, y - 8 - z * 6, '#ffffff'); g.globalAlpha = 1;
  }
}

export function person(g: G, x: number, y: number, c: string, h = 10) {
  disc(g, x, y, 2, c); rect(g, x - 2, y + 2, 5, h - 4, c); rect(g, x - 2, y + h - 2, 2, 2, c); rect(g, x + 1, y + h - 2, 2, 2, c);
}

export function whale(g: G, x: number, y: number, t: number, body = '#7c8fd6', belly = '#cfd8ff') {
  const o = '#2b2238'; const flap = Math.round(Math.sin(t * 1.5) * 2);
  ellipse(g, x, y, 23, 9, o); ellipse(g, x, y, 22, 8, body);
  ellipse(g, x - 2, y + 4, 17, 4, belly);
  for (let i = -14; i < 10; i += 3) px(g, x + i, y + 5, '#a9b6ee');
  // tail
  line(g, x + 21, y, x + 30, y - 6 + flap, o); line(g, x + 21, y + 1, x + 30, y + 6 + flap, o);
  rect(g, x + 22, y - 3 + flap, 7, 6, body);
  // fin + eye + blush
  rect(g, x - 6, y + 6, 6, 3, body); line(g, x - 6, y + 9, x, y + 9, o);
  px(g, x - 15, y - 1, o); px(g, x - 14, y - 1, o); px(g, x - 15, y + 1, '#f4a0ab');
  // spout sparkles
  const s = (t * 0.8) % 1; g.globalAlpha = 1 - s; px(g, x - 8, y - 11 - s * 6, '#ffffff'); px(g, x - 10 - s * 3, y - 12 - s * 5, '#ffffff'); px(g, x - 6 + s * 3, y - 12 - s * 5, '#ffffff'); g.globalAlpha = 1;
}

export function bird(g: G, x: number, y: number, t: number, c = '#3b3350') {
  const up = Math.sin(t * 8) > 0;
  px(g, x, y, c); px(g, x - 1, y + (up ? -1 : 1), c); px(g, x + 1, y + (up ? -1 : 1), c); px(g, x - 2, y + (up ? -2 : 1), c); px(g, x + 2, y + (up ? -2 : 1), c);
}

export function deer(g: G, x: number, y: number, c = '#3a2d4a') {
  rect(g, x, y, 10, 4, c); rect(g, x + 8, y - 5, 3, 6, c); rect(g, x + 9, y - 7, 4, 3, c);
  px(g, x + 9, y - 9, c); px(g, x + 8, y - 10, c); px(g, x + 11, y - 9, c); px(g, x + 12, y - 10, c);
  rect(g, x + 1, y + 4, 1, 5, c); rect(g, x + 3, y + 4, 1, 5, c); rect(g, x + 7, y + 4, 1, 5, c); rect(g, x + 9, y + 4, 1, 5, c);
  px(g, x - 1, y, c);
}

export function heart(g: G, x: number, y: number, c = '#ff7d9c') {
  const rows = ['.kk.kk.', 'kccckcck'.slice(0, 7), 'kcccccck', '.kcccck.', '..kcck..', '...kk...'];
  void rows;
  px(g, x - 2, y - 1, c); px(g, x - 1, y - 1, c); px(g, x + 1, y - 1, c); px(g, x + 2, y - 1, c);
  rect(g, x - 3, y, 7, 2, c); rect(g, x - 2, y + 2, 5, 1, c); rect(g, x - 1, y + 3, 3, 1, c); px(g, x, y + 4, c);
}

/** Procedural flower used for collections and bouquets, centered at (x, y), size ≈ s */
export function flower(g: G, x: number, y: number, shape: FlowerShape, petal: string, center: string, s = 4, stem = '#5a9a5a') {
  const o = '#2b2238';
  if (stem) { rect(g, x, y + 2, 1, s * 2 + 4, stem); rect(g, x + 1, y + s + 3, 2, 1, stem); px(g, x + 3, y + s + 2, stem); }
  switch (shape) {
    case 'round': disc(g, x, y, s + 1, o); disc(g, x, y, s, petal); disc(g, x, y, Math.max(1, Math.floor(s / 2.5)), center); break;
    case 'daisy': for (let a = 0; a < 8; a++) { const ang = (a / 8) * Math.PI * 2; disc(g, x + Math.cos(ang) * s, y + Math.sin(ang) * s, Math.max(1, Math.floor(s / 2.2)), petal); } disc(g, x, y, Math.max(1, Math.floor(s / 2)), center); break;
    case 'tulip': ellipse(g, x, y, s, s + 1, o); ellipse(g, x, y, s - 1, s, petal); rect(g, x - s + 1, y - s, 2, 3, petal); rect(g, x + s - 2, y - s, 2, 3, petal); px(g, x, y - s, center); break;
    case 'bell': for (let i = 0; i < 3; i++) { const bx = x + (i - 1) * (s + 1), by = y + Math.abs(i - 1) * 2; ellipse(g, bx, by, Math.ceil(s / 2) + 1, s - 1, petal); px(g, bx, by + s - 1, center); } break;
    case 'star': for (let a = 0; a < 5; a++) { const ang = (a / 5) * Math.PI * 2 - Math.PI / 2; line(g, x, y, x + Math.cos(ang) * (s + 1), y + Math.sin(ang) * (s + 1), petal); disc(g, x + Math.cos(ang) * s * 0.6, y + Math.sin(ang) * s * 0.6, Math.max(1, Math.floor(s / 3)), petal); } disc(g, x, y, Math.max(1, Math.floor(s / 3)), center); break;
    case 'cluster': for (let i = 0; i < 6; i++) { const ang = i * 1.05; disc(g, x + Math.cos(ang) * s * 0.7, y + Math.sin(ang) * s * 0.7, Math.max(1, Math.floor(s / 2.5)), petal); px(g, x + Math.cos(ang) * s * 0.7, y + Math.sin(ang) * s * 0.7, center); } break;
    case 'lotus': ellipse(g, x, y + 1, s + 1, Math.ceil(s / 2), petal); for (let i = -2; i <= 2; i++) { ellipse(g, x + i * (s / 2.5), y - Math.abs(2 - Math.abs(i)) * 1.2, Math.max(1, Math.floor(s / 3)), Math.ceil(s * 0.8), petal); } px(g, x, y - 1, center); break;
    case 'puff': glow(g, x, y, s + 2, petal, 0.3); for (let a = 0; a < 14; a++) { const ang = (a / 14) * Math.PI * 2; px(g, x + Math.cos(ang) * s, y + Math.sin(ang) * s, petal); px(g, x + Math.cos(ang) * s * 0.5, y + Math.sin(ang) * s * 0.5, petal); } disc(g, x, y, 1, center); break;
  }
}

/** Render a flower into a tiny standalone canvas → data URL (for UI icons). */
const flowerCache = new Map<string, string>();
export function flowerIcon(shape: FlowerShape, petal: string, center: string) {
  const key = shape + petal + center;
  let u = flowerCache.get(key); if (u) return u;
  const c = document.createElement('canvas'); c.width = 20; c.height = 24;
  const g = c.getContext('2d')!; flower(g, 10, 7, shape, petal, center, 5);
  u = c.toDataURL(); flowerCache.set(key, u); return u;
}
