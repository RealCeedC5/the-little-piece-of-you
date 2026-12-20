import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { audio } from '../audio/AudioManager';

/**
 * Turns any glyph into a crisp pixel sprite: rendered small, alpha-thresholded,
 * color-quantized, then scaled up with nearest-neighbour.
 */
const iconCache = new Map<string, string | null>();
function pixelate(glyph: string, size = 16): string | null {
  if (iconCache.has(glyph)) return iconCache.get(glyph)!;
  try {
    const c = document.createElement('canvas'); c.width = size + 2; c.height = size + 2;
    const g = c.getContext('2d')!;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `${size - 2}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif`;
    g.fillText(glyph, (size + 2) / 2, (size + 2) / 2 + 1);
    const img = g.getImageData(0, 0, size + 2, size + 2); const d = img.data; let any = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
      any++; d[i + 3] = 255;
      for (let k = 0; k < 3; k++) d[i + k] = Math.min(255, Math.round(d[i + k] / 24) * 24 + 8);
    }
    // 1px outline for a sprite-like edge
    const out = new Uint8ClampedArray(d); const w = size + 2;
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (d[i + 3]) continue;
      const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const xx = x + dx, yy = y + dy; return xx >= 0 && yy >= 0 && xx < w && yy < w && d[(yy * w + xx) * 4 + 3]; });
      if (n) { out[i] = 43; out[i + 1] = 34; out[i + 2] = 56; out[i + 3] = 200; }
    }
    if (any < 6) { iconCache.set(glyph, null); return null; }
    g.putImageData(new ImageData(out, w, w), 0, 0);
    const url = c.toDataURL(); iconCache.set(glyph, url); return url;
  } catch { iconCache.set(glyph, null); return null; }
}

export const pixelIconURL = (glyph: string) => pixelate(glyph);

export function PixelIcon({ glyph, size = 32, className }: { glyph?: string; size?: number; className?: string }) {
  const url = useMemo(() => (glyph ? pixelate(glyph) : null), [glyph]);
  if (!glyph) return null;
  if (!url) return <span className={'picon-fallback ' + (className ?? '')} style={{ fontSize: size * 0.8 }} aria-hidden="true">{glyph}</span>;
  return <img src={url} width={size} height={size} className={'picon ' + (className ?? '')} alt="" aria-hidden="true" draggable={false} />;
}

export function Btn({ children, onClick, kind = 'plain', disabled, small, title, className, sound = 'click', type = 'button' }:
  { children: ReactNode; onClick?: () => void; kind?: 'plain' | 'primary' | 'ghost' | 'soft' | 'danger'; disabled?: boolean; small?: boolean; title?: string; className?: string; sound?: 'click' | 'select' | 'back' | 'page' | null; type?: 'button' | 'submit' }) {
  return (
    <button type={type} title={title} aria-label={title} disabled={disabled} className={`pbtn ${kind} ${small ? 'small' : ''} ${className ?? ''}`}
      onClick={() => { if (sound) audio.sfx(sound); onClick?.(); }}>
      {children}
    </button>
  );
}

export function Modal({ children, onClose, wide, label }: { children: ReactNode; onClose: () => void; wide?: boolean; label?: string }) {
  const { t } = useI18n();
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true);
  }, [onClose]);
  return (
    <div className="modal-back" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={'modal pxbox ' + (wide ? 'wide' : '')} role="dialog" aria-modal="true" aria-label={label}>
        <button className="modal-x" onClick={() => { audio.sfx('back'); onClose(); }} aria-label={t('close')}>✕</button>
        {children}
      </div>
    </div>
  );
}

export function Confirm({ text, onYes, onNo }: { text: string; onYes: () => void; onNo: () => void }) {
  const { t } = useI18n();
  return (
    <Modal onClose={onNo}>
      <p className="confirm-text">{text}</p>
      <div className="row end gap">
        <Btn kind="ghost" onClick={onNo} sound="back">{t('cancel')}</Btn>
        <Btn kind="danger" onClick={onYes}>{t('yes')}</Btn>
      </div>
    </Modal>
  );
}

export interface Toast { id: number; icon: string; title: string; text: string }
export function Toasts({ items }: { items: Toast[] }) {
  return (
    <div className="toasts" aria-live="polite">
      {items.map(x => (
        <div key={x.id} className="toast pxbox">
          <PixelIcon glyph={x.icon} size={32} />
          <div><b>{x.title}</b><span>{x.text}</span></div>
        </div>
      ))}
    </div>
  );
}

/** Typewriter text that respects the chosen text speed. Click to finish instantly. */
export function Typewriter({ text, speed, onDone, className }: { text: string; speed: 'slow' | 'normal' | 'fast' | 'instant'; onDone?: () => void; className?: string }) {
  const [n, setN] = useState(speed === 'instant' ? text.length : 0);
  useEffect(() => {
    if (speed === 'instant') { setN(text.length); onDone?.(); return; }
    setN(0);
    const ms = speed === 'slow' ? 55 : speed === 'fast' ? 14 : 30;
    const chars = [...text]; let i = 0;
    const id = window.setInterval(() => {
      i++; setN(i);
      if (i % 3 === 0) audio.sfx('type');
      if (i >= chars.length) { window.clearInterval(id); onDone?.(); }
    }, ms);
    return () => window.clearInterval(id);
  }, [text, speed]);
  const chars = [...text];
  return <span className={className} onClick={() => { if (n < chars.length) { setN(chars.length); onDone?.(); } }}>
    {chars.slice(0, n).join('')}<span className="tw-rest" aria-hidden="true">{chars.slice(n).join('')}</span>
  </span>;
}

export function copyText(s: string): Promise<boolean> {
  try {
    return navigator.clipboard.writeText(s).then(() => true, () => fallbackCopy(s));
  } catch { return Promise.resolve(fallbackCopy(s)); }
}
function fallbackCopy(s: string) {
  try {
    const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
  } catch { return false; }
}

/** Whether we run inside a sandboxed frame where downloads/share are refused. */
export const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();

/** Viewer-approved downloads: the artifact capability when present, a plain link outside a sandboxed frame. */
let dlNs: Promise<any> | null = null;
function downloadsNs(): Promise<any> {
  if (!dlNs) dlNs = (async () => { try { return (await (window as any).claude?.use?.('downloads')) ?? null; } catch { return null; } })();
  return dlNs;
}
function dataUrlBytes(u: string): Uint8Array {
  const bin = atob(u.slice(u.indexOf(',') + 1)); const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function useCanDownload() {
  const [ok, setOk] = useState(!inFrame);
  useEffect(() => { let alive = true; downloadsNs().then(ns => { if (alive && ns) setOk(true); }); return () => { alive = false; }; }, []);
  return ok;
}
export async function saveFile(name: string, data: string): Promise<boolean> {
  const ns = await downloadsNs();
  if (ns) {
    try {
      const payload = data.startsWith('data:') ? dataUrlBytes(data) : data;
      await ns.save({ filename: name, data: payload }); return true;
    } catch { return false; }
  }
  if (!inFrame) { download(name, data); return true; }
  return false;
}

export function download(name: string, data: string, mime = 'text/plain') {
  const a = document.createElement('a');
  a.href = data.startsWith('data:') ? data : URL.createObjectURL(new Blob([data], { type: mime }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
