import type { SceneDef } from './types';
import { W, H, rect, px, disc, ellipse, line, box, grad, dither, glow, stars, cloud, particles, rng, mix, withAlpha, shimmerLines, hills, mountain, pine, roundTree, snow, fireflies } from './pixel';
import { cat, bird, deer, person, character, flower, CHAR_PAL } from './sprites';

const O = '#2b2238';
const t2 = (en: string, th: string) => ({ en, th });

// ───────── 15 Morning garden ─────────
export const garden: SceneDef = {
  id: 'garden', name: t2('Morning Garden', 'สวนยามเช้า'),
  frag: { x: 128, y: 40 }, char: { x: 158, y: 108, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 110, [[0, mix('#cfe4ff', '#b0dcff', p)], [1, mix('#ffe8d6', '#fff4d9', p)]]);
    const sx = 70 + p * 25, sy = 76 - p * 26; glow(g, sx, sy, 30, '#fff0c0', 0.5); disc(g, sx, sy, 9, '#fff6d8');
    hills(g, 100, 3, 0.04, 2, '#9ccf8f', 2, 0.1);
    for (let x = 0; x < W; x += 7) disc(g, x, 100, 6, '#6fa86a'); rect(g, 0, 100, W, 14, '#6fa86a');
    for (let x = 4; x < W; x += 8) { rect(g, x, 100, 5, 18, '#fff6ea'); px(g, x + 2, 99, '#fff6ea'); rect(g, x + 4, 100, 1, 18, '#e6d8c8'); }
    rect(g, 0, 105, W, 2, '#f0e4d4'); rect(g, 0, 113, W, 2, '#f0e4d4');
    box(g, 240, 70, 44, 48, '#c98f6b', O); g.fillStyle = '#7a4e5a'; g.beginPath(); g.moveTo(236, 72); g.lineTo(262, 54); g.lineTo(288, 72); g.fill(); line(g, 236, 72, 262, 54, O); line(g, 262, 54, 288, 72, O);
    box(g, 255, 90, 13, 28, '#8a5a42', O); box(g, 272, 80, 8, 8, '#bfe3ff', O); px(g, 265, 104, '#e8c06a');
    for (let x = 20; x < 90; x += 9) flower(g, x, 112, 'tulip', ['#ff8fa3', '#ffd166', '#b58cf0'][(x / 9) % 3 | 0], '#ffffff', 2, '#4e9a5e');
    grad(g, 0, 118, W, 62, [[0, '#9bc77f'], [1, '#7fb06a']]);
    for (const y of [128, 144, 162]) { const h = y === 162 ? 10 : 8; box(g, 50, y, 220, h, '#8a5a42', '#6a4232'); for (let x = 54; x < 266; x += 6) rect(g, x, y + 3, 4, 1, '#6a4232'); }
    box(g, 196, 118, 10, 8, '#7fb7e8', O); line(g, 206, 120, 211, 117, O); rect(g, 198, 116, 6, 2, '#7fb7e8');
  },
  fx(g, t, p, m) {
    const r = rng(71);
    for (const y of [128, 144, 162]) for (let x = 56; x < 266; x += 12) { const h = 2 + Math.round(p * 2) + (r() < 0.3 ? 1 : 0); rect(g, x, y - h + 1, 1, h, '#5aa85a'); px(g, x - 1, y - h + 1, '#7fd17a'); px(g, x + 1, y - h + 2, '#7fd17a'); if (m && Math.sin(t * 2 + x + y) > 0.92) { px(g, x + 1, y - h, '#ffffff'); glow(g, x + 1, y - h, 2, '#ffffff', 0.5); } }
    const hop = m ? Math.abs(Math.sin(t * 3)) * 2 : 0; disc(g, 36, 96 - hop, 3, '#8a6a5a'); px(g, 33, 95 - hop, '#ff9e4a'); px(g, 38, 95 - hop, O); rect(g, 39, 96 - hop, 2, 1, '#8a6a5a');
    if (m) { const bx = ((t * 11) % 380) - 30; bird(g, bx, 40 + Math.sin(t) * 4, t); }
    if (m) for (let i = 0; i < 2; i++) { const bx = 120 + Math.sin(t * 0.6 + i * 3) * 80, by = 90 + Math.cos(t * 0.8 + i) * 15; const up = Math.sin(t * 14 + i) > 0; const c = ['#ffffff', '#ffd166'][i]; px(g, bx, by, O); px(g, bx - 1, by - (up ? 1 : 0), c); px(g, bx + 1, by - (up ? 1 : 0), c); }
  },
};

