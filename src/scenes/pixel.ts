// ───────── Pixel drawing primitives (all coordinates in the 320×180 scene grid) ─────────

export const W = 320, H = 180;
export type G = CanvasRenderingContext2D;
export type RGB = [number, number, number];

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const cache = new Map<string, RGB>();
export function rgb(hex: string): RGB {
  let c = cache.get(hex);
  if (!c) { const h = hex.replace('#', ''); c = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; cache.set(hex, c); }
  return c;
}
const toHex = (c: RGB) => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
export function mix(a: string, b: string, t: number) { const x = rgb(a), y = rgb(b); return toHex([lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)]); }
/** Blend two palettes (arrays of hex) by phase */
export const mixAll = (a: string[], b: string[], t: number) => a.map((c, i) => mix(c, b[i] ?? c, t));

export function rect(g: G, x: number, y: number, w: number, h: number, c: string) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export function px(g: G, x: number, y: number, c: string) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
export function disc(g: G, cx: number, cy: number, r: number, c: string) {
  g.fillStyle = c; cx = Math.round(cx); cy = Math.round(cy);
  for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy + r * 0.8)); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
}
export function ellipse(g: G, cx: number, cy: number, rx: number, ry: number, c: string) {
  g.fillStyle = c;
  for (let dy = -ry; dy <= ry; dy++) { const w = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.5)))); g.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1); }
}
export function line(g: G, x0: number, y0: number, x1: number, y1: number, c: string) {
  g.fillStyle = c; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (let i = 0; i < 2000; i++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
}
/** box with a 1px darker outline and lighter top edge, the workhorse of furniture */
export function box(g: G, x: number, y: number, w: number, h: number, c: string, outline = '#2b2238', light?: string) {
  rect(g, x, y, w, h, outline); rect(g, x + 1, y + 1, w - 2, h - 2, c);
  if (light) rect(g, x + 1, y + 1, w - 2, 1, light);
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Dithered vertical gradient. stops: [position 0..1, hex][] */
export function grad(g: G, x: number, y: number, w: number, h: number, stops: [number, string][], levels = 5) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  if (w <= 0 || h <= 0) return;
  const img = g.createImageData(w, h); const d = img.data;
  const S = stops.map(([p, c]) => [p, rgb(c)] as [number, RGB]);
  for (let j = 0; j < h; j++) {
    const t = h === 1 ? 0 : j / (h - 1);
    let k = 0; while (k < S.length - 2 && t > S[k + 1][0]) k++;
    const [p0, c0] = S[k], [p1, c1] = S[Math.min(k + 1, S.length - 1)];
    const u = p1 === p0 ? 0 : clamp((t - p0) / (p1 - p0), 0, 1);
    const lv = u * levels, base = Math.floor(lv), frac = lv - base;
    for (let i = 0; i < w; i++) {
      const th = BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] / 16;
      const q = Math.min(levels, base + (frac > th ? 1 : 0)) / levels;
      const o = (j * w + i) * 4;
      d[o] = c0[0] + (c1[0] - c0[0]) * q; d[o + 1] = c0[1] + (c1[1] - c0[1]) * q; d[o + 2] = c0[2] + (c1[2] - c0[2]) * q; d[o + 3] = 255;
    }
  }
  g.putImageData(img, x, y);
}
/** 50% checker dither of a color over an area (for soft shading) */
export function dither(g: G, x: number, y: number, w: number, h: number, c: string, density = 0.5) {
  g.fillStyle = c;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (BAYER[((y + j) & 3) * 4 + ((x + i) & 3)] / 16 < density) g.fillRect(x + i, y + j, 1, 1);
}

/** Soft stepped glow, composited additively */
export function glow(g: G, x: number, y: number, r: number, c: string, a = 0.5) {
  const prev = g.globalCompositeOperation, pa = g.globalAlpha;
  g.globalCompositeOperation = 'lighter';
  for (let i = 4; i >= 1; i--) { g.globalAlpha = a * 0.16; disc(g, x, y, Math.round((r * i) / 4), c); }
  g.globalCompositeOperation = prev; g.globalAlpha = pa;
}
export function withAlpha(g: G, a: number, fn: () => void) { const p = g.globalAlpha; g.globalAlpha = p * a; fn(); g.globalAlpha = p; }

