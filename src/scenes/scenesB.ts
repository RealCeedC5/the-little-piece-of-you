import type { SceneDef } from './types';
import { W, H, rect, px, disc, ellipse, line, box, grad, dither, glow, stars, cloud, rain, particles, rng, mix, withAlpha, shimmerLines, hills, mountain, roundTree, snow, building } from './pixel';
import { cat, bird, whale, flower } from './sprites';

const O = '#2b2238';
const t2 = (en: string, th: string) => ({ en, th });
const books = (g: CanvasRenderingContext2D, x: number, y: number, w: number, seed: number, maxH = 14) => {
  const r = rng(seed); const cols = ['#e85d75', '#7fb7e8', '#f4c66b', '#9bd18b', '#b59ae6', '#f29e7a', '#6b8fbf', '#e8a0c0', '#c9a07a', '#5a9a8a'];
  let cx = x;
  while (cx < x + w - 3) {
    const bw = 2 + Math.floor(r() * 3), bh = maxH - Math.floor(r() * 5);
    if (r() < 0.06 && cx < x + w - 10) { for (let i = 0; i < bh - 2; i++) rect(g, cx + Math.floor(i * 0.5), y - i - 1, bw, 1, cols[Math.floor(r() * cols.length)]); cx += 6; continue; }
    rect(g, cx, y - bh, bw, bh, cols[Math.floor(r() * cols.length)]); rect(g, cx, y - bh + 2, bw, 1, 'rgba(255,255,255,0.3)'); rect(g, cx, y - 3, bw, 1, 'rgba(0,0,0,0.15)');
    cx += bw;
  }
};

// ───────── 08 Mountain above the clouds ─────────
export const mountainScene: SceneDef = {
  id: 'mountain', name: t2('Above the Clouds', 'เหนือทะเลเมฆ'),
  frag: { x: 118, y: 66 }, char: { x: 155, y: 106, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 130, [[0, mix('#8e7cc3', '#8fc8ff', p)], [0.55, mix('#f59fb0', '#ffe2c8', p)], [1, mix('#ffd39a', '#fff3d6', p)]]);
    const sy = 100 - p * 44; glow(g, 205, sy, 40, '#fff0b8', 0.55); disc(g, 205, sy, 10, mix('#fff2c4', '#fffbe8', p));
    mountain(g, 62, 114, 110, 52, mix('#9a7fb8', '#a8b8e0', p), '#f6eeff', mix('#86699f', '#93a3cc', p));
    mountain(g, 262, 114, 130, 64, mix('#8a6fa8', '#9aaad6', p), '#f6eeff', mix('#765a92', '#8696c4', p));
    mountain(g, 300, 114, 70, 30, mix('#a08ac0', '#b0c0e6', p));
    for (let i = 0; i < 14; i++) { const r = rng(i + 50); cloud(g, i * 26 - 20 + r() * 8, 104 + r() * 10, 40 + r() * 20, mix('#fff0f3', '#ffffff', p), mix('#f2c9d6', '#e6ecfa', p)); }
    rect(g, 0, 118, W, 62, mix('#fbe6ee', '#f4f7ff', p));
    for (let i = 0; i < 10; i++) { const r = rng(i + 80); cloud(g, i * 36 - 20, 124 + r() * 30, 50 + r() * 24, mix('#fff6f8', '#ffffff', p), mix('#f4d6e0', '#eaf0fb', p)); }
    // ledge
    g.fillStyle = '#5d4a6a'; g.beginPath(); g.moveTo(80, 180); g.lineTo(96, 132); g.lineTo(120, 124); g.lineTo(200, 121); g.lineTo(232, 128); g.lineTo(252, 180); g.fill();
    g.fillStyle = '#6e5a7c'; g.beginPath(); g.moveTo(98, 134); g.lineTo(120, 126); g.lineTo(200, 123); g.lineTo(228, 130); g.lineTo(220, 140); g.lineTo(104, 142); g.fill();
    for (let x = 110; x < 224; x += 3) rect(g, x, 121 + Math.abs(x - 160) * 0.06, 2, 2, '#8fb27a');
    rect(g, 118, 150, 10, 6, '#4a3a56'); rect(g, 200, 160, 14, 8, '#4a3a56'); ellipse(g, 214, 120, 4, 2, '#8a7a96'); ellipse(g, 214, 117, 3, 2, '#9a8aa6'); ellipse(g, 214, 114, 2, 1, '#aa9ab6');
    rect(g, 236, 84, 2, 46, '#4a3a56');
  },
  fx(g, t, p, m) {
    const d = m ? t * 3 : 0;
    for (let i = 0; i < 5; i++) { const r = rng(i + 200); cloud(g, ((i * 80 + d * (0.6 + r() * 0.5)) % 400) - 60, 112 + r() * 22, 46 + r() * 20, mix('#fff8fa', '#ffffff', p), mix('#f2d0dc', '#e6ecfa', p)); }
    if (m) { const bx = 300 - ((t * 10) % 360); bird(g, bx, 60, t); bird(g, bx + 7, 63, t + 0.4); bird(g, bx - 6, 64, t + 0.2); }
    const sw = m ? Math.sin(t * 2) : 0;
    for (let i = 0; i < 8; i++) { const k = i / 8; const x = 238 + k * 38, y = 86 + k * 36 + Math.sin(k * Math.PI) * 4; rect(g, x, y + 1 + sw * (k + 0.2), 3, 4, ['#ff8fa3', '#ffd166', '#7fd1e8', '#a7d46f', '#b58cf0'][i % 5]); }
    for (let x = 238; x < 278; x++) { const k = (x - 238) / 38; px(g, x, 86 + k * 36 + Math.sin(k * Math.PI) * 4, '#4a3a56'); }
  },
};