// ───────── 16 Cozy cabin ─────────
export const cabin: SceneDef = {
  id: 'cabin', name: t2('Cabin in the Snow', 'กระท่อมกลางหิมะ'),
  frag: { x: 236, y: 52 }, char: { x: 166, y: 112, pose: 'front' }, pet: { x: 104, y: 160, r: 10 },
  bg(g, p) {
    rect(g, 0, 0, W, 150, '#8a5a44'); for (let y = 6; y < 150; y += 9) { rect(g, 0, y, W, 1, '#6e4535'); rect(g, 0, y + 1, W, 1, '#a8705a'); }
    rect(g, 0, 150, W, 30, '#5e3d33'); for (let y = 156; y < H; y += 7) rect(g, 0, y, W, 1, '#4e3229');
    box(g, 36, 70, 80, 80, '#8a8598', O); for (let y = 74; y < 148; y += 7) for (let x = 38 + ((y / 7) % 2) * 6; x < 114; x += 12) rect(g, x, y, 10, 5, '#9a95a8');
    box(g, 52, 108, 48, 42, '#2a1f2a', O); box(g, 30, 64, 92, 7, '#7a4e3e', O, '#a06a52');
    box(g, 40, 54, 8, 10, '#fff1dc', O); px(g, 44, 52, '#ffd66a'); box(g, 100, 52, 12, 12, '#c9a06a', O); grad(g, 102, 54, 8, 8, [[0, '#ffd0a0'], [1, '#a8c8ff']]);
    box(g, 66, 56, 10, 8, '#e8d8c0', O); disc(g, 71, 60, 2, O);
    box(g, 196, 36, 76, 66, '#7a4e3e', O); grad(g, 200, 40, 68, 58, [[0, '#141a40'], [1, '#2e3470']]);
    for (const [x, h] of [[210, 24], [228, 32], [252, 20], [262, 28]] as const) pine(g, x, 98, h, '#1e2a4a', '#e8ecf7');
    rect(g, 200, 92, 68, 6, '#e8ecf7'); rect(g, 233, 40, 2, 58, '#7a4e3e'); rect(g, 200, 68, 68, 2, '#7a4e3e');
    dither(g, 200, 40, 12, 10, '#e8f0ff', 0.5); dither(g, 256, 86, 12, 12, '#e8f0ff', 0.5);
    for (let x = 196; x < 274; x++) px(g, x, 34 + Math.round(Math.sin((x - 196) / 78 * Math.PI) * 3), '#3b3350');
    ellipse(g, 100, 164, 48, 9, '#b98ac9'); ellipse(g, 100, 164, 40, 6, '#cfa0dc');
    box(g, 204, 124, 20, 4, '#7a4e3e', O); rect(g, 212, 128, 3, 22, '#5a3a32'); box(g, 210, 117, 7, 7, '#7fb7e8', O);
    box(g, 148, 98, 48, 32, '#c96f6f', O, '#e08a8a'); for (let x = 154; x < 192; x += 8) rect(g, x, 101, 1, 26, '#b85f5f');
    if (p > 0.2) withAlpha(g, (p - 0.2) * 0.4, () => rect(g, 0, 0, W, H, '#1a1028'));
  },
  fx(g, t, p, m) {
    g.save(); g.beginPath(); g.rect(200, 40, 68, 58); g.clip(); snow(g, m ? t : 0, 36, '#ffffff', 200, 40, 268, 98, 9); g.restore();
    const fh = 1 - p * 0.6;
    glow(g, 76, 136, Math.round(58 * fh + (m ? Math.sin(t * 9) * 3 : 0)), '#ff9a4a', 0.35);
    const r = rng(5);
    for (let i = 0; i < 9; i++) {
      const x = 58 + i * 4 + r() * 3, base = 148, h = (10 + r() * 14 + (m ? Math.sin(t * (8 + i) + i) * 4 : 0)) * fh;
      for (let y = 0; y < h; y++) { const k = y / h; const c = k < 0.3 ? '#fff1a0' : k < 0.65 ? '#ffb347' : '#e8603a'; rect(g, x - (1 - k) * 2, base - y, Math.max(1, Math.round((1 - k) * 4)), 1, c); }
    }
    rect(g, 58, 146, 36, 3, '#5a3a2a'); rect(g, 62, 144, 28, 2, '#7a4e3a');
    if (m) for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; withAlpha(g, 1 - k, () => px(g, 70 + i * 5 + Math.sin(k * 8) * 2, 140 - k * 30, '#ffcf6a')); }
    for (let i = 0; i < 10; i++) { const x = 199 + i * 8; const y = 35 + Math.round(Math.sin((x - 196) / 78 * Math.PI) * 3); const c = ['#ffd98a', '#ff9fb2', '#9fe3ff'][i % 3]; if (!m || Math.sin(t * 2 + i) > -0.3) { glow(g, x, y + 1, 3, c, 0.4); px(g, x, y + 1, c); } }
    cat(g, 104, 160, t, '#f4efe6', '#d8c8b8', true, m);
    if (m) for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i / 3) % 1); withAlpha(g, (1 - k) * 0.6, () => px(g, 213 + Math.sin(k * 6 + i), 115 - k * 10, '#ffffff')); }
  },
  fg(g) {
    box(g, 144, 118, 12, 32, '#b85f5f', O, '#d07070'); box(g, 188, 118, 12, 32, '#b85f5f', O, '#d07070'); box(g, 152, 126, 40, 22, '#c96f6f', O);
    box(g, 156, 126, 30, 18, '#f2d29a', O); for (let x = 158; x < 184; x += 5) rect(g, x, 127, 1, 16, '#e0b06a'); rect(g, 157, 134, 28, 1, '#e0b06a');
    rect(g, 150, 148, 3, 4, '#5a3a32'); rect(g, 190, 148, 3, 4, '#5a3a32');
  },
};

