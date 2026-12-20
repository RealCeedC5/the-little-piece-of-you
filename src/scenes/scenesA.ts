import type { SceneDef } from './types';
import { W, H, rect, px, disc, ellipse, line, box, grad, dither, glow, stars, cloud, building, rain, particles, rng, mix, withAlpha, shimmerLines, hills } from './pixel';
import { cat, bird, person } from './sprites';

const O = '#2b2238';
const t2 = (en: string, th: string) => ({ en, th });

function books(g: CanvasRenderingContext2D, x: number, y: number, w: number, seed: number, maxH = 12) {
  const r = rng(seed); const cols = ['#e85d75', '#7fb7e8', '#f4c66b', '#9bd18b', '#b59ae6', '#f29e7a', '#6b8fbf', '#e8a0c0', '#8a6a5a'];
  let cx = x;
  while (cx < x + w - 2) {
    const bw = 2 + Math.floor(r() * 3), bh = maxH - Math.floor(r() * 4);
    rect(g, cx, y - bh, bw, bh, cols[Math.floor(r() * cols.length)]);
    rect(g, cx, y - bh + 2, bw, 1, 'rgba(255,255,255,0.35)');
    cx += bw + (r() < 0.15 ? 1 : 0);
  }
}
function plant(g: CanvasRenderingContext2D, x: number, y: number, pot = '#d9825b', leaf = '#6fbf73', dark = '#4e9a5e', s = 1) {
  disc(g, x - 3 * s, y - 8 * s, 3 * s, dark); disc(g, x + 3 * s, y - 9 * s, 3 * s, dark); disc(g, x, y - 12 * s, 4 * s, leaf); disc(g, x - 2 * s, y - 9 * s, 3 * s, leaf);
  box(g, x - 4 * s, y - 5 * s, 9 * s, 6 * s, pot, O, mix(pot, '#ffffff', 0.3));
}
function lamp(g: CanvasRenderingContext2D, x: number, top: number, len: number, shade: string) {
  line(g, x, 0, x, top + len, '#3b3350');
  rect(g, x - 5, top + len, 11, 2, shade); rect(g, x - 6, top + len + 2, 13, 3, shade); rect(g, x - 6, top + len + 5, 13, 1, O);
}
function steam(g: CanvasRenderingContext2D, x: number, y: number, t: number, motion: boolean) {
  if (!motion) return;
  for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i / 3) % 1); withAlpha(g, (1 - k) * 0.6, () => px(g, x + Math.sin(k * 6 + i) * 1.5, y - k * 10, '#ffffff')); }
}

