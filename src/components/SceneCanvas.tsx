import { useEffect, useRef } from 'react';
import type { SceneId } from '../types';
import { SCENES, W, H } from '../scenes';
import { character, heart, CHAR_W, CHAR_H } from '../scenes/sprites';
import { glow, px, rect } from '../scenes/pixel';

interface Props {
  scene: SceneId;
  phase?: number;
  motion?: boolean;
  fragmentFound?: boolean;
  showChar?: boolean;
  onFragment?: (id: SceneId) => void;
  onChar?: () => void;
  onPet?: () => void;
  className?: string;
}

interface Burst { x: number; y: number; t0: number; kind: 'heart' | 'spark' }

/**
 * Draws an animated pixel scene at 320×180 and scales it up crisply.
 * Static layers are cached; phase changes ease smoothly; scene changes crossfade.
 */
export function SceneCanvas({ scene, phase = 0, motion = true, fragmentFound = true, showChar = true, onFragment, onChar, onPet, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef({
    scene, target: phase, cur: phase, staticKey: '', staticC: null as HTMLCanvasElement | null,
    prev: null as HTMLCanvasElement | null, fade0: 0, hop0: -10, bursts: [] as Burst[], start: performance.now(),
    motion, found: fragmentFound, showChar,
  });
  const cb = useRef({ onFragment, onChar, onPet });
  cb.current = { onFragment, onChar, onPet };

  // scene change → crossfade from the last frame
  useEffect(() => {
    const s = st.current; const c = ref.current;
    if (s.scene !== scene && c) {
      const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d')!.drawImage(c, 0, 0);
      s.prev = snap; s.fade0 = performance.now(); s.cur = phase; s.staticKey = '';
    }
    s.scene = scene; s.target = phase;
  }, [scene, phase]);
  useEffect(() => { st.current.motion = motion; st.current.found = fragmentFound; st.current.showChar = showChar; }, [motion, fragmentFound, showChar]);

  useEffect(() => {
    const c = ref.current!; const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    let raf = 0, last = 0, alive = true;
    const frame = (now: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const s = st.current;
      if (now - last < (s.motion ? 33 : 250)) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const def = SCENES[s.scene]; if (!def) return;
      // ease phase toward target
      if (Math.abs(s.cur - s.target) > 0.002) s.cur += (s.target - s.cur) * Math.min(1, dt * (s.motion ? 1.1 : 10)); else s.cur = s.target;
      const pq = Math.round(s.cur * 40) / 40;
      const key = s.scene + ':' + pq;
      if (key !== s.staticKey || !s.staticC) {
        const sc = s.staticC ?? document.createElement('canvas'); sc.width = W; sc.height = H;
        const sg = sc.getContext('2d')!; sg.clearRect(0, 0, W, H); def.bg(sg, pq); s.staticC = sc; s.staticKey = key;
      }
      const t = s.motion ? (now - s.start) / 1000 : 4;
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.drawImage(s.staticC, 0, 0);
      def.fx?.(g, t, pq, s.motion);
      if (s.showChar && def.char) {
        const k = (now - s.hop0) / 420; const hop = k >= 0 && k < 1 ? Math.round(Math.sin(k * Math.PI) * 6) : 0;
        character(g, def.char.x, def.char.y, def.char.pose, t, { hop, flip: def.char.flip, motion: s.motion });
      }
      def.fg?.(g, t, pq, s.motion);
      // hidden star fragment
      if (!s.found) {
        const f = def.frag; const cyc = (t % 4.2) / 4.2; const strong = cyc < 0.14;
        g.globalAlpha = strong ? 0.95 : 0.4;
        px(g, f.x, f.y, '#fffbe0');
        if (strong) { const r = cyc < 0.07 ? 2 : 1; for (let i = 1; i <= r; i++) { px(g, f.x - i, f.y, '#fff1a0'); px(g, f.x + i, f.y, '#fff1a0'); px(g, f.x, f.y - i, '#fff1a0'); px(g, f.x, f.y + i, '#fff1a0'); } glow(g, f.x, f.y, 5, '#fff1a0', 0.5); }
        g.globalAlpha = 1;
      }
      // bursts
      s.bursts = s.bursts.filter(b => now - b.t0 < 1200);
      for (const b of s.bursts) {
        const k = (now - b.t0) / 1200;
        g.globalAlpha = 1 - k;
        if (b.kind === 'heart') heart(g, b.x, b.y - k * 16, '#ff7d9c');
        else for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const r = 3 + k * 18; px(g, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, i % 2 ? '#fff1a0' : '#ffffff'); }
        g.globalAlpha = 1;
      }
      // crossfade from previous scene
      if (s.prev) {
        const k = (now - s.fade0) / 700;
        if (k >= 1) s.prev = null; else { g.globalAlpha = 1 - k; g.drawImage(s.prev, 0, 0); g.globalAlpha = 1; }
      }
      void rect;
    };
    raf = requestAnimationFrame(frame);
    const vis = () => { if (document.hidden) { cancelAnimationFrame(raf); } else { last = 0; raf = requestAnimationFrame(frame); } };
    document.addEventListener('visibilitychange', vis);
    return () => { alive = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const toScene = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const scale = Math.max(r.width / W, r.height / H);
    const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
    return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
  };
  const hit = (x: number, y: number) => {
    const def = SCENES[st.current.scene]; const s = st.current;
    if (!s.found && Math.hypot(x - def.frag.x, y - def.frag.y) < 8) return 'frag';
    if (s.showChar && def.char && x >= def.char.x - 2 && x <= def.char.x + CHAR_W + 2 && y >= def.char.y - 2 && y <= def.char.y + CHAR_H + 2) return 'char';
    if (def.pet && Math.hypot(x - def.pet.x, y - def.pet.y) < def.pet.r) return 'pet';
    return null;
  };
  const onClick = (e: React.MouseEvent) => {
    const { x, y } = toScene(e); const h = hit(x, y); const s = st.current; const def = SCENES[s.scene]; const now = performance.now();
    if (h === 'frag') { s.found = true; s.bursts.push({ x: def.frag.x, y: def.frag.y, t0: now, kind: 'spark' }); cb.current.onFragment?.(s.scene); }
    else if (h === 'char' && def.char) { s.hop0 = now; s.bursts.push({ x: def.char.x + 5, y: def.char.y - 4, t0: now, kind: 'heart' }); cb.current.onChar?.(); }
    else if (h === 'pet' && def.pet) { s.bursts.push({ x: def.pet.x, y: def.pet.y - 8, t0: now, kind: 'heart' }); cb.current.onPet?.(); }
  };
  const onMove = (e: React.MouseEvent) => { const { x, y } = toScene(e); ref.current!.style.cursor = hit(x, y) ? 'pointer' : 'default'; };

  return <canvas ref={ref} width={W} height={H} className={'scene-canvas ' + (className ?? '')} onClick={onClick} onMouseMove={onMove} aria-hidden="true" />;
}