// ───────── 17 Firefly forest ─────────
export const forest: SceneDef = {
  id: 'forest', name: t2('Firefly Forest', 'ป่าหิ่งห้อย'),
  frag: { x: 190, y: 30 }, char: { x: 156, y: 124, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 120, [[0, mix('#5fa0a8', '#24345e', p)], [0.6, mix('#7a6aa8', '#3a2f6a', p)], [1, mix('#c88aa8', '#6a4a7a', p)]]);
    const r = rng(9);
    for (let x = -4; x < W + 6; x += 7) pine(g, x + r() * 4, 118, 20 + r() * 14, mix('#6a7aa8', '#2e3a66', p));
    for (let x = -6; x < W + 10; x += 12) pine(g, x + r() * 6, 128, 30 + r() * 20, mix('#3f4a7a', '#232b52', p), mix('#4a5688', '#2a3360', p));
    grad(g, 0, 128, W, 52, [[0, '#2f3a4a'], [1, '#232a38']]);
    g.fillStyle = '#4a4a5f'; g.beginPath(); g.moveTo(150, 128); g.lineTo(170, 128); g.lineTo(220, 180); g.lineTo(100, 180); g.fill();
    for (const [x, w] of [[10, 18], [292, 22]] as const) { rect(g, x, 0, w, 150, '#241f3c'); rect(g, x + 3, 0, 2, 150, '#2e2848'); }
    disc(g, 18, 14, 26, '#1c2a3a'); disc(g, 300, 20, 28, '#1c2a3a'); disc(g, 42, 30, 16, '#1c2a3a'); disc(g, 276, 36, 18, '#1c2a3a');
    for (let x = 0; x < W; x += 3) rect(g, x, 128 - ((x * 7) % 3), 1, 3, '#3a4a5a');
  },
  fx(g, t, p, m) {
    if (p > 0.3) withAlpha(g, p - 0.3, () => stars(g, 17, 30, t, 60, 0, 260, 60, '#fff6e0', m));
    for (const [x, y, c] of [[110, 150, '#8ff0e8'], [122, 156, '#ffb3f0'], [204, 152, '#8ff0e8'], [216, 160, '#8ff0e8'], [62, 140, '#ffb3f0']] as const) {
      glow(g, x, y - 2, 8 + (m ? Math.sin(t * 1.5 + x) * 2 : 0), c, 0.4); rect(g, x, y - 1, 1, 3, '#e6e0f0'); ellipse(g, x, y - 2, 3, 1, c); px(g, x - 1, y - 3, '#ffffff');
    }
    if (p > 0.4) withAlpha(g, Math.min(1, (p - 0.4) * 2), () => deer(g, 232, 122, '#1e1a36'));
    fireflies(g, m ? t : 2, 32, 30, 50, 290, 150, '#f6ff9a', 8);
  },
};

