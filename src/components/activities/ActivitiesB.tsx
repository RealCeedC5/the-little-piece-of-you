import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n';
import { Btn, PixelIcon } from '../ui';
import { audio } from '../../audio/AudioManager';
import { useStore } from '../../engine/store';
import { DAY_PARTS, FICTIONAL_WEATHERS, PEACEFUL_PLACES, PIXEL_PALETTE, ROOM_FLOORS, ROOM_ITEMS, ROOM_WALLS, SEEDS, WORLD_BEINGS, WORLD_RULES, WORLD_SKIES, WORLD_TERRAINS, WRAP_COLORS } from '../../content/activities';
import { COLLECT_FLOWERS } from '../../content/collectibles';
import { sceneThumb } from '../../scenes';
import { flower } from '../../scenes/sprites';
import { disc, ellipse, glow, grad, hills, mix, mountain, px, rect, rng, stars, W, H } from '../../scenes/pixel';
import type { ActProps } from './ActivitiesA';
import type { SceneId } from '../../types';

function useAutosave<T>(data: any, init: T, save: (d: any) => void, done: (d: T) => boolean) {
  const [d, setD] = useState<T>(() => ({ ...init, ...(data ?? {}) }));
  useEffect(() => { save({ ...d, done: done(d) } as T); }, [d]);
  return [d, setD] as const;
}

// ───────── Dream bedroom ─────────
const RC = 8, RR = 5;
export function DreamRoom({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { wall: ROOM_WALLS[0], floor: ROOM_FLOORS[0], cells: {} as Record<number, string> }, save, x => Object.keys(x.cells).length > 0);
  const [tool, setTool] = useState(ROOM_ITEMS[0].id);
  const tap = (i: number) => {
    const cells = { ...d.cells };
    if (cells[i]) { delete cells[i]; audio.sfx('back'); } else { cells[i] = tool; audio.sfx('place'); }
    setD({ ...d, cells });
  };
  return (
    <div>
      <div className="room" style={{ ['--wall' as any]: d.wall, ['--floor' as any]: d.floor }}>
        {Array.from({ length: RC * RR }).map((_, i) => { const it = ROOM_ITEMS.find(x => x.id === d.cells[i]); return (
          <button key={i} className={'cell ' + (Math.floor(i / RC) >= 3 ? 'fl' : 'wl')} onClick={() => tap(i)} aria-label={it ? l(it.label) : `${i}`}>{it && <PixelIcon icon={it.icon} size={36} />}</button>); })}
      </div>
      <p className="hint">{t('tapToPlace')}</p>
      <h4>{t('furniture')}</h4>
      <div className="sticker-row">{ROOM_ITEMS.map(it => <button key={it.id} className={'stk ' + (tool === it.id ? 'on' : '')} onClick={() => setTool(it.id)} title={l(it.label)}><PixelIcon icon={it.icon} size={28} /></button>)}</div>
      <div className="row gap wrap mt">
        <span className="lbl">{t('walls')}</span>{ROOM_WALLS.map(c => <button key={c} className={'dot ' + (d.wall === c ? 'on' : '')} style={{ background: c }} onClick={() => setD({ ...d, wall: c })} aria-label={c} />)}
      </div>
      <div className="row gap wrap mt">
        <span className="lbl">{t('floor')}</span>{ROOM_FLOORS.map(c => <button key={c} className={'dot ' + (d.floor === c ? 'on' : '')} style={{ background: c }} onClick={() => setD({ ...d, floor: c })} aria-label={c} />)}
        <span className="grow" /><Btn small kind="ghost" onClick={() => setD({ ...d, cells: {} })}>{t('clearRoom')}</Btn>
      </div>
    </div>
  );
}