// ───────── 09 Floating sky islands ─────────
export const skyisland: SceneDef = {
  id: 'skyisland', name: t2('Sky Islands', 'หมู่เกาะลอยฟ้า'),
  frag: { x: 97, y: 28 }, char: { x: 154, y: 102, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, H, [[0, mix('#c6b5ff', '#ffb98f', p)], [0.5, mix('#ffc6e0', '#ffd8a8', p)], [1, mix('#fff1d9', '#fff0c9', p)]]);
    for (const [x, y, w] of [[30, 120, 40], [250, 140, 50], [120, 150, 30], [200, 40, 30]] as const) cloud(g, x, y, w, mix('#ffffff', '#fff6e6', p), mix('#ead8f6', '#ffe0c0', p));
    const isl = (cx: number, cy: number, rx: number, depth: number, seed: number) => {
      for (let y = 0; y < depth; y++) { const w = Math.round(rx * (1 - y / depth) ** 0.8); rect(g, cx - w, cy + y, w * 2, 1, y % 5 === 4 ? '#8a72a6' : '#a98fbd'); }
      const r = rng(seed); for (let i = 0; i < rx / 3; i++) { const x = cx - rx * 0.7 + r() * rx * 1.4; line(g, x, cy + 2, x + (r() - 0.5) * 3, cy + 5 + r() * depth * 0.7, '#6f5a85'); }
      ellipse(g, cx, cy, rx + 1, 4, '#5a9a5e'); ellipse(g, cx, cy - 1, rx, 3, '#8fd18a'); for (let x = -rx + 2; x < rx - 2; x += 4) px(g, cx + x, cy - 3, '#b4e8a8');
    };
    isl(58, 82, 22, 24, 1); isl(262, 94, 26, 26, 2); isl(160, 118, 54, 42, 3);
    for (let x = 80; x < 108; x++) { const k = (x - 80) / 28; px(g, x, 84 + k * 30 + Math.sin(k * Math.PI) * 6, '#6a4a3a'); if (x % 4 === 0) rect(g, x, 84 + k * 30 + Math.sin(k * Math.PI) * 6, 1, 2, '#8a6a4a'); }
    for (let x = 214; x < 238; x++) { const k = (x - 214) / 24; px(g, x, 116 - k * 22 + Math.sin(k * Math.PI) * 5, '#6a4a3a'); }
    box(g, 120, 100, 22, 16, '#fff1e0', O); g.fillStyle = '#ff9fa8'; g.beginPath(); g.moveTo(117, 101); g.lineTo(131, 89); g.lineTo(145, 101); g.fill(); line(g, 117, 101, 131, 89, O); line(g, 131, 89, 145, 101, O);
    box(g, 127, 107, 7, 9, '#c98f6b', O); box(g, 136, 104, 5, 5, mix('#a8d8ff', '#ffe2a0', p), O); rect(g, 138, 90, 3, 6, '#9a8090');
    roundTree(g, 196, 117, 7, '#7fc77a', '#8a5a42', '#a8e09a'); roundTree(g, 262, 92, 5, '#8fd18a', '#8a5a42');
    disc(g, 52, 76, 3, '#ffb3c6'); disc(g, 60, 75, 2, '#fff1a8'); disc(g, 66, 77, 2, '#ffb3c6');
  },
  fx(g, t, p, m) {
    const wx = m ? 360 - ((t * 6) % 460) : 200; whale(g, wx, 44 + (m ? Math.sin(t * 0.6) * 3 : 0), t, mix('#8a9ae0', '#e0a080', p * 0.5), '#e6ecff');
    for (let y = 72; y > 20; y -= 2) { const k = (y + (m ? t * 30 : 0)) % 8; withAlpha(g, 0.7, () => rect(g, 284, y, 3, 1, k < 4 ? '#bfe8ff' : '#ffffff')); }
    particles(g, t, 12, ['#ffffff', '#fff1a8'], { vx: m ? 1 : 0, vy: m ? -4 : 0, seed: 9, sway: 2 });
    const d = m ? t * 4 : 0; cloud(g, ((d + 60) % 400) - 60, 20, 30, '#ffffff', mix('#ead8f6', '#ffe0c0', p)); cloud(g, ((d * 0.6 + 260) % 400) - 60, 64, 22, '#ffffff', mix('#ead8f6', '#ffe0c0', p));
  },
};