// ───────── Opening window / hub ─────────
export const windowScene: SceneDef = {
  id: 'window', name: t2('The Window', 'ริมหน้าต่าง'),
  frag: { x: 113, y: 31 }, char: { x: 155, y: 103, pose: 'sit' },
  bg(g, p) {
    grad(g, 0, 0, W, H, [[0, mix('#5d4a6e', '#2e2745', p)], [1, mix('#3f3150', '#1f1a2e', p)]]);
    dither(g, 0, 0, W, 40, mix('#6a5680', '#38305a', p), 0.25);
    // window sky
    grad(g, 100, 22, 120, 96, [[0, mix('#7b6bb0', '#141a3d', p)], [0.45, mix('#e98fa6', '#2b2f66', p)], [0.8, mix('#ffbf8a', '#4a3f7a', p)], [1, mix('#ffe2a8', '#6a4a7f', p)]]);
    g.save(); g.beginPath(); g.rect(100, 22, 120, 96); g.clip();
    if (p < 0.6) { glow(g, 160, 100, 30, '#ffcf8a', 0.6 * (1 - p)); disc(g, 160, 100 + p * 30, 12, mix('#fff1c4', '#ffb38a', p)); for (let i = 0; i < 3; i++) rect(g, 140, 96 + i * 4 + p * 30, 40, 1, mix('#ffbf8a', '#4a3f7a', p)); }
    if (p > 0.3) { glow(g, 190, 42, 14, '#fff6dd', (p - 0.3) * 0.5); disc(g, 190, 42, 6, '#fff6dd'); disc(g, 193, 40, 5, mix('#2b2f66', '#141a3d', 0.5)); }
    hills(g, 108, 3, 0.05, 1, mix('#9a6f9a', '#2a2552', p), 2, 0.13);
    const r = rng(4);
    for (let x = 100; x < 220;) { const w = 6 + Math.floor(r() * 9), h = 6 + Math.floor(r() * 14); building(g, x, 118 - h, w, h, mix('#7a5a86', '#221f45', p), mix('#8a6a96', '#2a2a55', p), mix('#ffd9a0', '#ffd98a', p), x, p * 0.6); x += w + 1; }
    g.restore();
    // frame & bars
    g.save(); g.beginPath(); g.rect(95, 17, 130, 106); g.rect(100, 22, 120, 96); g.clip('evenodd'); rect(g, 95, 17, 130, 106, O); rect(g, 96, 18, 128, 104, '#9a6650'); rect(g, 96, 18, 128, 1, '#c08a6a'); g.restore();
    rect(g, 99, 21, 122, 1, O); rect(g, 99, 21, 1, 98, O); rect(g, 220, 21, 1, 98, O);
    rect(g, 159, 22, 3, 96, '#9a6650'); rect(g, 100, 66, 120, 3, '#9a6650'); rect(g, 159, 22, 1, 96, '#c08a6a');
    // curtain rod + curtains
    rect(g, 78, 11, 164, 3, '#5a3a32'); disc(g, 78, 12, 2, '#c9a06a'); disc(g, 242, 12, 2, '#c9a06a');
    for (const [x0, dir] of [[80, 1], [218, -1]] as const) {
      for (let y = 14; y < 128; y++) {
        const tie = y > 70 && y < 78; const w = tie ? 10 : 22 - Math.round(Math.abs(y - 74) * 0.05);
        const x = dir > 0 ? x0 : x0 + 22 - w;
        rect(g, x, y, w, 1, mix('#e8a0a8', '#8a5a7a', p));
        for (let k = 3; k < w; k += 5) px(g, x + k, y, mix('#c97f8f', '#6a4060', p));
      }
      rect(g, dir > 0 ? x0 : x0 + 12, 72, 10, 3, mix('#f4d38a', '#a08050', p));
    }
    // window seat & cushion
    box(g, 88, 118, 144, 9, '#7a4e3e', O, '#a06a52'); box(g, 120, 113, 80, 6, mix('#f2c9a0', '#a08070', p), O);
    rect(g, 88, 127, 144, 24, mix('#4e3a4e', '#2a2236', p)); for (let x = 96; x < 228; x += 22) rect(g, x, 130, 18, 18, mix('#5a4458', '#30283e', p));
    // floor
    grad(g, 0, 151, W, 29, [[0, mix('#6b4a4a', '#3a2836', p)], [1, mix('#4a3238', '#241a24', p)]]);
    for (let x = 0; x < W; x += 24) rect(g, x, 151, 1, 29, mix('#5a3c3e', '#2e202c', p));
    // bookshelf left
    box(g, 26, 66, 46, 85, '#7a4e3e', O); for (let y = 84; y <= 146; y += 20) { rect(g, 28, y, 42, 2, '#5a3a32'); books(g, 29, y, 40, y, 14); }
    plant(g, 48, 66, '#c97f5a', mix('#7fbf7a', '#3a5a4a', p), mix('#5a9a5e', '#2a4a3e', p));
    // side table + lamp right
    box(g, 250, 124, 34, 6, '#7a4e3e', O, '#a06a52'); rect(g, 254, 130, 3, 21, '#5a3a32'); rect(g, 277, 130, 3, 21, '#5a3a32');
    rect(g, 265, 108, 3, 16, '#c9a06a'); box(g, 258, 98, 17, 11, mix('#ffd9a0', '#ffe2a8', p), O);
    // sill items
    box(g, 104, 108, 12, 5, '#7fb7e8', O); box(g, 105, 104, 10, 4, '#f4c66b', O); plant(g, 210, 118, '#d9825b', mix('#8fd18a', '#3a6a4a', p), mix('#5a9a5e', '#2a4a3e', p), 0.8);
    // fairy light string
    for (let x = 82; x < 240; x++) px(g, x, 15 + Math.round(Math.sin((x - 82) / 158 * Math.PI) * 6), '#3b3350');
    if (p > 0.4) withAlpha(g, (p - 0.4) * 0.5, () => rect(g, 0, 0, W, H, '#0a0820'));
  },
  fx(g, t, p, m) {
    g.save(); g.beginPath(); g.rect(100, 22, 120, 44); g.clip();
    const drift = m ? t * 3 : 0;
    cloud(g, 100 + ((drift + 10) % 150) - 30, 32, 34, mix('#ffd6c4', '#3a3f7a', p), mix('#f2a0a8', '#2b2f66', p));
    cloud(g, 100 + ((drift * 0.6 + 90) % 150) - 30, 46, 24, mix('#ffe2d0', '#3a3f7a', p), mix('#f2b0a8', '#2b2f66', p));
    g.restore();
    g.save(); g.beginPath(); g.rect(100, 22, 120, 96); g.clip();
    if (p > 0.35) withAlpha(g, Math.min(1, (p - 0.35) * 2), () => stars(g, 3, 40, t, 100, 22, 220, 90, '#fff6e0', m));
    if (p < 0.5 && m) { const bx = 230 - ((t * 9) % 160); bird(g, bx, 50 + Math.sin(t) * 3, t); bird(g, bx + 8, 54 + Math.sin(t + 1) * 3, t + 0.3); }
    g.restore();
    for (let i = 0; i < 16; i++) { const x = 84 + i * 10; const y = 16 + Math.round(Math.sin((x - 82) / 158 * Math.PI) * 6); const on = !m || Math.sin(t * 2 + i * 1.7) > -0.2; const c = ['#ffd98a', '#ff9fb2', '#9fe3ff', '#c3ff9f'][i % 4]; if (on) { glow(g, x, y + 1, 3, c, 0.35 + p * 0.3); px(g, x, y + 1, c); } }
    glow(g, 266, 104, 26 + (m ? Math.sin(t * 3) : 0), '#ffcf8a', 0.25 + p * 0.45);
    particles(g, t, 14, ['rgba(255,240,210,0.5)'], { vx: 2, vy: -3, seed: 2, x0: 100, y0: 30, x1: 220, y1: 118, sway: 2 });
  },
};