// ───────── 18 Still lake under the moon ─────────
const REFL_PAL = { ...CHAR_PAL, w: '#9fd8ff', W: '#7ab0e0', h: '#3f3560', H: '#5f5590' };
export const lake: SceneDef = {
  id: 'lake', name: t2('Moonlit Lake', 'ทะเลสาบใต้แสงจันทร์'),
  frag: { x: 120, y: 26 }, char: { x: 150, y: 122, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 96, [[0, '#0f1438'], [0.7, '#25296a'], [1, '#3a3a7a']]);
    stars(g, 18, 90, 0, 0, 0, W, 90, '#c8c8ff', false);
    mountain(g, 60, 96, 140, 40, '#1c1f4a', undefined, '#181b42'); mountain(g, 250, 96, 170, 52, '#1a1d48', undefined, '#161940');
    for (let x = 0; x < W; x += 6) pine(g, x, 97, 6 + ((x * 13) % 8), '#141838');
    grad(g, 0, 96, W, 80, [[0, '#2a2c6a'], [1, '#14163a']]);
    withAlpha(g, 0.45, () => { for (let x = 0; x < W; x += 6) { const h = 6 + ((x * 13) % 8); rect(g, x - 1, 97, 3, h, '#0e1030'); } });
    withAlpha(g, 0.35, () => { for (let y = 0; y < 40; y++) { const w = Math.round(70 * (1 - y / 40)); rect(g, 60 - w, 98 + y, w * 2, 1, '#151840'); } for (let y = 0; y < 52; y++) { const w = Math.round(85 * (1 - y / 52)); rect(g, 250 - w, 98 + y, w * 2, 1, '#131638'); } });
    box(g, 118, 136, 74, 5, '#7a5a4a', O, '#9a7a5a'); for (let x = 122; x < 190; x += 8) rect(g, x, 137, 1, 3, '#5a3a32');
    for (const x of [122, 186]) rect(g, x, 141, 3, 10, '#4a3a3a');
    rect(g, 0, 170, W, 10, '#1a1f3a');
    for (let x = 0; x < W; x += 2) { if ((x > 100 && x < 210)) continue; const h = 8 + ((x * 17) % 14); rect(g, x, 180 - h, 1, h, (x % 4) ? '#1e2440' : '#252c4a'); }
  },
  fx(g, t, p, m) {
    glow(g, 210, 36, 22, '#fff4d6', 0.4); disc(g, 210, 36, 9, '#fff4d6'); disc(g, 207, 33, 2, '#efe4c4'); disc(g, 213, 39, 1, '#efe4c4');
    stars(g, 19, 40, t, 0, 0, W, 90, '#fff6e0', m);
    shimmerLines(g, 98, 168, t, '#3a3e88', 40, m);
    for (let y = 98; y < 168; y += 2) withAlpha(g, 0.6 - (y - 98) / 200, () => rect(g, 205 + (m ? Math.sin(t * 2 + y * 0.6) * 3 : 0), y, 11 - (y - 98) / 10, 1, '#fff2c8'));
    // reflection: the other you
    g.save(); g.globalAlpha = 0.55; g.translate(0, 141 * 2 + 1); g.scale(1, -1);
    character(g, 150 + (m ? Math.round(Math.sin(t * 1.7)) : 0), 125, 'front', t + 1.3, { motion: m, pal: REFL_PAL, palKey: 'refl' });
    g.restore();
    withAlpha(g, 0.3, () => { const sp = 0.8; for (let i = 0; i < 4; i++) { const k = ((m ? t * sp : 0) + i / 4) % 1; g.strokeStyle = '#7a80c8'; g.beginPath(); g.ellipse(155, 143, 4 + k * 26, 1 + k * 3, 0, 0, Math.PI * 2); g.stroke(); } });
    fireflies(g, m ? t : 1, 8, 20, 110, 300, 170, '#f6ff9a', 19);
    void REFL_PAL;
  },
};