export function stars(g: G, seed: number, n: number, t: number, x0: number, y0: number, x1: number, y1: number, c = '#fff6e0', motion = true) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = Math.floor(x0 + r() * (x1 - x0)), y = Math.floor(y0 + r() * (y1 - y0)), sp = 0.6 + r() * 2.5, ph = r() * 6.28, big = r() < 0.12;
    const tw = motion ? (Math.sin(t * sp + ph) + 1) / 2 : 0.7;
    withAlpha(g, 0.35 + tw * 0.65, () => {
      px(g, x, y, c);
      if (big && tw > 0.55) { px(g, x - 1, y, c); px(g, x + 1, y, c); px(g, x, y - 1, c); px(g, x, y + 1, c); }
    });
  }
}
export function cloud(g: G, x: number, y: number, w: number, c: string, shade: string) {
  const r = Math.max(3, Math.round(w / 6));
  const puffs = [[0.15, 0.6], [0.35, 0.25], [0.55, 0.1], [0.75, 0.35], [0.9, 0.7]];
  puffs.forEach(([fx, fy]) => disc(g, x + w * fx, y + r * fy + 1, Math.round(r * (1.1 - fy * 0.4)), shade));
  puffs.forEach(([fx, fy]) => disc(g, x + w * fx, y + r * fy, Math.round(r * (1.1 - fy * 0.4)), c));
  rect(g, x + w * 0.1, y + r * 0.6, w * 0.85, r * 0.9, c);
  rect(g, x + w * 0.1, y + r * 1.4, w * 0.85, 1, shade);
}
export function hills(g: G, base: number, amp: number, f: number, ph: number, c: string, amp2 = 0, f2 = 0) {
  g.fillStyle = c;
  for (let x = 0; x < W; x++) { const h = Math.round(base - amp * Math.sin(x * f + ph) - amp2 * Math.sin(x * f2 + ph * 1.7)); g.fillRect(x, h, 1, H - h); }
}
export function mountain(g: G, cx: number, base: number, w: number, h: number, c: string, snow?: string, shade?: string) {
  for (let y = 0; y < h; y++) {
    const half = Math.round((w / 2) * (y / h));
    rect(g, cx - half, base - h + y, half * 2 + 1, 1, c);
    if (shade) rect(g, cx, base - h + y, half + 1, 1, shade);
    if (snow && y < h * 0.22) rect(g, cx - half, base - h + y, half * 2 + 1, 1, snow);
  }
}
export function pine(g: G, x: number, base: number, h: number, c: string, dark?: string) {
  rect(g, x - 1, base - 3, 2, 3, dark ?? c);
  for (let i = 0; i < h; i++) { const w = Math.round((i / h) * (h * 0.38)) + 1; rect(g, x - w, base - 3 - h + i, w * 2, 1, (dark && i % 4 === 3) ? dark : c); }
}
export function roundTree(g: G, x: number, base: number, r: number, c: string, trunk: string, light?: string) {
  rect(g, x - 1, base - r - 2, 3, r + 2, trunk);
  disc(g, x, base - r * 2, r, c);
  disc(g, x - r * 0.6, base - r * 1.6, Math.round(r * 0.7), c);
  disc(g, x + r * 0.6, base - r * 1.6, Math.round(r * 0.7), c);
  if (light) disc(g, x - r * 0.3, base - r * 2.3, Math.round(r * 0.45), light);
}
export function building(g: G, x: number, y: number, w: number, h: number, c: string, win: string, lit: string, seed: number, litP = 0.4, roof?: string) {
  rect(g, x, y, w, h, c);
  if (roof) rect(g, x - 1, y - 2, w + 2, 2, roof);
  const r = rng(seed);
  for (let wy = y + 3; wy < y + h - 4; wy += 6) for (let wx = x + 2; wx < x + w - 3; wx += 5) rect(g, wx, wy, 3, 3, r() < litP ? lit : win);
}
export function rain(g: G, t: number, n: number, c: string, wind = 0.25, speed = 260, x0 = 0, y0 = 0, x1 = W, y1 = H) {
  const r = rng(77); g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const sx = r() * (x1 - x0 + 60), sp = speed * (0.8 + r() * 0.4), off = r() * 1000;
    const yy = ((t * sp + off) % (y1 - y0 + 20)) + y0 - 10; const xx = x0 + ((sx + yy * wind) % (x1 - x0 + 40)) - 20;
    g.fillRect(Math.round(xx), Math.round(yy), 1, 4);
  }
}
export function snow(g: G, t: number, n: number, c = '#ffffff', x0 = 0, y0 = 0, x1 = W, y1 = H, speed = 14) {
  const r = rng(91); g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const sx = r() * (x1 - x0), sp = speed * (0.6 + r()), off = r() * 500, big = r() < 0.25;
    const yy = ((t * sp + off) % (y1 - y0)) + y0; const xx = sx + x0 + Math.sin(t * 0.8 + i) * 3;
    g.fillRect(Math.round(xx), Math.round(yy), big ? 2 : 1, big ? 2 : 1);
  }
}
export function fireflies(g: G, t: number, n: number, x0: number, y0: number, x1: number, y1: number, c = '#f6ff9a', seed = 5) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = x0 + r() * (x1 - x0), by = y0 + r() * (y1 - y0), sp = 0.3 + r() * 0.6, ph = r() * 6.28;
    const x = bx + Math.sin(t * sp + ph) * 10, y = by + Math.cos(t * sp * 1.3 + ph) * 6;
    const a = (Math.sin(t * 2 * sp + ph * 2) + 1) / 2;
    if (a < 0.15) continue;
    glow(g, x, y, 4, c, a * 0.5); withAlpha(g, a, () => px(g, x, y, c));
  }
}
export function particles(g: G, t: number, n: number, colors: string[], opt: { vx: number; vy: number; seed: number; size?: number; sway?: number; x0?: number; y0?: number; x1?: number; y1?: number }) {
  const r = rng(opt.seed); const x0 = opt.x0 ?? 0, y0 = opt.y0 ?? 0, x1 = opt.x1 ?? W, y1 = opt.y1 ?? H; const w = x1 - x0, h = y1 - y0;
  for (let i = 0; i < n; i++) {
    const ox = r() * w, oy = r() * h, sp = 0.6 + r() * 0.8, c = colors[Math.floor(r() * colors.length)];
    let x = (ox + t * opt.vx * sp) % w; if (x < 0) x += w;
    let y = (oy + t * opt.vy * sp) % h; if (y < 0) y += h;
    x += Math.sin(t * 1.5 + i) * (opt.sway ?? 0);
    rect(g, x0 + x, y0 + y, opt.size ?? 1, opt.size ?? 1, c);
  }
}
/** Water band with drifting shimmer lines */
export function water(g: G, y0: number, y1: number, top: string, bottom: string, t: number, shimmer: string, n = 40, motion = true) {
  grad(g, 0, y0, W, y1 - y0, [[0, top], [1, bottom]], 4);
  shimmerLines(g, y0, y1, t, shimmer, n, motion);
}
export function shimmerLines(g: G, y0: number, y1: number, t: number, c: string, n = 40, motion = true, x0 = 0, x1 = W) {
  const r = rng(13); g.fillStyle = c;
  for (let i = 0; i < n; i++) {
    const y = Math.round(y0 + r() * (y1 - y0)), len = 2 + Math.floor(r() * 6 * (1 + (y - y0) / (y1 - y0)));
    const x = x0 + ((r() * (x1 - x0) + (motion ? Math.sin(t * 0.7 + i) * 4 : 0)) % (x1 - x0));
    if ((Math.sin(t * 1.3 + i * 1.7) > -0.3) || !motion) g.fillRect(Math.round(x), y, len, 1);
  }
}

// ───────── Sprites ─────────
export type Palette = Record<string, string>;
const spriteCache = new Map<string, HTMLCanvasElement>();
export function spriteCanvas(rows: string[], pal: Palette, key: string) {
  let c = spriteCache.get(key);
  if (c) return c;
  c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext('2d')!;
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  spriteCache.set(key, c); return c;
}
export function drawSprite(g: G, rows: string[], pal: Palette, key: string, x: number, y: number, flip = false) {
  const c = spriteCanvas(rows, pal, key);
  if (!flip) { g.drawImage(c, Math.round(x), Math.round(y)); return; }
  g.save(); g.translate(Math.round(x) + c.width, Math.round(y)); g.scale(-1, 1); g.drawImage(c, 0, 0); g.restore();
}