// ───────── 01 Childhood bedroom ─────────
export const kidroom: SceneDef = {
  id: 'kidroom', name: t2('Childhood Bedroom', 'ห้องนอนวัยเด็ก'),
  frag: { x: 136, y: 22 }, char: { x: 160, y: 118, pose: 'front' },
  bg(g, p) {
    rect(g, 0, 0, W, 132, mix('#ffe6cf', '#ffcf9f', p));
    for (let y = 8; y < 128; y += 14) for (let x = (y / 14) % 2 ? 6 : 13; x < W; x += 14) { px(g, x, y, mix('#ffd0ac', '#ffb27a', p)); px(g, x - 1, y, mix('#ffd8b8', '#ffbe8a', p)); px(g, x + 1, y, mix('#ffd8b8', '#ffbe8a', p)); px(g, x, y - 1, mix('#ffd8b8', '#ffbe8a', p)); px(g, x, y + 1, mix('#ffd8b8', '#ffbe8a', p)); }
    rect(g, 0, 130, W, 3, '#f7c9a5'); rect(g, 0, 133, W, 47, mix('#d9a27a', '#d08e60', p));
    for (let y = 140; y < H; y += 9) rect(g, 0, y, W, 1, '#c48a63'); for (let x = 12; x < W; x += 37) rect(g, x, 133, 1, 47, '#c48a63');
    // window
    box(g, 208, 28, 56, 58, '#fff7ee', O);
    grad(g, 212, 32, 48, 50, [[0, mix('#9fd8ff', '#ffa77a', p)], [1, mix('#e0f4ff', '#ffe1b0', p)]]);
    disc(g, 248, 64, 10, '#7fc77a'); disc(g, 238, 70, 8, '#6fb76a'); rect(g, 246, 70, 3, 12, '#8a5a42'); disc(g, 224, 44, 4, mix('#ffffff', '#fff1d0', p));
    rect(g, 235, 32, 2, 50, '#fff7ee'); rect(g, 212, 56, 48, 2, '#fff7ee'); rect(g, 205, 86, 62, 3, '#f4e2d0');
    // drawings
    for (const [x, y, w, h, k] of [[100, 46, 15, 12, 0], [122, 38, 18, 14, 1], [145, 45, 16, 13, 2]] as const) {
      box(g, x, y, w, h, '#fffdf6', '#c9b8a8'); px(g, x + w / 2, y - 1, '#e85d75');
      if (k === 0) { disc(g, x + 5, y + 5, 2, '#ffc94a'); line(g, x + 2, y + 10, x + 12, y + 10, '#7fc77a'); }
      if (k === 1) { rect(g, x + 5, y + 7, 8, 5, '#ff9e7a'); line(g, x + 4, y + 7, x + 9, y + 3, '#e85d75'); line(g, x + 9, y + 3, x + 14, y + 7, '#e85d75'); }
      if (k === 2) { disc(g, x + 8, y + 4, 1, O); line(g, x + 8, y + 5, x + 8, y + 9, O); line(g, x + 5, y + 7, x + 11, y + 7, O); line(g, x + 8, y + 9, x + 6, y + 11, O); line(g, x + 8, y + 9, x + 10, y + 11, O); }
    }
    // shelf with toys
    rect(g, 36, 62, 56, 3, '#b07a5a'); disc(g, 44, 56, 4, '#c98a5a'); disc(g, 41, 52, 2, '#c98a5a'); disc(g, 47, 52, 2, '#c98a5a'); px(g, 43, 56, O); px(g, 45, 56, O);
    box(g, 56, 52, 8, 10, '#b8c0d8', O); px(g, 58, 55, '#e85d75'); px(g, 61, 55, '#e85d75'); books(g, 70, 62, 20, 9, 10);
    // bed
    box(g, 28, 96, 6, 44, '#a7c7ff', O); box(g, 28, 112, 84, 22, '#fffdf6', O); box(g, 34, 106, 22, 10, '#ffffff', O);
    box(g, 52, 108, 60, 24, '#ff9fb2', O); for (let y = 112; y < 130; y += 5) for (let x = 56 + (y % 2) * 3; x < 108; x += 7) px(g, x, y, '#fff0f4');
    rect(g, 30, 134, 3, 6, '#7a8fd6'); rect(g, 107, 134, 3, 6, '#7a8fd6');
    // toy box & blocks
    box(g, 240, 116, 32, 20, '#e85d75', O, '#ff8fa3'); rect(g, 242, 124, 28, 2, '#c9445a');
    box(g, 244, 108, 8, 8, '#7fb7e8', O); box(g, 252, 110, 7, 6, '#f4c66b', O); box(g, 259, 106, 9, 10, '#9bd18b', O);
    disc(g, 285, 132, 5, '#7fb7e8'); rect(g, 280, 132, 11, 2, '#ffffff');
    // rug
    ellipse(g, 165, 152, 44, 10, '#9fd8b6'); ellipse(g, 165, 152, 36, 7, '#c3ecd2'); ellipse(g, 165, 152, 26, 5, '#9fd8b6');
    // nightstand + star light
    box(g, 114, 118, 18, 18, '#b07a5a', O, '#c98f6b');
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; line(g, 123, 110, 123 + Math.cos(a) * 5, 110 + Math.sin(a) * 5, '#ffd34a'); } disc(g, 123, 110, 2, '#fff1a0');
  },
  fx(g, t, p, m) {
    // light beam from window
    withAlpha(g, 0.12 + p * 0.06, () => { g.fillStyle = mix('#fff6d0', '#ffcf8a', p); g.beginPath(); g.moveTo(212, 32); g.lineTo(260, 32); g.lineTo(220, 160); g.lineTo(150, 160); g.closePath(); g.fill(); });
    particles(g, t, 16, ['rgba(255,250,220,0.8)'], { vx: m ? 1.5 : 0, vy: m ? -2 : 0, seed: 7, x0: 160, y0: 40, x1: 250, y1: 150, sway: 2 });
    // mobile
    const sw = m ? Math.sin(t * 0.9) * 3 : 0;
    line(g, 165, 0, 165, 14, '#9a8bb0'); line(g, 150 + sw, 14, 180 - sw, 14, '#9a8bb0');
    for (const [dx, c, len] of [[-14, '#ffd34a', 8], [0, '#ff9fb2', 12], [14, '#9fd8ff', 7]] as const) {
      const x = 165 + dx + (dx < 0 ? sw : -sw); line(g, x, 14, x, 14 + len, '#c9b8d8');
      disc(g, x, 16 + len, 2, c); px(g, x, 13 + len, c);
    }
    glow(g, 123, 110, 10 + (m ? Math.sin(t * 2) * 2 : 0), '#ffe27a', 0.4);
  },
};