// ───────── 19 Train station at sunset ─────────
export const station: SceneDef = {
  id: 'station', name: t2('Sunset Station', 'สถานีรถไฟยามเย็น'),
  frag: { x: 130, y: 20 }, char: { x: 150, y: 124, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 118, [[0, mix('#8a6fb8', '#5a4a9a', p)], [0.55, mix('#ff9fa0', '#e88a9a', p)], [1, mix('#ffcf8a', '#ffb07a', p)]]);
    glow(g, 262, 100 + p * 8, 30, '#ffe0a0', 0.5); disc(g, 262, 100 + p * 8, 10, '#fff0c0');
    hills(g, 108, 4, 0.03, 0, mix('#c98aa0', '#a06a8a', p), 2, 0.12);
    const r = rng(3); for (let x = 0; x < W;) { const w = 6 + Math.floor(r() * 10), h = 4 + Math.floor(r() * 12); rect(g, x, 114 - h, w, h, mix('#b07a92', '#8a5a7a', p)); x += w + 2; }
    rect(g, 0, 114, W, 4, '#7a6a7a'); for (let x = 0; x < W; x += 6) rect(g, x, 117, 4, 2, '#5a4a5a');
    rect(g, 0, 120, W, 1, '#4a4458'); rect(g, 0, 124, W, 1, '#4a4458'); rect(g, 0, 121, W, 3, '#8a7a8a');
    rect(g, 0, 126, W, 54, '#c9b8a8'); rect(g, 0, 126, W, 2, '#e8d8c8'); rect(g, 0, 130, W, 2, '#ffd166');
    for (let x = 0; x < W; x += 20) rect(g, x, 132, 1, 48, '#b8a798'); rect(g, 0, 156, W, 1, '#b8a798');
    rect(g, 20, 30, 280, 8, '#5a5a7a'); rect(g, 20, 38, 280, 2, '#3a3a5a'); for (let x = 24; x < 300; x += 10) rect(g, x, 30, 1, 8, '#6a6a8a');
    for (const x of [56, 266]) { rect(g, x, 40, 4, 88, '#6a6a8a'); rect(g, x, 40, 1, 88, '#8a8aa8'); }
    line(g, 110, 40, 110, 48, '#3a3a5a'); disc(g, 110, 54, 6, O); disc(g, 110, 54, 5, '#fff7ee'); line(g, 110, 54, 110, 50, O); line(g, 110, 54, 113, 55, O);
    box(g, 190, 44, 54, 18, '#2a2a3a', O); line(g, 200, 40, 200, 44, '#3a3a5a'); line(g, 234, 40, 234, 44, '#3a3a5a');
    box(g, 218, 112, 40, 4, '#a06a4e', O, '#c48a68'); box(g, 218, 104, 40, 4, '#a06a4e', O); rect(g, 222, 116, 2, 10, '#5a3a32'); rect(g, 252, 116, 2, 10, '#5a3a32');
    box(g, 166, 128, 12, 10, '#e85d75', O, '#ff8fa3'); rect(g, 170, 126, 4, 2, O);
  },
  fx(g, t, p, m) {
    for (let i = 0; i < 8; i++) { const flip = m && Math.sin(t * 3 + i * 1.3) > 0.85; rect(g, 194 + i * 6, 48, 4, 4, flip ? '#fff1a0' : '#ffb347'); rect(g, 194 + i * 6, 54, 4, 4, '#ffb347'); }
    if (m) { const bx = ((t * 8) % 360) - 20; bird(g, bx, 60 + Math.sin(t) * 4, t, '#5a3a5a'); }
    const e = 1 - Math.pow(1 - Math.min(1, p * 1.2), 3); const tx = 340 - e * 330;
    if (p > 0.02) {
      box(g, tx, 92, 300, 28, '#eef2f8', O, '#ffffff'); rect(g, tx + 1, 108, 298, 3, '#5b8cff'); rect(g, tx + 1, 112, 298, 1, '#e85d75');
      for (let x = tx + 10; x < tx + 290; x += 16) box(g, x, 96, 11, 9, mix('#ffe7a8', '#ffd98a', p), '#3a3a5a');
      for (let x = tx + 20; x < tx + 300; x += 48) { disc(g, x, 121, 3, O); disc(g, x + 10, 121, 3, O); }
      g.fillStyle = '#eef2f8'; g.beginPath(); g.moveTo(tx, 92); g.lineTo(tx - 12, 104); g.lineTo(tx - 12, 120); g.lineTo(tx, 120); g.fill(); box(g, tx - 8, 98, 6, 6, '#bfe3ff', '#3a3a5a');
      glow(g, tx - 10, 112, 10, '#fff1a0', 0.5);
    }
  },
};