// ───────── 10 Lighthouse at dawn ─────────
export const lighthouse: SceneDef = {
  id: 'lighthouse', name: t2('Lighthouse at Dawn', 'ประภาคารยามรุ่งสาง'),
  frag: { x: 108, y: 34 }, char: { x: 168, y: 108, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 112, [[0, mix('#141a44', '#4a6bb8', p)], [0.6, mix('#3a3f86', '#e89ab8', p)], [1, mix('#c86fa0', '#ffd59a', p)]]);
    if (p > 0.2) { glow(g, 96, 112, 36, '#ffe0a0', p * 0.6); disc(g, 96, 112, 11, '#fff0c0'); }
    grad(g, 0, 112, W, 68, [[0, mix('#3a3a80', '#7a7ac0', p)], [1, mix('#151b44', '#2a3570', p)]]);
    g.fillStyle = '#2d2745'; g.beginPath(); g.moveTo(140, 180); g.lineTo(140, 128); g.lineTo(170, 124); g.lineTo(230, 120); g.lineTo(320, 116); g.lineTo(320, 180); g.fill();
    g.fillStyle = '#3f5a4a'; g.beginPath(); g.moveTo(140, 128); g.lineTo(170, 124); g.lineTo(230, 120); g.lineTo(320, 116); g.lineTo(320, 120); g.lineTo(230, 124); g.lineTo(170, 128); g.lineTo(140, 131); g.fill();
    for (let y = 131; y < 180; y += 7) line(g, 140, y, 150 + (y * 3) % 20, y + 3, '#241f3a');
    for (let y = 0; y < 80; y++) { const w = Math.round(8 - y * 0.035); const yy = 120 - y; rect(g, 250 - w, yy, w * 2 + 1, 1, Math.floor(y / 12) % 2 ? '#e85d75' : '#f4efe6'); rect(g, 250 + w - 2, yy, 2, 1, 'rgba(0,0,0,0.15)'); }
    rect(g, 241, 40, 19, 2, '#2b2238'); box(g, 244, 30, 13, 10, '#ffe9a8', O); rect(g, 250, 30, 1, 10, O);
    g.fillStyle = '#3a3050'; g.beginPath(); g.moveTo(242, 30); g.lineTo(250, 22); g.lineTo(259, 30); g.fill(); px(g, 250, 20, '#3a3050'); px(g, 250, 21, '#3a3050');
    box(g, 246, 104, 8, 16, '#7a4e3e', O); box(g, 232, 106, 6, 14, '#fff1e0', O);
    for (const [x, y, w] of [[30, 150, 18], [60, 162, 12], [10, 168, 22]] as const) { ellipse(g, x, y, w / 2, 4, '#2a2545'); ellipse(g, x - 1, y - 1, w / 2 - 2, 2, '#3a3458'); }
  },
  fx(g, t, p, m) {
    withAlpha(g, 1 - p, () => stars(g, 12, 50, t, 0, 0, W, 80, '#fff6e0', m));
    shimmerLines(g, 114, 178, t, mix('#5a5aa8', '#ffd0b0', p), 50, m);
    if (p > 0.2) for (let y = 114; y < 170; y += 2) withAlpha(g, p * 0.7, () => rect(g, 90 + (m ? Math.sin(t * 2 + y) * 2 : 0), y, 13 - (y - 114) / 6, 1, '#ffe7b8'));
    const ang = m ? Math.sin(t * 0.7) * 1.2 : 0.6; const a = 0.22 * (1 - p * 0.7);
    withAlpha(g, a, () => { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff2b8'; g.beginPath(); g.moveTo(250, 35); g.lineTo(250 - 200 * Math.cos(ang - 0.08), 35 + 200 * Math.sin(ang - 0.08) * 0.3); g.lineTo(250 - 200 * Math.cos(ang + 0.08), 35 + 200 * Math.sin(ang + 0.08) * 0.3); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'; });
    glow(g, 250, 35, 10, '#ffe9a8', 0.6 - p * 0.4);
    if (m) { const bx = ((t * 12) % 360) - 20; bird(g, bx, 70 + Math.sin(t) * 5, t, mix('#e6e6ff', '#3a3350', p)); bird(g, bx - 10, 74 + Math.sin(t + 1) * 5, t + 0.3, mix('#e6e6ff', '#3a3350', p)); }
  },
};