// ───────── 02 Morning balcony ─────────
export const balcony: SceneDef = {
  id: 'balcony', name: t2('Morning Balcony', 'ระเบียงยามเช้า'),
  frag: { x: 206, y: 33 }, char: { x: 156, y: 110, pose: 'back' },
  bg(g, p) {
    grad(g, 0, 0, W, 130, [[0, mix('#a9d6ff', '#8fd0ff', p)], [0.7, mix('#ffe7d0', '#e8f6ff', p)], [1, mix('#fff1d0', '#fffaf0', p)]]);
    const sx = 60 + p * 50, sy = 44 - p * 18; glow(g, sx, sy, 24, '#fff2c0', 0.5); disc(g, sx, sy, 8, '#fff7d6');
    const r = rng(21); const far = ['#cfc6ea', '#bcd5ea', '#ead0dc', '#d6e6d0'];
    for (let x = -4; x < W;) { const w = 14 + Math.floor(r() * 18), h = 20 + Math.floor(r() * 40); building(g, x, 122 - h, w, h, far[Math.floor(r() * 4)], '#e6eef8', '#fff6d6', x, 0.1); x += w + 2; }
    const mid = ['#a7aed8', '#a7c7bc', '#d8a8b8', '#b8b0d8'];
    for (let x = 0; x < W;) { const w = 18 + Math.floor(r() * 22), h = 14 + Math.floor(r() * 24); building(g, x, 128 - h, w, h, mid[Math.floor(r() * 4)], '#dfe7f5', '#fff2c4', x * 3, 0.15, mix(mid[0], O, 0.3)); x += w + 3; }
    // laundry line
    for (let x = 20; x < 300; x++) px(g, x, 66 + Math.round(Math.sin((x - 20) / 280 * Math.PI) * 6 - (x - 20) * 0.03), '#6a5a7a');
    rect(g, 0, 140, W, 40, '#cfa98a'); for (let x = 0; x < W; x += 16) rect(g, x, 140, 1, 40, '#b8906f'); rect(g, 0, 155, W, 1, '#b8906f');
    // table + mug
    box(g, 214, 122, 28, 4, '#fff7ee', O); rect(g, 218, 126, 2, 14, '#e6d6c6'); rect(g, 236, 126, 2, 14, '#e6d6c6');
    box(g, 222, 116, 7, 7, '#ff9fb2', O); px(g, 229, 118, O); px(g, 230, 119, O); px(g, 229, 120, O);
  },
  fx(g, t, p, m) {
    const x0 = m ? t * 4 : 0;
    cloud(g, ((x0 + 40) % 380) - 40, 22, 36, '#ffffff', '#e6eefc'); cloud(g, ((x0 * 0.7 + 210) % 380) - 40, 34, 26, '#ffffff', '#e6eefc');
    if (m) { const bx = ((t * 14) % 380) - 30; bird(g, bx, 40 + Math.sin(t * 2) * 3, t); bird(g, bx - 9, 44 + Math.sin(t * 2 + 1) * 3, t + 0.2); }
    const sw = m ? Math.sin(t * 1.3) : 0;
    const cloth = (x: number, c: string, w: number, h: number) => { const y = 66 + Math.round(Math.sin((x - 20) / 280 * Math.PI) * 6 - (x - 20) * 0.03); rect(g, x + sw, y + 1, w, h, c); rect(g, x + sw, y + 1, w, 1, mix(c, '#ffffff', 0.4)); };
    cloth(60, '#ffb3c6', 10, 12); cloth(76, '#9fd8ff', 6, 8); cloth(86, '#9fd8ff', 6, 8); cloth(200, '#fff1a8', 14, 10); cloth(222, '#b6ecd4', 9, 13);
    steam(g, 225, 114, t, m);
  },
  fg(g, t, p) {
    rect(g, 0, 117, W, 3, '#5b4a6a'); rect(g, 0, 117, W, 1, '#7a6a8a');
    for (let x = 2; x < W; x += 8) rect(g, x, 120, 2, 20, '#5b4a6a');
    rect(g, 0, 138, W, 3, '#5b4a6a');
    plant(g, 40, 150, '#d9825b', '#7fc77a', '#5a9a5e', 1.4); plant(g, 74, 150, '#7fb7e8', '#8fd18a', '#5a9a5e', 1.1);
    plant(g, 262, 150, '#e8a0c0', '#7fc77a', '#4e9a5e', 1.3); disc(g, 258, 128, 2, '#ff8fa3'); disc(g, 266, 126, 2, '#ffd166');
    plant(g, 292, 152, '#d9825b', '#6fbf73', '#4e9a5e', 1.6);
  },
};