// ───────── 20 Starry hill ─────────
export const starhill: SceneDef = {
  id: 'starhill', name: t2('Starry Hill', 'เนินเขาใต้ดวงดาว'),
  frag: { x: 96, y: 50 }, char: { x: 150, y: 116, pose: 'sit' },
  bg(g, p) {
    grad(g, 0, 0, W, 150, [[0, '#070b26'], [0.4, '#151a4a'], [0.75, '#2a2a6a'], [1, '#3d2f6a']]);
    for (let x = 0; x < W; x++) { const y = 20 + x * 0.25; withAlpha(g, 0.3, () => dither(g, x, Math.round(y - 12 + Math.sin(x * 0.05) * 4), 1, 24, '#3a3f8a', 0.45)); }
    stars(g, 21, 220, 0, 0, 0, W, 130, '#c8ccff', false);
    const r = rng(22); for (let i = 0; i < 120; i++) { const x = r() * W; px(g, x, 20 + x * 0.25 + (r() - 0.5) * 18, '#e8e8ff'); }
    for (let i = 0; i < 18; i++) px(g, 10 + i * 4 + r() * 3, 138 + r() * 3, '#ffd98a');
    g.fillStyle = '#141a33'; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= W; x += 4) g.lineTo(x, 132 + Math.pow((x - 160) / 160, 2) * 22); g.lineTo(W, 180); g.lineTo(0, 180); g.fill();
    for (let x = 0; x < W; x += 3) { const y = 132 + Math.pow((x - 160) / 160, 2) * 22; rect(g, x, y - ((x * 7) % 3), 1, 3, '#1f2a44'); }
    rect(g, 236, 118, 3, 20, '#0e1226'); disc(g, 237, 110, 10, '#0e1226'); disc(g, 230, 114, 7, '#0e1226'); disc(g, 245, 113, 7, '#0e1226');
  },
  fx(g, t, p, m) {
    const ta = m ? t : 0;
    g.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) {
      const c = ['#3fe0a0', '#7cf0c0', '#ff8fd0'][b], a = (0.08 + p * 0.06) * (b === 2 ? 0.7 : 1);
      for (let x = 0; x < W; x += 2) { const y = 30 + b * 10 + Math.sin(x * 0.03 + ta * 0.4 + b) * 10 + Math.sin(x * 0.011 - ta * 0.2) * 8; const h = 14 + Math.sin(x * 0.05 + ta + b) * 6; withAlpha(g, a, () => rect(g, x, y, 2, h, c)); withAlpha(g, a * 0.5, () => rect(g, x, y - 4, 2, 4, c)); }
    }
    g.globalCompositeOperation = 'source-over';
    stars(g, 23, 60, t, 0, 0, W, 120, '#fff6e0', m);
    if (m) {
      const n = 1 + Math.round(p * 5);
      for (let s = 0; s < n; s++) { const period = 4 + s * 1.3; const k = ((t + s * 1.7) % period) / period; if (k > 0.18) continue; const q = k / 0.18; const seed = Math.floor((t + s * 1.7) / period) * 53 + s * 11; const sx = 40 + (seed % 220), sy = 10 + (seed % 50);
        for (let i = 0; i < 12; i++) withAlpha(g, (1 - i / 12) * (1 - q), () => px(g, sx + q * 60 - i * 2, sy + q * 24 - i * 0.8, '#ffffff')); }
    }
    fireflies(g, m ? t : 0, 6, 40, 120, 280, 160, '#f6ff9a', 31);
  },
};