// ───────── 11 Candlelit writing desk ─────────
export const desk: SceneDef = {
  id: 'desk', name: t2('Writing Desk', 'โต๊ะเขียนจดหมาย'),
  frag: { x: 92, y: 36 }, char: { x: 156, y: 100, pose: 'front' },
  bg(g, p) {
    rect(g, 0, 0, W, 150, '#4a3a52'); for (let x = 0; x < W; x += 12) rect(g, x, 0, 6, 150, '#4f3e57');
    box(g, 56, 22, 88, 78, '#6a4a3e', O); grad(g, 60, 26, 80, 70, [[0, '#1b2150'], [1, '#3a3f7a']]);
    for (let i = 0; i < 4; i++) { const x = 60 + i * 22; rect(g, x, 72 - i * 3, 20, 24 + i * 3, '#2a2c5a'); g.fillStyle = '#e8ecf7'; g.beginPath(); g.moveTo(x - 2, 72 - i * 3); g.lineTo(x + 10, 64 - i * 3); g.lineTo(x + 22, 72 - i * 3); g.fill(); rect(g, x + 6, 78 - i * 3, 3, 3, '#ffd98a'); }
    rect(g, 99, 26, 2, 70, '#6a4a3e'); rect(g, 60, 60, 80, 2, '#6a4a3e');
    dither(g, 60, 26, 10, 8, '#e8f0ff', 0.4); dither(g, 130, 88, 10, 8, '#e8f0ff', 0.4);
    rect(g, 168, 52, 124, 3, '#7a4e3e'); books(g, 172, 52, 52, 4, 15); box(g, 232, 38, 14, 14, '#c9a06a', O); grad(g, 234, 40, 10, 10, [[0, '#ffd0a0'], [1, '#a8c8ff']]);
    disc(g, 268, 44, 7, O); disc(g, 268, 44, 6, '#fff7ee'); line(g, 268, 44, 268, 40, O); line(g, 268, 44, 271, 45, O);
    rect(g, 0, 150, W, 30, '#3a2c3a');
  },
  fx(g, t, p, m) {
    g.save(); g.beginPath(); g.rect(60, 26, 80, 70); g.clip(); snow(g, m ? t : 0, 40, '#ffffff', 60, 26, 140, 96, 10); g.restore();
    const f = m ? Math.sin(t * 11) * 1.5 + Math.sin(t * 7) : 0;
    glow(g, 214, 92, 60 + f * 2, '#ffbf6a', 0.32 + p * 0.1);
  },
  fg(g, t, p, m) {
    box(g, 36, 116, 248, 6, '#a06a4e', O, '#c48a68'); box(g, 44, 122, 232, 30, '#7a4e3e', O);
    for (const x of [60, 132, 204]) { box(g, x, 128, 56, 18, '#8a5a46', O); rect(g, x + 26, 135, 4, 3, '#e8c06a'); }
    // papers, letters, ink
    box(g, 120, 110, 30, 7, '#fffdf6', '#c9b8a8'); for (let i = 0; i < 4; i++) rect(g, 124, 112 + i, 18 - i * 3, 1, '#9a8bb0');
    box(g, 176, 108, 22, 9, '#fff3e0', '#c9b8a8'); line(g, 176, 108, 187, 113, '#c9b8a8'); line(g, 197, 108, 187, 113, '#c9b8a8'); disc(g, 187, 113, 2, '#e85d75');
    box(g, 232, 106, 9, 10, '#2a3a6a', O); line(g, 238, 106, 246, 92, '#f4efe6'); line(g, 239, 106, 247, 93, '#e0d8f0');
    books(g, 252, 116, 24, 12, 10);
    box(g, 82, 108, 12, 9, '#f4efe6', O); px(g, 94, 110, O); px(g, 95, 111, O); px(g, 94, 112, O);
    if (m) for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1); withAlpha(g, (1 - k) * 0.6, () => px(g, 88 + Math.sin(k * 6 + i) * 1.5, 106 - k * 10, '#ffffff')); }
    // candle
    box(g, 208, 112, 13, 4, '#c9a06a', O); box(g, 211, 98, 7, 14, '#fff1dc', O);
    const f = m ? Math.round(Math.sin(t * 13) * 0.8) : 0;
    px(g, 214 + f, 92, '#fff8c0'); rect(g, 213, 93, 3, 3, '#ffd66a'); px(g, 214, 96, '#ff9a4a'); px(g, 214 + f, 91, '#fff1a0');
    glow(g, 214, 94, 8, '#ffe08a', 0.6);
  },
};