// ───────── 03 Cozy café ─────────
export const cafe: SceneDef = {
  id: 'cafe', name: t2('Cozy Café', 'คาเฟ่แสนอบอุ่น'),
  frag: { x: 183, y: 28 }, char: { x: 146, y: 108, pose: 'front' }, pet: { x: 96, y: 98, r: 10 },
  bg(g, p) {
    rect(g, 0, 0, W, 110, mix('#f3dcc0', '#d9b89a', p)); dither(g, 0, 0, W, 16, mix('#e6c8a8', '#b89878', p), 0.4);
    rect(g, 0, 110, W, 30, '#9a6a52'); for (let x = 6; x < W; x += 26) box(g, x, 114, 20, 22, '#9a6a52', '#7a4e3e'); rect(g, 0, 108, W, 3, '#7a4e3e');
    for (let y = 140; y < H; y += 8) for (let x = ((y / 8) % 2) * 8; x < W; x += 16) { rect(g, x, y, 8, 8, '#e9d3b8'); rect(g, x + 8, y, 8, 8, '#d4b596'); }
    // window + street
    box(g, 66, 26, 108, 78, '#5a3a32', O);
    grad(g, 70, 30, 100, 70, [[0, mix('#cfe7ff', '#4a4a8a', p)], [1, mix('#fff3e0', '#8a6a9a', p)]]);
    building(g, 70, 46, 46, 54, mix('#e8b4a0', '#7a5a7a', p), mix('#f8e0d0', '#5a4a6a', p), '#ffe2a0', 3, p * 0.7);
    building(g, 120, 40, 50, 60, mix('#b8d0e8', '#4a5a8a', p), mix('#e0ecf8', '#3a4a7a', p), '#ffe2a0', 9, p * 0.7);
    rect(g, 70, 92, 100, 8, mix('#c9c0b8', '#4a4458', p));
    for (let x = 70; x < 170; x += 8) { rect(g, x, 26, 4, 6, '#e85d75'); rect(g, x + 4, 26, 4, 6, '#fff7ee'); }
    rect(g, 118, 30, 3, 70, '#5a3a32'); box(g, 62, 100, 116, 6, '#f2c9a0', O);
    // shelves + jars + chalkboard
    rect(g, 194, 44, 110, 3, '#7a4e3e');
    const jars = ['#f4c66b', '#e8a0c0', '#9bd18b', '#c9a07a', '#b59ae6', '#f29e7a'];
    jars.forEach((c, i) => { box(g, 198 + i * 17, 32, 11, 12, mix(c, '#ffffff', 0.25), O); rect(g, 199 + i * 17, 31, 9, 2, '#7a4e3e'); });
    box(g, 206, 54, 46, 28, '#2f4a42', '#7a4e3e');
    for (let i = 0; i < 5; i++) { rect(g, 210, 58 + i * 5, 14 + (i * 7) % 18, 1, '#e8f0e8'); rect(g, 238, 58 + i * 5, 8, 1, '#e8f0e8'); }
    // counter + machine
    box(g, 188, 98, 124, 42, '#7a4e3e', O); rect(g, 189, 98, 122, 4, '#c98f6b'); for (let x = 196; x < 306; x += 20) rect(g, x, 106, 1, 32, '#5a3a32');
    box(g, 252, 78, 26, 20, '#c9cbd6', O, '#e6e8f0'); rect(g, 256, 84, 18, 6, '#8a8ca0'); rect(g, 262, 90, 2, 4, O); box(g, 259, 94, 8, 4, '#ffffff', O);
    box(g, 212, 86, 22, 12, 'rgba(230,240,255,0.6)', '#9aa0b8'); disc(g, 223, 94, 4, '#ff9fb2'); rect(g, 219, 93, 8, 4, '#fff1d0');
    // plant corner
    plant(g, 34, 140, '#d9825b', '#6fbf73', '#4e9a5e', 2);
    // lamps
    lamp(g, 120, 0, 18, '#2f5d50'); lamp(g, 196, 0, 12, '#2f5d50'); lamp(g, 268, 0, 22, '#2f5d50');
    if (p > 0.3) withAlpha(g, (p - 0.3) * 0.35, () => rect(g, 0, 0, W, H, '#20183a'));
  },
  fx(g, t, p, m) {
    g.save(); g.beginPath(); g.rect(70, 30, 100, 70); g.clip();
    if (m) { const x = 180 - ((t * 10) % 140); person(g, x, 80, mix('#6a5a7a', '#2a2240', p)); person(g, ((t * 7 + 60) % 140) + 50, 82, mix('#8a6a6a', '#2a2240', p), 9); }
    g.restore();
    cat(g, 96, 98, t, '#f2b880', '#d98f5a', true, m);
    for (const [x, y] of [[120, 24], [196, 18], [268, 28]]) glow(g, x, y, 18 + (m ? Math.sin(t * 2 + x) : 0), '#ffd98a', 0.25 + p * 0.35);
    steam(g, 263, 92, t + 1, m);
  },
  fg(g, t, p, m) {
    ellipse(g, 151, 128, 22, 4, O); ellipse(g, 151, 127, 21, 3, '#fff7ee'); rect(g, 150, 131, 3, 18, '#5a3a32'); rect(g, 142, 148, 19, 2, '#5a3a32');
    box(g, 156, 120, 7, 6, '#ffffff', O); px(g, 163, 122, O); steam(g, 159, 118, t, m);
    box(g, 138, 122, 10, 4, '#ffd7a0', O);
  },
};