// ───────── Secret: the Star Garden ─────────
export const stargarden: SceneDef = {
  id: 'stargarden', name: t2('The Star Garden', 'สวนดวงดาว'),
  frag: { x: 214, y: 40 }, char: { x: 155, y: 116, pose: 'front' },
  bg(g, p) {
    grad(g, 0, 0, W, 134, [[0, '#1a1240'], [0.6, '#3a1f6a'], [1, '#6a3a8a']]);
    stars(g, 61, 180, 0, 0, 0, W, 120, '#e8d8ff', false);
    glow(g, 160, 60, 50, '#ffe8ff', 0.3); disc(g, 160, 60, 22, '#fff2fb'); disc(g, 152, 54, 4, '#f0dcf0'); disc(g, 168, 66, 3, '#f0dcf0');
    rect(g, 0, 132, W, 48, '#1f2a4a'); for (let x = 0; x < W; x += 3) rect(g, x, 130 - ((x * 7) % 3), 1, 3, '#2a3a5a');
    for (let y = 0; y < 60; y++) { const a = y / 60; const w = 32 - Math.round(Math.sin(a * Math.PI) * 0); void w; }
    const arch = (x: number) => { box(g, x, 74, 10, 58, '#5a5a8a', O); for (let y = 78; y < 130; y += 6) rect(g, x + 1, y, 8, 1, '#4a4a7a'); };
    arch(126); arch(184); g.strokeStyle = O; g.lineWidth = 1;
    for (let a = 0; a <= 32; a++) { const ang = Math.PI + (a / 32) * Math.PI; const x = 160 + Math.cos(ang) * 29, y = 76 + Math.sin(ang) * 22; rect(g, x - 5, y - 1, 10, 6, '#5a5a8a'); }
    for (let a = 0; a <= 40; a++) { const ang = Math.PI + (a / 40) * Math.PI; px(g, 160 + Math.cos(ang) * 34, 76 + Math.sin(ang) * 27, '#6fbf8a'); if (a % 5 === 0) disc(g, 160 + Math.cos(ang) * 34, 76 + Math.sin(ang) * 27, 1, '#ffb3e0'); }
    ellipse(g, 240, 156, 34, 7, '#2a2f6a'); ellipse(g, 240, 156, 30, 5, '#3a3f8a');
  },
  fx(g, t, p, m) {
    stars(g, 62, 40, t, 0, 0, W, 110, '#fff6e0', m);
    const r = rng(63);
    for (let i = 0; i < 26; i++) { const x = 10 + r() * 300, y = 136 + r() * 40; const c = ['#ffe27a', '#ffb3e0', '#9fe3ff', '#c9b8ff'][i % 4]; const pulse = m ? (Math.sin(t * 1.5 + i) + 1) / 2 : 0.6;
      rect(g, x, y, 1, 5, '#3a7a5a'); glow(g, x, y - 1, 4 + pulse * 3, c, 0.35); px(g, x, y - 1, '#ffffff'); px(g, x - 1, y - 1, c); px(g, x + 1, y - 1, c); px(g, x, y - 2, c); px(g, x, y, c); }
    for (let i = 0; i < 6; i++) withAlpha(g, 0.5, () => px(g, 220 + r() * 40, 152 + r() * 8, '#fff6e0'));
    particles(g, t, 24, ['#fff1a0', '#ffd0f0', '#c9e8ff'], { vx: m ? 1 : 0, vy: m ? -5 : 0, seed: 64, sway: 4 });
  },
};
