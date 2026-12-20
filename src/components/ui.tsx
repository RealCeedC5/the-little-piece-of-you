import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from '../i18n';
import { audio } from '../audio/AudioManager';
import { iconURL } from '../scenes/icons';

export const pixelIconURL = (name: string) => iconURL(name);

/** One of the game's own pixel-art icons, scaled by whole pixels so it stays crisp. */
export function PixelIcon({ icon, size = 32, className }: { icon?: string; size?: number; className?: string }) {
  const url = useMemo(() => (icon ? iconURL(icon) : null), [icon]);
  if (!icon || !url) return null;
  const px = Math.max(16, Math.round(size / 16) * 16);
  return <img src={url} width={px} height={px} className={'picon ' + (className ?? '')} alt="" aria-hidden="true" draggable={false} />;
}

/** Small pixel triangle used for arrows (no font glyphs). */
export const Tri = ({ d = 'right', hollow }: { d?: 'right' | 'left' | 'up' | 'down'; hollow?: boolean }) => <i className={`tri ${d} ${hollow ? 'hollow' : ''}`} aria-hidden="true" />;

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
          <PixelIcon icon={x.icon} size={32} />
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