// ───────── 04 Rainy street at night ─────────
export const rainstreet: SceneDef = {
  id: 'rainstreet', name: t2('Rainy Street', 'ถนนยามฝนตก'),
  frag: { x: 162, y: 42 }, char: { x: 155, y: 106, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 122, [[0, mix('#151936', '#22264e', p)], [1, mix('#2c2f5c', '#3d3f70', p)]]);
    const r = rng(8);
    for (let x = 96; x < 224;) { const w = 8 + Math.floor(r() * 10), h = 20 + Math.floor(r() * 30); building(g, x, 120 - h, w, h, '#33366a', '#3a3d70', '#ffd98a', x, 0.35); x += w; }
    // left & right buildings
    building(g, 0, 20, 52, 102, '#3a2f55', '#2c2448', '#ffd98a', 11, 0.45, '#2a2244');
    building(g, 50, 44, 46, 78, '#45385f', '#33284e', '#ffcf9a', 12, 0.4, '#2a2244');
    building(g, 224, 36, 48, 86, '#3f3560', '#2c2448', '#ffd98a', 13, 0.4, '#2a2244');
    building(g, 270, 14, 50, 108, '#352c52', '#2a2244', '#ffcf9a', 14, 0.5, '#241e3c');
    box(g, 14, 104, 70, 20, '#ffe7b0', O); rect(g, 15, 105, 68, 4, '#e85d75'); for (let x = 18; x < 80; x += 12) rect(g, x, 112, 8, 10, '#ffd38a');
    box(g, 234, 98, 66, 26, '#2a3a4a', O); box(g, 246, 88, 40, 9, '#7fe3d8', O); for (let x = 240; x < 296; x += 10) rect(g, x, 104, 7, 18, '#a8f0e0');
    // street
    grad(g, 0, 122, W, 58, [[0, '#2f2f55'], [1, '#1c1c38']]);
    line(g, 0, 132, 140, 122, '#4a4a70'); line(g, 320, 132, 180, 122, '#4a4a70');
    for (let x = 0; x < 140; x += 10) line(g, 160 + (x - 160) * 0.3, 140 + x * 0.25, 160 + (x - 160) * 0.3, 142 + x * 0.25, '#e6e0c0');
    // reflections
    const refl = (x: number, w: number, c: string) => { for (let y = 124; y < H; y++) { const a = 0.55 * (1 - (y - 124) / 56); withAlpha(g, a, () => dither(g, x + Math.round(Math.sin(y * 0.8) * 1.5), y, w, 1, c, 0.5)); } };
    refl(16, 66, '#ffd38a'); refl(240, 56, '#7fe3d8'); refl(98, 6, '#ffe8a0'); refl(218, 6, '#ffe8a0');
    for (const lx of [100, 220]) { rect(g, lx, 60, 2, 66, '#1e1a30'); rect(g, lx - 4, 58, 10, 3, '#1e1a30'); box(g, lx - 3, 61, 8, 5, '#fff1b0', '#1e1a30'); }
    ellipse(g, 120, 160, 16, 3, '#3a3a66'); ellipse(g, 214, 150, 12, 2, '#3a3a66');
  },
  fx(g, t, p, m) {
    for (const lx of [101, 221]) glow(g, lx, 64, 22 + (m ? Math.sin(t * 7 + lx) * 0.6 : 0), '#ffe08a', 0.45);
    glow(g, 50, 114, 30, '#ffcf8a', 0.25); glow(g, 266, 92, 22, '#7fe3d8', 0.3);
    if (m) for (const [cx, cy, s] of [[120, 160, 0], [214, 150, 0.5], [70, 170, 0.3], [260, 166, 0.8]]) { const k = (t * 0.9 + s) % 1; withAlpha(g, 1 - k, () => { g.strokeStyle = '#8a8ac0'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, 2 + k * 10, 1 + k * 2, 0, 0, Math.PI * 2); g.stroke(); }); }
    withAlpha(g, 0.55, () => rain(g, m ? t : 0, Math.round(140 - p * 80), '#a8b8f0', 0.25));
  },
  fg(g) {
    // umbrella
    ellipse(g, 160, 103, 15, 7, O); g.fillStyle = 'transparent';
    for (let dy = -7; dy <= 0; dy++) { const w = Math.floor(14 * Math.sqrt(1 - (dy * dy) / 50)); for (let x = -w; x <= w; x++) px(g, 160 + x, 103 + dy, (Math.floor((x + 14) / 5) % 2) ? '#ff9fb2' : '#fff1f4'); }
    rect(g, 145, 103, 31, 1, O); rect(g, 160, 103, 1, 10, O); px(g, 160, 95, O);
  },
};