// ───────── Little garden ─────────
type Plot = { seed?: string; stage: number };
export function Garden({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { plots: Array.from({ length: 12 }, () => ({ stage: 0 })) as Plot[] }, save, x => x.plots.some(p => p.stage >= 3));
  const [tool, setTool] = useState<string>('water');
  const tap = (i: number) => {
    const plots = d.plots.map(p => ({ ...p })); const p = plots[i];
    if (tool === 'water') { if (p.seed && p.stage < 3) { p.stage++; audio.sfx(p.stage === 3 ? 'flower' : 'water'); } }
    else if (tool === 'shovel') { plots[i] = { stage: 0 }; audio.sfx('back'); }
    else if (!p.seed) { plots[i] = { seed: tool, stage: 0 }; audio.sfx('place'); }
    setD({ ...d, plots });
  };
  const stageIcon = (p: Plot) => !p.seed ? '' : p.stage === 0 ? 'seed' : p.stage === 1 ? 'sprout' : p.stage === 2 ? 'herb' : SEEDS.find(s => s.id === p.seed)!.icon;
  return (
    <div>
      <div className="plots">{d.plots.map((p, i) => <button key={i} className={'plot ' + (p.stage >= 3 ? 'bloom' : '')} onClick={() => tap(i)} aria-label={p.seed ? l(SEEDS.find(s => s.id === p.seed)!.label) : t('plots')}>{p.seed && <PixelIcon icon={stageIcon(p)} size={p.stage >= 3 ? 44 : 32} />}{p.seed && p.stage < 3 && <span className="drops">{Array.from({ length: p.stage }, (_, k) => <PixelIcon key={k} icon="drop" size={16} />)}</span>}</button>)}</div>
      <p className="hint">{tool === 'water' ? t('waterHint') : t('pickSeed')}</p>
      <div className="sticker-row">
        <button className={'stk ' + (tool === 'water' ? 'on' : '')} onClick={() => setTool('water')} title={t('wateringCan')}><PixelIcon icon="wateringcan" size={28} /></button>
        <button className={'stk ' + (tool === 'shovel' ? 'on' : '')} onClick={() => setTool('shovel')} title={t('clear')}><PixelIcon icon="broom" size={28} /></button>
        {SEEDS.map(s => <button key={s.id} className={'stk ' + (tool === s.id ? 'on' : '')} onClick={() => setTool(s.id)} title={l(s.label)}><PixelIcon icon={s.icon} size={28} /></button>)}
      </div>
    </div>
  );
}

// ───────── Pixel home painter ─────────
const N = 16;
const TEMPLATE = (() => {
  const g: string[] = Array(N * N).fill(''); const o = '#2b2238';
  const set = (x: number, y: number, c = o) => { g[y * N + x] = c; };
  for (let i = 0; i < 7; i++) { set(7 - i, 2 + i); set(8 + i, 2 + i); }
  for (let y = 8; y < 15; y++) { set(2, y); set(13, y); } for (let x = 2; x < 14; x++) set(x, 15);
  for (let y = 11; y < 15; y++) { set(6, y); set(9, y); } set(7, 11); set(8, 11);
  for (let x = 10; x < 13; x++) { set(x, 9); set(x, 11); } set(10, 10); set(12, 10);
  return g;
})();
export function PixelHome({ data, save }: ActProps) {
  const { t } = useI18n();
  const [d, setD] = useAutosave(data, { pixels: Array(N * N).fill('') as string[] }, save, x => x.pixels.filter(Boolean).length > 10);
  const [color, setColor] = useState(PIXEL_PALETTE[6]); const [tool, setTool] = useState<'pencil' | 'eraser' | 'fill'>('pencil');
  const down = useRef(false);
  const paint = (i: number) => {
    const px = [...d.pixels];
    if (tool === 'fill') {
      const target = px[i], rep = color; if (target === rep) return;
      const st = [i]; while (st.length) { const k = st.pop()!; if (px[k] !== target) continue; px[k] = rep; const x = k % N, y = Math.floor(k / N); if (x > 0) st.push(k - 1); if (x < N - 1) st.push(k + 1); if (y > 0) st.push(k - N); if (y < N - 1) st.push(k + N); }
      audio.sfx('place');
    } else { const c = tool === 'eraser' ? '' : color; if (px[i] === c) return; px[i] = c; }
    setD({ ...d, pixels: px });
  };
  useEffect(() => { const up = () => (down.current = false); window.addEventListener('pointerup', up); return () => window.removeEventListener('pointerup', up); }, []);
  return (
    <div className="painter">
      <div className="canvas16" onPointerLeave={() => (down.current = false)}>
        {d.pixels.map((c, i) => <div key={i} className="px16" style={{ background: c || undefined }}
          onPointerDown={e => { e.preventDefault(); down.current = true; paint(i); if (tool !== 'fill') audio.sfx('click'); }}
          onPointerEnter={() => { if (down.current && tool !== 'fill') paint(i); }} />)}
      </div>
      <div className="paint-tools">
        <div className="palette">{PIXEL_PALETTE.map(c => <button key={c} className={'dot sq ' + (c === color ? 'on' : '')} style={{ background: c }} onClick={() => { setColor(c); if (tool === 'eraser') setTool('pencil'); }} aria-label={c} />)}</div>
        <div className="row gap wrap">
          {(['pencil', 'eraser', 'fill'] as const).map(k => <Btn key={k} small kind={tool === k ? 'primary' : 'plain'} onClick={() => setTool(k)}><PixelIcon icon={k === 'pencil' ? 'pencil' : k === 'eraser' ? 'eraser' : 'bucket'} size={16} />{t(k)}</Btn>)}
        </div>
        <div className="row gap wrap">
          <Btn small kind="soft" onClick={() => setD({ ...d, pixels: TEMPLATE.map((c, i) => c || d.pixels[i]) })}><PixelIcon icon="house" size={16} /> {t('template')}</Btn>
          <Btn small kind="ghost" onClick={() => setD({ ...d, pixels: Array(N * N).fill('') })}>{t('clear')}</Btn>
        </div>
      </div>
    </div>
  );
}