// ───────── 12 Flower field ─────────
const FIELD_COLS = ['#ff8fa3', '#ffd166', '#ffffff', '#b58cf0', '#7fd1e8', '#ff9e7a', '#f7a8c4'];
export const flowerfield: SceneDef = {
  id: 'flowerfield', name: t2('Flower Field', 'ทุ่งดอกไม้'),
  frag: { x: 205, y: 50 }, char: { x: 156, y: 110, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 106, [[0, mix('#8fd0ff', '#9fd0ff', p)], [0.7, mix('#cdeeff', '#ffe6c8', p)], [1, mix('#fff6e0', '#fff0d0', p)]]);
    glow(g, 270, 24, 26, '#fff6c8', 0.55); disc(g, 270, 24, 9, '#fffbe0');
    hills(g, 96, 4, 0.03, 1, mix('#a6d49a', '#b8d494', p), 3, 0.09); hills(g, 104, 3, 0.05, 3, mix('#8cc480', '#9cc47c', p));
    roundTree(g, 48, 99, 9, '#6fb76a', '#8a5a42', '#8fd18a'); roundTree(g, 278, 101, 6, '#7fc77a', '#8a5a42');
    grad(g, 0, 106, W, 74, [[0, '#86c878'], [1, '#5ea85a']]);
    const r = rng(42);
    for (let y = 106; y < 128; y += 2) for (let i = 0; i < 70; i++) px(g, r() * W, y + r() * 2, FIELD_COLS[Math.floor(r() * FIELD_COLS.length)]);
  },
  fx(g, t, p, m) {
    const d = m ? t * 3 : 0;
    cloud(g, ((d + 30) % 400) - 50, 18, 40, '#ffffff', '#e6f0ff'); cloud(g, ((d * 0.7 + 200) % 400) - 50, 36, 28, '#ffffff', '#e6f0ff');
    const r = rng(43);
    for (let y = 128; y < 180; y += 4) {
      const n = 26, s = (y - 120) / 20;
      for (let i = 0; i < n; i++) {
        const x0 = r() * W, c = FIELD_COLS[Math.floor(r() * FIELD_COLS.length)];
        const sw = m ? Math.sin(t * (1.2 + p) + x0 * 0.05 - y * 0.05) * (1 + p * 1.5) * s * 0.6 : 0;
        const x = x0 + sw;
        rect(g, x0, y, 1, Math.ceil(s * 2), '#4e9a5e');
        if (s < 1.5) px(g, x, y - 1, c); else { px(g, x, y - 2, c); px(g, x - 1, y - 1, c); px(g, x + 1, y - 1, c); px(g, x, y, c); px(g, x, y - 1, '#ffe27a'); }
      }
    }
    if (m) for (let i = 0; i < 3; i++) { const bx = 160 + Math.sin(t * 0.5 + i * 2) * 90, by = 100 + Math.sin(t * 0.9 + i) * 20; const up = Math.sin(t * 14 + i) > 0; const c = ['#ffb3c6', '#fff1a8', '#b6d8ff'][i]; px(g, bx, by, O); px(g, bx - 1, by - (up ? 1 : 0), c); px(g, bx + 1, by - (up ? 1 : 0), c); px(g, bx - 2, by - (up ? 2 : 0), c); px(g, bx + 2, by - (up ? 2 : 0), c); }
    particles(g, t, 10, ['#ffd0e0', '#ffffff'], { vx: m ? 12 : 0, vy: m ? 4 : 0, seed: 4, sway: 3 });
  },
  fg(g, t, p, m) {
    const r = rng(44);
    for (let i = 0; i < 18; i++) { const x = r() * W, y = 168 + r() * 12; const sw = m ? Math.sin(t * 1.3 + x * 0.05) * 1.5 : 0; flower(g, x + sw, y, (['round', 'daisy', 'tulip'] as const)[i % 3], FIELD_COLS[i % FIELD_COLS.length], '#ffe27a', 2, '#4e9a5e'); }
  },
};