// ───────── 05 Attic of photographs ─────────
export const attic: SceneDef = {
  id: 'attic', name: t2('Attic of Photographs', 'ห้องใต้หลังคาที่เต็มไปด้วยรูปถ่าย'),
  frag: { x: 108, y: 40 }, char: { x: 155, y: 120, pose: 'front' },
  bg(g, p) {
    rect(g, 0, 0, W, H, '#7a5a48');
    for (let y = 0; y < 136; y += 7) rect(g, 0, y, W, 1, '#6a4a3c');
    g.fillStyle = '#4e382e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(0, 90); g.fill(); g.beginPath(); g.moveTo(320, 0); g.lineTo(170, 0); g.lineTo(320, 90); g.fill();
    line(g, 0, 92, 156, -2, '#3a2820'); line(g, 0, 93, 156, -1, '#3a2820'); line(g, 320, 92, 164, -2, '#3a2820'); line(g, 320, 93, 164, -1, '#3a2820');
    for (let i = 1; i < 5; i++) { line(g, 0, 90 - i * 18, 150 - i * 30 + 30 * i, 0, '#5a4034'); }
    disc(g, 160, 34, 16, '#3a2820'); disc(g, 160, 34, 13, mix('#ffe9b8', '#ffd28a', p)); rect(g, 159, 21, 3, 27, '#3a2820'); rect(g, 147, 33, 27, 3, '#3a2820');
    rect(g, 0, 136, W, 44, '#8a6248'); for (let y = 142; y < H; y += 8) rect(g, 0, y, W, 1, '#74503a'); for (let x = 20; x < W; x += 46) rect(g, x, 136, 1, 44, '#74503a');
    // boxes
    box(g, 26, 112, 34, 26, '#c9925e', O, '#e0aa74'); rect(g, 42, 113, 2, 24, '#e8d0a8'); box(g, 34, 90, 30, 22, '#b8834f', O, '#d09a64'); rect(g, 48, 91, 2, 20, '#e8d0a8');
    box(g, 62, 120, 24, 18, '#d4a06a', O); box(g, 70, 106, 18, 14, '#fff7ee', O); grad(g, 72, 108, 14, 10, [[0, '#a8d0ff'], [1, '#ffd0a0']]);
    // trunk
    box(g, 228, 112, 60, 26, '#7a3f3f', O, '#9a5050'); rect(g, 229, 120, 58, 2, '#c9a06a'); rect(g, 244, 113, 3, 24, '#c9a06a'); rect(g, 268, 113, 3, 24, '#c9a06a'); box(g, 254, 118, 6, 6, '#e8c06a', O);
    // standing lamp
    rect(g, 104, 96, 2, 40, '#3a2820'); rect(g, 98, 134, 14, 2, '#3a2820'); box(g, 97, 86, 16, 11, '#f4d8a8', O);
    // strings + photos
    const str = (x0: number, y0: number, x1: number, y1: number) => { for (let x = x0; x <= x1; x++) { const k = (x - x0) / (x1 - x0); px(g, x, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 6, '#e8d8c0'); } };
    str(36, 58, 132, 68); str(188, 68, 286, 56);
  },
  fx(g, t, p, m) {
    const off = p * 14;
    withAlpha(g, 0.16 + p * 0.08, () => { g.fillStyle = mix('#fff2c8', '#ffd28a', p); g.beginPath(); g.moveTo(148, 34); g.lineTo(172, 34); g.lineTo(200 + off, 160); g.lineTo(120 + off, 160); g.closePath(); g.fill(); });
    particles(g, t, 22, ['rgba(255,245,215,0.9)'], { vx: m ? 1 : 0, vy: m ? -1.5 : 0, seed: 11, x0: 125 + off, y0: 40, x1: 195 + off, y1: 155, sway: 3 });
    glow(g, 105, 92, 20, '#ffd98a', 0.3);
    const photo = (x0: number, y0: number, x1: number, y1: number, k: number, i: number) => {
      const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 6; const sw = m ? Math.sin(t * 1.2 + i) * 0.8 : 0;
      box(g, x - 5 + sw, y + 1, 11, 13, '#fffdf6', '#c9b8a8'); const r = rng(i * 7 + 3);
      grad(g, Math.round(x - 3 + sw), Math.round(y + 3), 7, 7, [[0, ['#a8d0ff', '#ffd0a0', '#c9b8f0', '#b6ecd4'][i % 4]], [1, ['#ffd0e0', '#ffe8a8', '#9fd8b6', '#ffc0a8'][Math.floor(r() * 4)]]]);
      px(g, x, y, '#e85d75');
    };
    [0.15, 0.4, 0.65, 0.88].forEach((k, i) => photo(36, 58, 132, 68, k, i)); [0.12, 0.38, 0.62, 0.86].forEach((k, i) => photo(188, 68, 286, 56, k, i + 4));
  },
};

// ───────── 06 Lanterns on the river ─────────
export const lanterns: SceneDef = {
  id: 'lanterns', name: t2('Lantern River', 'แม่น้ำแห่งแสงไฟ'),
  frag: { x: 131, y: 22 }, char: { x: 155, y: 134, pose: 'back' },
  bg(g, p) {
    grad(g, 0, 0, W, 100, [[0, '#121838'], [0.6, mix('#2a2860', '#302a66', p)], [1, mix('#4a3570', '#5a3a72', p)]]);
    glow(g, 250, 30, 18, '#fff4d6', 0.4); disc(g, 250, 30, 8, '#fff4d6'); disc(g, 247, 28, 2, '#f0e6c8'); disc(g, 253, 33, 1, '#f0e6c8');
    hills(g, 96, 3, 0.04, 2, '#1e1d40', 2, 0.11);
    for (let x = 0; x < W; x += 9) { const h = 4 + ((x * 7) % 6); disc(g, x, 94 - h, 4, '#1a1938'); }
    // chedi silhouette
    const cx = 72; rect(g, cx - 10, 88, 21, 6, '#1a1938'); rect(g, cx - 7, 82, 15, 6, '#1a1938'); ellipse(g, cx, 78, 6, 5, '#1a1938'); rect(g, cx - 2, 64, 5, 12, '#1a1938'); line(g, cx, 52, cx, 64, '#1a1938');
    const r = rng(17); for (let i = 0; i < 26; i++) px(g, r() * W, 90 + r() * 8, r() < 0.5 ? '#ffd98a' : '#ffb38a');
    grad(g, 0, 100, W, 52, [[0, '#24285a'], [1, '#12163a']]);
    rect(g, 0, 150, W, 30, '#1c2440'); for (let x = 0; x < W; x += 3) rect(g, x, 148 - ((x * 13) % 4), 1, 4, '#22304a');
    person(g, 96, 138, '#131328', 12); person(g, 106, 140, '#131328', 10); person(g, 220, 137, '#131328', 13); person(g, 228, 141, '#131328', 9);
  },
  fx(g, t, p, m) {
    stars(g, 6, 60, t, 0, 0, W, 80, '#fff6e0', m);
    shimmerLines(g, 102, 148, t, '#3a4280', 40, m);
    for (let y = 100; y < 148; y += 2) withAlpha(g, 0.6, () => rect(g, 246 + Math.round((m ? Math.sin(t * 2 + y) : 0) * 3), y, 9 - (y - 100) / 8, 1, '#fff2c8'));
    const n = 7 + Math.round(p * 5);
    for (let i = 0; i < n; i++) {
      const r = rng(i * 31 + 1); const y = 108 + r() * 38, sp = 3 + r() * 3; const x = ((r() * 400 + (m ? t * sp : 0)) % 380) - 30;
      const s = 0.6 + (y - 108) / 50;
      glow(g, x, y - 3, Math.round(8 * s), '#ffb35a', 0.4);
      withAlpha(g, 0.4, () => rect(g, x - 1, y + 2, 3, 6, '#ffb35a'));
      rect(g, x - 3 * s, y, 7 * s, 2, '#5a9a5e'); px(g, x - 1, y - 1, '#f4a0c0'); px(g, x + 1, y - 1, '#ffd98a');
      px(g, x, y - 2 - (m && Math.sin(t * 9 + i) > 0 ? 1 : 0), '#fff1a0'); px(g, x, y - 1, '#ffb35a');
    }
    const sk = 4 + Math.round(p * 8);
    for (let i = 0; i < sk; i++) {
      const r = rng(i * 17 + 9); const x = 20 + r() * 280; const y = 96 - (((m ? t * (3 + r() * 3) : 0) + r() * 100) % 100);
      const sx = x + (m ? Math.sin(t * 0.5 + i) * 4 : 0);
      glow(g, sx, y, 7, '#ff9a4a', 0.35); box(g, sx - 2, y - 3, 5, 6, '#ffb35a', '#c9683a'); px(g, sx, y + 2, '#fff1a0');
    }
  },
};