// ───────── Imaginary world ─────────
function drawWorld(g: CanvasRenderingContext2D, d: any) {
  const sky = WORLD_SKIES.find(s => s.id === d.sky)!, ter = WORLD_TERRAINS.find(s => s.id === d.terrain)!;
  const top = sky.color!, bot = mix(sky.color!, '#ffffff', d.sky === 'stars' || d.sky === 'aurora' || d.sky === 'twomoons' ? 0.25 : 0.55);
  grad(g, 0, 0, W, H, [[0, top], [1, bot]]);
  if (['stars', 'aurora', 'twomoons'].includes(d.sky)) stars(g, 5, 90, 2, 0, 0, W, 110, '#fff6e0', false);
  if (d.sky === 'day') { glow(g, 260, 34, 22, '#fff2c0', 0.5); disc(g, 260, 34, 9, '#fff6d6'); }
  if (d.sky === 'sunset') { glow(g, 160, 110, 40, '#ffcf8a', 0.6); disc(g, 160, 110, 16, '#fff0b8'); }
  if (d.sky === 'aurora') for (let x = 0; x < W; x += 2) { const y = 30 + Math.sin(x * 0.04) * 12; g.globalAlpha = 0.25; rect(g, x, y, 2, 20, '#7cf0c0'); rect(g, x, y + 14, 2, 10, '#ff9fd8'); g.globalAlpha = 1; }
  if (d.sky === 'twomoons') { disc(g, 230, 36, 12, '#fff4d6'); disc(g, 268, 60, 6, '#ffd0e8'); }
  if (d.sky === 'pink') for (const [x, y] of [[40, 30], [150, 50], [240, 24]]) { disc(g, x, y, 8, '#fff0f6'); disc(g, x + 10, y - 3, 10, '#fff0f6'); disc(g, x + 22, y, 8, '#fff0f6'); }
  const c = ter.color!;
  switch (d.terrain) {
    case 'meadow': hills(g, 130, 8, 0.03, 1, mix(c, '#ffffff', 0.2)); hills(g, 146, 6, 0.05, 3, c); break;
    case 'islands': rect(g, 0, 128, W, 52, c); for (const [x, r] of [[70, 22], [190, 30], [270, 14]]) { ellipse(g, x, 130, r, 6, '#e8d8a0'); ellipse(g, x, 126, r - 4, 6, '#7fc77a'); } break;
    case 'snow': mountain(g, 90, 150, 140, 70, '#c8d4ec', '#ffffff', '#b0bedc'); mountain(g, 230, 150, 160, 90, '#d4def2', '#ffffff', '#bcc8e4'); rect(g, 0, 148, W, 32, c); break;
    case 'dunes': hills(g, 128, 10, 0.025, 1, mix(c, '#ffffff', 0.25)); hills(g, 146, 8, 0.04, 2, c); break;
    case 'candy': hills(g, 130, 12, 0.04, 1, '#ffd0e6'); hills(g, 148, 8, 0.06, 2, c); for (let x = 20; x < W; x += 40) { rect(g, x, 120, 2, 20, '#ffffff'); disc(g, x, 116, 6, ['#ff8fa3', '#9fe3ff', '#ffe27a'][(x / 40) % 3 | 0]); } break;
    case 'crystal': rect(g, 0, 140, W, 40, '#4a3f8a'); const r = rng(3); for (let i = 0; i < 12; i++) { const x = r() * W, h = 16 + r() * 30; g.fillStyle = i % 2 ? c : '#c9b8ff'; g.beginPath(); g.moveTo(x - 6, 148); g.lineTo(x, 148 - h); g.lineTo(x + 6, 148); g.fill(); glow(g, x, 148 - h / 2, 8, '#c9b8ff', 0.25); } break;
  }
}
export function ImaginaryWorld({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { name: '', terrain: 'meadow', sky: 'sunset', beings: ['cats'] as string[], rule: 0, custom: '' }, save, x => !!(x.name.trim() || x.beings.length));
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current?.getContext('2d'); if (g) drawWorld(g, d); }, [d.terrain, d.sky]);
  const toggleBeing = (id: string) => setD({ ...d, beings: d.beings.includes(id) ? d.beings.filter(x => x !== id) : d.beings.length < 3 ? [...d.beings, id] : [...d.beings.slice(1), id] });
  return (
    <div className="world">
      <div className="world-preview">
        <canvas ref={ref} width={W} height={H} />
        <div className="beings">{d.beings.map((b, i) => <span key={b} style={{ left: `${22 + i * 26}%`, ['--d' as any]: i * 0.5 + 's' }}><PixelIcon icon={WORLD_BEINGS.find(x => x.id === b)!.icon} size={40} /></span>)}</div>
        <div className="world-title">{d.name || t('worldNamePlaceholder')}</div>
        <div className="world-rule">“{d.custom.trim() || l(WORLD_RULES[d.rule])}”</div>
      </div>
      <h4>{t('worldName')}</h4>
      <input className="field" maxLength={40} value={d.name} placeholder={t('worldNamePlaceholder')} onChange={e => setD({ ...d, name: e.target.value })} />
      <h4>{t('terrain')}</h4>
      <div className="chips">{WORLD_TERRAINS.map(x => <button key={x.id} className={'chip ' + (d.terrain === x.id ? 'on' : '')} onClick={() => { audio.sfx('select'); setD({ ...d, terrain: x.id }); }}><PixelIcon icon={x.icon} size={22} />{l(x.label)}</button>)}</div>
      <h4>{t('sky')}</h4>
      <div className="chips">{WORLD_SKIES.map(x => <button key={x.id} className={'chip ' + (d.sky === x.id ? 'on' : '')} onClick={() => { audio.sfx('select'); setD({ ...d, sky: x.id }); }}><PixelIcon icon={x.icon} size={22} />{l(x.label)}</button>)}</div>
      <h4>{t('beings')}</h4>
      <div className="chips">{WORLD_BEINGS.map(x => <button key={x.id} className={'chip ' + (d.beings.includes(x.id) ? 'on' : '')} onClick={() => { audio.sfx('select'); toggleBeing(x.id); }}><PixelIcon icon={x.icon} size={22} />{l(x.label)}</button>)}</div>
      <h4>{t('rule')}</h4>
      <div className="chips">{WORLD_RULES.map((r, i) => <button key={i} className={'chip ' + (d.rule === i && !d.custom.trim() ? 'on' : '')} onClick={() => setD({ ...d, rule: i, custom: '' })}>{l(r)}</button>)}</div>
      <input className="field mt" maxLength={100} value={d.custom} placeholder={t('customRule')} onChange={e => setD({ ...d, custom: e.target.value })} />
    </div>
  );
}