// ───────── 13 Small bookstore ─────────
export const bookstore: SceneDef = {
  id: 'bookstore', name: t2('Little Bookstore', 'ร้านหนังสือเล็ก ๆ'),
  frag: { x: 172, y: 21 }, char: { x: 165, y: 130, pose: 'front' }, pet: { x: 72, y: 124, r: 10 },
  bg(g, p) {
    rect(g, 0, 0, W, 146, '#5e4238'); rect(g, 0, 146, W, 34, '#8a5e44'); for (let y = 152; y < H; y += 7) rect(g, 0, y, W, 1, '#74503a');
    box(g, 130, 28, 60, 64, '#5a3a32', O); grad(g, 134, 32, 52, 56, [[0, mix('#8a9abf', '#2e3466', p)], [1, mix('#b8c4dc', '#4a4a80', p)]]); rect(g, 159, 32, 2, 56, '#5a3a32'); rect(g, 134, 59, 52, 2, '#5a3a32');
    for (const [x0, x1] of [[14, 124], [196, 306]] as const) {
      box(g, x0, 16, x1 - x0, 132, '#7a4e3e', O);
      for (let y = 38; y <= 146; y += 21) { rect(g, x0 + 2, y, x1 - x0 - 4, 2, '#5a3a32'); books(g, x0 + 3, y, x1 - x0 - 6, y * x0, 17); }
      books(g, x0 + 3, 36, x1 - x0 - 6, x0 + 7, 17);
    }
    rect(g, 228, 34, 2, 114, '#c9a06a'); rect(g, 246, 34, 2, 114, '#c9a06a'); for (let y = 44; y < 146; y += 12) rect(g, 228, y, 20, 2, '#c9a06a');
    box(g, 26, 128, 92, 20, '#8a5a46', O, '#a87058'); rect(g, 27, 128, 90, 3, '#c48a68');
    box(g, 94, 116, 18, 12, '#c9a06a', O); rect(g, 97, 119, 12, 4, '#3a3050'); rect(g, 92, 113, 22, 3, '#a07850');
    for (const [x, n] of [[132, 5], [142, 3]] as const) for (let i = 0; i < n; i++) box(g, x - (i % 2), 146 - (i + 1) * 4, 10, 4, ['#e85d75', '#7fb7e8', '#f4c66b', '#9bd18b', '#b59ae6'][i], O);
    rect(g, 159, 0, 1, 10, '#3b3350'); box(g, 152, 10, 16, 6, '#c9a06a', O);
  },
  fx(g, t, p, m) {
    g.save(); g.beginPath(); g.rect(134, 32, 52, 56); g.clip(); withAlpha(g, 0.6, () => rain(g, m ? t : 0, 40, '#e0e8ff', 0.2, 180, 134, 32, 186, 88)); g.restore();
    glow(g, 160, 20, 36 + (m ? Math.sin(t * 2) : 0), '#ffd98a', 0.3 + p * 0.15);
    cat(g, 72, 124, t, '#6a6a7a', '#4a4a5a', true, m);
    particles(g, t, 10, ['rgba(255,240,200,0.6)'], { vx: m ? 1 : 0, vy: m ? -1 : 0, seed: 15, x0: 130, y0: 20, x1: 200, y1: 140, sway: 2 });
  },
};