// ───────── 07 Rooftop under the stars ─────────
export const rooftop: SceneDef = {
  id: 'rooftop', name: t2('Starry Rooftop', 'ดาดฟ้าใต้แสงดาว'),
  frag: { x: 196, y: 18 }, char: { x: 152, y: 124, pose: 'back' },
  bg(g, p) {
    grad(g, 0, 0, W, 132, [[0, '#0d1134'], [0.6, '#262b6a'], [1, mix('#4b3a7a', '#5a3f80', p)]]);
    for (let x = 0; x < W; x++) { const y = 100 - x * 0.28; withAlpha(g, 0.35, () => dither(g, x, Math.round(y - 14), 1, 28, '#5a4f96', 0.4)); }
    stars(g, 44, 160, 0, 0, 0, W, 110, '#d8d8ff', false);
    const r = rng(33);
    for (let x = 0; x < W;) { const w = 10 + Math.floor(r() * 18), h = 16 + Math.floor(r() * 34); building(g, x, 134 - h, w, h, '#1d1e44', '#24265a', r() < 0.5 ? '#ffd98a' : '#ffa8c8', x * 2, 0.3); if (r() < 0.25) rect(g, x + w / 2, 134 - h - 6, 1, 6, '#1d1e44'); x += w + 1; }
    rect(g, 0, 130, W, 10, '#5c5675'); rect(g, 0, 130, W, 1, '#7a7495');
    rect(g, 0, 140, W, 40, '#4a4560'); for (let x = 0; x < W; x += 30) rect(g, x, 140, 1, 40, '#3e3a52'); rect(g, 0, 160, W, 1, '#3e3a52');
    // water tower
    for (const lx of [244, 266]) rect(g, lx, 92, 2, 40, '#2e2a48'); line(g, 244, 100, 268, 120, '#2e2a48'); line(g, 268, 100, 244, 120, '#2e2a48');
    box(g, 238, 66, 36, 28, '#3a3555', '#1e1a30'); for (let x = 242; x < 272; x += 5) rect(g, x, 68, 1, 24, '#45406a'); rect(g, 236, 62, 40, 4, '#2e2a48');
    box(g, 44, 150, 44, 14, '#c96f8a', O); for (let x = 48; x < 86; x += 6) rect(g, x, 151, 1, 12, '#e89aae'); rect(g, 45, 156, 42, 1, '#e89aae');
    plant(g, 30, 140, '#d9825b', '#4e7a5e', '#3a5a4a', 1.3); plant(g, 290, 142, '#7a8fd6', '#4e7a5e', '#3a5a4a', 1.5);
    for (let x = 40; x < 290; x++) px(g, x, 90 + Math.round(Math.sin((x - 40) / 250 * Math.PI) * 10), '#3b3350');
  },
  fx(g, t, p, m) {
    stars(g, 45, 50, t, 0, 0, W, 100, '#fff6e0', m);
    if (m) {
      const period = 7 - p * 4; const k = (t % period) / period;
      if (k < 0.12) { const sx = 60 + ((Math.floor(t / period) * 97) % 200), sy = 14 + ((Math.floor(t / period) * 37) % 30); const q = k / 0.12;
        for (let i = 0; i < 10; i++) withAlpha(g, (1 - i / 10) * (1 - q), () => px(g, sx + q * 50 - i * 2, sy + q * 22 - i, '#ffffff')); }
      const px0 = ((t * 6) % 400) - 40; if (Math.sin(t * 4) > 0) px(g, px0, 30, '#ff7d7d'); px(g, px0 + 1, 30, '#ffffff');
    }
    for (let i = 0; i < 20; i++) { const x = 46 + i * 12.5; const y = 90 + Math.round(Math.sin((x - 40) / 250 * Math.PI) * 10) + 1; const c = ['#ffd98a', '#ff9fb2', '#9fe3ff'][i % 3]; const on = !m || Math.sin(t * 2.4 + i) > -0.3; if (on) { glow(g, x, y, 3, c, 0.5); px(g, x, y, c); } }
  },
};