// ───────── Fictional weather ─────────
function weatherFx(g: CanvasRenderingContext2D, fx: string, t: number) {
  grad(g, 0, 0, W, H, fx === 'stars' || fx === 'aurora' || fx === 'lanterns' || fx === 'fireflies' ? [[0, '#141a40'], [1, '#3a2f6a']] : fx === 'snow' ? [[0, '#c8d4f0'], [1, '#fff4e8']] : [[0, '#ffd6e6'], [1, '#fff4e0']]);
  hills(g, 150, 6, 0.03, 1, fx === 'snow' ? '#ffffff' : fx === 'stars' || fx === 'aurora' || fx === 'lanterns' || fx === 'fireflies' ? '#1e2244' : '#a6d49a');
  const r = rng(7);
  for (let i = 0; i < 60; i++) {
    const x0 = r() * W, y0 = r() * H, sp = 0.5 + r();
    switch (fx) {
      case 'petals': { const y = (y0 + t * 18 * sp) % H, x = (x0 + t * 10 * sp + Math.sin(t + i) * 6) % W; rect(g, x, y, 2, 1, i % 2 ? '#ff9fc0' : '#ffd0e0'); break; }
      case 'snow': { const y = (y0 + t * 10 * sp) % H, x = x0 + Math.sin(t + i) * 4; rect(g, x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#ffffff'); glow(g, x, y, 2, '#ffd8a0', 0.08); break; }
      case 'stars': { const y = (y0 + t * 8 * sp) % H; px(g, x0, y, '#fff6c0'); if (i % 5 === 0) { px(g, x0 - 1, y, '#fff1a0'); px(g, x0 + 1, y, '#fff1a0'); } break; }
      case 'bubbles': { const y = H - ((y0 + t * 14 * sp) % H), x = x0 + Math.sin(t * 2 + i) * 5; g.strokeStyle = ['#9fe3ff', '#ffb3e0', '#fff1a0', '#b6ecd4'][i % 4]; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, Math.PI * 2); g.stroke(); break; }
      case 'lanterns': if (i < 18) { const y = H - ((y0 + t * 6 * sp) % (H + 20)), x = (x0 + t * 8) % W; glow(g, x, y, 7, '#ff9a4a', 0.35); rect(g, x - 2, y - 3, 5, 6, '#ffb35a'); } break;
      case 'aurora': if (i < 1) for (let x = 0; x < W; x += 2) { const y = 100 + Math.sin(x * 0.04 + t) * 10; g.globalAlpha = 0.25; rect(g, x, y, 2, 30, ['#7cf0c0', '#ff9fd8', '#9fb8ff'][Math.floor((x + t * 20) / 60) % 3]); g.globalAlpha = 1; } break;
      case 'rainbow': { const y = (y0 + t * 60 * sp) % H; rect(g, x0, y, 1, 3, ['#ff7d7d', '#ffb35a', '#ffe27a', '#7fd17a', '#7fb7e8', '#b58cf0'][i % 6]); break; }
      case 'fireflies': if (i < 30) { const x = x0 + Math.sin(t * sp + i) * 10, y = y0 * 0.8 + Math.cos(t * sp + i) * 6; const a = (Math.sin(t * 2 + i) + 1) / 2; glow(g, x, y, 4, '#f6ff9a', a * 0.5); px(g, x, y, '#f6ff9a'); } break;
    }
  }
}
export function FictionalWeather({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { pick: '' }, save, x => !!x.pick);
  const [hover, setHover] = useState(d.pick || FICTIONAL_WEATHERS[0].id);
  const ref = useRef<HTMLCanvasElement>(null);
  const w = FICTIONAL_WEATHERS.find(x => x.id === hover)!;
  useEffect(() => { let raf = 0; const t0 = performance.now(); const loop = () => { const g = ref.current?.getContext('2d'); if (g) weatherFx(g, w.fx, (performance.now() - t0) / 1000); raf = requestAnimationFrame(loop); }; loop(); return () => cancelAnimationFrame(raf); }, [w.fx]);
  return (
    <div>
      <div className="weather-preview"><canvas ref={ref} width={W} height={H} /><div className="wp-label"><b>{l(w.label)}</b><span>{l(w.desc)}</span></div></div>
      <p className="hint">{t('pickWeather')}</p>
      <div className="tiles small">{FICTIONAL_WEATHERS.map(x => <button key={x.id} className={'tile ' + (d.pick === x.id ? 'on' : '') + (hover === x.id ? ' hover' : '')} onMouseEnter={() => setHover(x.id)} onFocus={() => setHover(x.id)} onClick={() => { audio.sfx('sparkle'); setHover(x.id); setD({ ...d, pick: x.id }); }}><PixelIcon icon={x.icon} size={32} /><span>{l(x.label)}</span></button>)}</div>
    </div>
  );
}

// ───────── One peaceful day ─────────
export function PeacefulDay({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { place: '', morning: '', afternoon: '', evening: '' }, save, x => !!x.place);
  const place = PEACEFUL_PLACES.find(p => p.id === d.place);
  return (
    <div>
      <h4>{t('place')}</h4>
      <div className="places">{PEACEFUL_PLACES.map(p => <button key={p.id} className={'place ' + (d.place === p.id ? 'on' : '')} onClick={() => { audio.sfx('select'); setD({ ...d, place: p.id }); }}><img src={sceneThumb(p.scene as SceneId, 0, false)} alt="" /><span>{l(p.label)}</span></button>)}</div>
      <h4>{t('plan')}</h4>
      {DAY_PARTS.map(part => (
        <div key={part.id} className="daypart"><span className="lbl">{l(part.label)}</span>
          <div className="chips">{part.options.map(o => <button key={o.id} className={'chip ' + ((d as any)[part.id] === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); setD({ ...d, [part.id]: o.id }); }}><PixelIcon icon={o.icon} size={22} />{l(o.label)}</button>)}</div>
        </div>))}
      {place && <div className="day-summary pxbox">
        <img src={sceneThumb(place.scene as SceneId, 0, true)} alt="" />
        <p><b>{l(place.label)}</b><br />{DAY_PARTS.map(part => { const o = part.options.find(x => x.id === (d as any)[part.id]); return o ? `${l(part.label)}: ${l(o.label)}` : null; }).filter(Boolean).join(' · ')}</p>
      </div>}
    </div>
  );
}