// ───────── 14 Beach at sunset ─────────
export const beach: SceneDef = {
  id: 'beach', name: t2('Sunset Beach', 'ชายหาดยามอาทิตย์อัสดง'),
  frag: { x: 214, y: 36 }, char: { x: 150, y: 124, pose: 'back' },
  bg(g, p) {
    grad(g, 0, 0, W, 100, [[0, mix('#5a4a9a', '#2e2c6a', p)], [0.45, mix('#d878a8', '#8a4f9a', p)], [0.8, mix('#ff9e7a', '#e2708a', p)], [1, mix('#ffd08a', '#ffad7a', p)]]);
    const sy = 92 + p * 10; glow(g, 160, sy, 40, '#ffd08a', 0.5);
    g.save(); g.beginPath(); g.rect(0, 0, W, 100); g.clip(); disc(g, 160, sy, 14, mix('#fff0b8', '#ffc98a', p)); for (let i = 0; i < 4; i++) rect(g, 144, sy + 2 + i * 3, 32, 1, mix('#ff9e7a', '#e2708a', p)); g.restore();
    ellipse(g, 40, 100, 30, 4, mix('#7a4a8a', '#3a2a5a', p)); ellipse(g, 30, 98, 14, 4, mix('#7a4a8a', '#3a2a5a', p));
    grad(g, 0, 100, W, 40, [[0, mix('#9a6ab0', '#5a3f8a', p)], [1, mix('#4a4a8a', '#2a2a6a', p)]]);
    grad(g, 0, 138, W, 42, [[0, mix('#f2c9a0', '#c99a8a', p)], [1, mix('#e8b48a', '#a8807a', p)]]);
    const r = rng(61); for (let i = 0; i < 40; i++) px(g, r() * W, 142 + r() * 38, mix('#d9a880', '#9a707a', p));
    for (const [x, y, c] of [[70, 160, '#ffb3c6'], [230, 168, '#fff1d0'], [110, 172, '#ffd0a0']] as const) { disc(g, x, y, 2, c); px(g, x, y - 2, c); }
    rect(g, 288, 60, 3, 80, '#3a2545'); for (let i = 0; i < 5; i++) { const a = -2.6 + i * 0.6; line(g, 289, 60, 289 + Math.cos(a) * 22, 60 + Math.sin(a) * 10 + 6, '#3a2545'); line(g, 289, 61, 289 + Math.cos(a) * 20, 61 + Math.sin(a) * 10 + 7, '#3a2545'); }
  },
  fx(g, t, p, m) {
    if (p > 0.3) withAlpha(g, (p - 0.3), () => stars(g, 70, 30, t, 0, 0, W, 50, '#fff6e0', m));
    shimmerLines(g, 102, 136, t, mix('#c98ac0', '#8a6ab0', p), 40, m);
    for (let y = 101; y < 136; y += 2) withAlpha(g, 0.8, () => rect(g, 154 + (m ? Math.sin(t * 2.5 + y * 0.7) * 3 : 0) - (y - 100) / 6, y, 12 + (y - 100) / 3, 1, mix('#ffe2a0', '#ffc08a', p)));
    const wave = m ? Math.sin(t * 0.8) : 0; const y0 = 138 + wave * 2.5;
    withAlpha(g, 0.85, () => { for (let x = 0; x < W; x += 2) { const yy = y0 + Math.sin(x * 0.07 + t) * 1; rect(g, x, yy, 2, 1, '#ffffff'); if ((x / 2) % 3 === 0) px(g, x, yy + 1, '#ffffff'); } });
    withAlpha(g, 0.3, () => rect(g, 0, Math.round(y0) + 1, W, 3, '#c9d0ff'));
    if (m) { const bx = ((t * 9) % 380) - 30; bird(g, bx, 50 + Math.sin(t) * 4, t, '#3a2545'); bird(g, bx + 10, 46 + Math.sin(t + 1) * 4, t + 0.3, '#3a2545'); }
  },
};