// ───────── Bouquet ─────────
export function drawBouquet(g: CanvasRenderingContext2D, picks: string[], wrap: string) {
  g.clearRect(0, 0, 160, 180);
  const fl = picks.map(id => COLLECT_FLOWERS.find(f => f.id === id)).filter(Boolean) as typeof COLLECT_FLOWERS;
  fl.forEach((f, i) => { const n = fl.length; const a = n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.3; const x = 80 + Math.sin(a) * 38, y = 70 - Math.cos(a) * 30 + (i % 2) * 8; g.strokeStyle = '#4e9a5e'; g.beginPath(); g.moveTo(80, 130); g.lineTo(x, y); g.stroke(); flower(g, x, y, f.shape, f.petal, f.center, 7, ''); });
  g.fillStyle = '#2b2238'; g.beginPath(); g.moveTo(42, 96); g.lineTo(118, 96); g.lineTo(88, 168); g.lineTo(72, 168); g.closePath(); g.fill();
  g.fillStyle = wrap; g.beginPath(); g.moveTo(45, 98); g.lineTo(115, 98); g.lineTo(86, 165); g.lineTo(74, 165); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(52, 98); g.lineTo(70, 98); g.lineTo(78, 160); g.closePath(); g.fill();
  rect(g, 66, 128, 28, 5, '#e85d75'); disc(g, 70, 136, 3, '#e85d75'); disc(g, 90, 136, 3, '#e85d75');
}
export function Bouquet({ data, save }: ActProps) {
  const { t, l } = useI18n(); const { s } = useStore();
  const [d, setD] = useAutosave(data, { picks: [] as string[], wrap: WRAP_COLORS[0] }, save, x => x.picks.length > 0);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current?.getContext('2d'); if (g) drawBouquet(g, d.picks, d.wrap); }, [d.picks, d.wrap]);
  const owned = COLLECT_FLOWERS.filter(f => s.flowers.includes(f.id));
  const toggle = (id: string) => { audio.sfx('pop'); setD({ ...d, picks: d.picks.includes(id) ? d.picks.filter(x => x !== id) : d.picks.length < 7 ? [...d.picks, id] : d.picks }); };
  return (
    <div className="bouquet">
      <canvas ref={ref} width={160} height={180} className="bq-canvas" />
      <div>
        {owned.length === 0 ? <p className="muted">{t('noFlowersYet')}</p> : <>
          <p className="hint">{t('chooseFlowers')}</p>
          <div className="chips">{owned.map(f => <button key={f.id} className={'chip ' + (d.picks.includes(f.id) ? 'on' : '')} onClick={() => toggle(f.id)}><FlowerImg f={f} />{l(f.name)}</button>)}</div>
          <h4>{t('wrap')}</h4>
          <div className="row gap">{WRAP_COLORS.map(c => <button key={c} className={'dot ' + (d.wrap === c ? 'on' : '')} style={{ background: c }} onClick={() => setD({ ...d, wrap: c })} aria-label={c} />)}</div>
        </>}
      </div>
    </div>
  );
}
import { flowerIcon } from '../../scenes/sprites';
export const FlowerImg = ({ f, size = 20 }: { f: typeof COLLECT_FLOWERS[number]; size?: number }) => <img className="flower-img" src={flowerIcon(f.shape, f.petal, f.center)} width={size} height={size * 1.2} alt="" />;
