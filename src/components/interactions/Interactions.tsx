import { useRef, useState } from 'react';
import type { Answer, Option, Question } from '../../types';
import { useI18n } from '../../i18n';
import { PixelIcon, Tri } from '../ui';
import { audio } from '../../audio/AudioManager';

export interface IProps { q: Question; value: Answer | undefined; onChange: (v: Answer) => void }

const sel = (v: Answer | undefined) => (typeof v === 'string' ? v : undefined);
const arr = (v: Answer | undefined) => (Array.isArray(v) ? v : []);

function useToggle(q: Question, value: Answer | undefined, onChange: (v: Answer) => void) {
  return (id: string) => {
    const cur = arr(value); const max = q.max ?? 99;
    if (cur.includes(id)) { audio.sfx('back'); onChange(cur.filter(x => x !== id)); }
    else if (cur.length < max) { audio.sfx('select'); onChange([...cur, id]); }
    else { audio.sfx('back'); onChange([...cur.slice(1), id]); }
  };
}

export function Choice({ q, value, onChange }: IProps) {
  const { l } = useI18n(); const v = sel(value);
  return <div className="opts" role="radiogroup">
    {q.options!.map((o, i) => (
      <button key={o.id} role="radio" aria-checked={v === o.id} className={'opt ' + (v === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); onChange(o.id); }}>
        <span className="key">{i + 1}</span>{o.icon && <PixelIcon icon={o.icon} size={28} />}<span>{l(o.label)}</span>
      </button>))}
  </div>;
}

export function Dilemma({ q, value, onChange }: IProps) {
  const { l, lang } = useI18n(); const v = sel(value); const [a, b] = q.options!;
  const card = (o: Option, i: number) => (
    <button role="radio" aria-checked={v === o.id} className={'dcard ' + (v === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); onChange(o.id); }}>
      <span className="key">{i + 1}</span><PixelIcon icon={o.icon} size={56} /><span>{l(o.label)}</span>
    </button>);
  return <div className="dilemma" role="radiogroup">{card(a, 0)}<span className="or">{lang === 'th' ? 'หรือ' : 'or'}</span>{card(b, 1)}</div>;
}

export function Multi({ q, value, onChange }: IProps) {
  const { l, t } = useI18n(); const cur = arr(value); const toggle = useToggle(q, value, onChange);
  return <>
    <p className="counter">{t('chooseUpTo', { n: q.max ?? q.options!.length })} · {t('selectedOf', { a: cur.length, b: q.max ?? q.options!.length })}</p>
    <div className="chips">
      {q.options!.map((o, i) => (
        <button key={o.id} aria-pressed={cur.includes(o.id)} className={'chip ' + (cur.includes(o.id) ? 'on' : '')} onClick={() => toggle(o.id)}>
          {o.icon && <PixelIcon icon={o.icon} size={24} />}<span>{l(o.label)}</span>{i < 9 && <span className="key sm">{i + 1}</span>}
        </button>))}
    </div>
  </>;
}

export function ImageGrid({ q, value, onChange }: IProps) {
  const { l } = useI18n(); const v = sel(value);
  return <div className={'tiles ' + (q.options!.length > 8 ? 'many' : '')} role="radiogroup">
    {q.options!.map((o, i) => (
      <button key={o.id} role="radio" aria-checked={v === o.id} className={'tile ' + (v === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); onChange(o.id); }}>
        {o.icon ? <PixelIcon icon={o.icon} size={44} /> : <span className="sw" style={{ background: o.color }} />}
        <span>{l(o.label)}</span>{i < 9 && <span className="key sm">{i + 1}</span>}
      </button>))}
  </div>;
}

export function ColorGrid({ q, value, onChange }: IProps) {
  const { l } = useI18n(); const v = sel(value);
  return <div className="swatches" role="radiogroup">
    {q.options!.map((o, i) => (
      <button key={o.id} role="radio" aria-checked={v === o.id} className={'swatch ' + (v === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); onChange(o.id); }}>
        <span className="sw" style={{ background: o.color }} /><span>{l(o.label)}</span>{i < 9 && <span className="key sm">{i + 1}</span>}
      </button>))}
  </div>;
}

export function TextAnswer({ q, value, onChange }: IProps) {
  const { l, t } = useI18n();
  return <textarea className="field" rows={3} maxLength={500} value={typeof value === 'string' ? value : ''}
    placeholder={l(q.placeholder) || t('typeHere')} onChange={e => onChange(e.target.value)} aria-label={l(q.prompt)} />;
}

export function Sentence({ q, value, onChange }: IProps) {
  const { l, t } = useI18n();
  return <div className="sentence">
    <span>{l(q.prefix)}</span>
    <input className="field inline" maxLength={160} value={typeof value === 'string' ? value : ''} placeholder={l(q.placeholder) || t('typeHere')}
      onChange={e => onChange(e.target.value)} aria-label={l(q.prefix)} />
    {q.suffix && <span>{l(q.suffix)}</span>}
  </div>;
}

export function Slider({ q, value, onChange }: IProps) {
  const { l, t } = useI18n(); const v = typeof value === 'number' ? value : 50; const s = q.slider!;
  return <div className="slider">
    <input type="range" min={0} max={100} value={v} onChange={e => onChange(Number(e.target.value))} aria-label={l(q.prompt)}
      style={{ ['--v' as any]: v + '%' }} onPointerUp={() => audio.sfx('click')} />
    <div className="ends"><span>{l(s.min)}</span><span>{l(s.max)}</span></div>
    {typeof value !== 'number' && <p className="hint">{t('sliderHint')}</p>}
  </div>;
}

export function Rank({ q, value, onChange }: IProps) {
  const { l, t } = useI18n();
  const order = Array.isArray(value) && value.length === q.options!.length ? value : q.options!.map(o => o.id);
  const drag = useRef<number | null>(null); const [over, setOver] = useState<number | null>(null);
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= order.length) return; const n = [...order]; [n[i], n[j]] = [n[j], n[i]]; audio.sfx('place'); onChange(n); };
  return <ol className="rank">
    {order.map((id, i) => { const o = q.options!.find(x => x.id === id)!; return (
      <li key={id} draggable className={over === i ? 'over' : ''}
        onDragStart={() => (drag.current = i)} onDragOver={e => { e.preventDefault(); setOver(i); }} onDragLeave={() => setOver(null)}
        onDrop={() => { const from = drag.current; setOver(null); if (from === null || from === i) return; const n = [...order]; const [m] = n.splice(from, 1); n.splice(i, 0, m); audio.sfx('place'); onChange(n); }}>
        <span className="num">{i + 1}</span>{o.icon && <PixelIcon icon={o.icon} size={24} />}<span className="lbl">{l(o.label)}</span>
        <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={t('rankUp')}><Tri d="up" /></button>
        <button onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={t('rankDown')}><Tri d="down" /></button>
      </li>); })}
  </ol>;
}

export function Memory({ q, value, onChange }: IProps) {
  const { l, t } = useI18n(); const cur = arr(value); const toggle = useToggle(q, value, onChange);
  return <>
    <p className="counter">{t('chooseUpTo', { n: q.max ?? 3 })} · {t('selectedOf', { a: cur.length, b: q.max ?? 3 })}</p>
    <div className="polaroids">
      {q.options!.map((o, i) => (
        <button key={o.id} aria-pressed={cur.includes(o.id)} className={'polaroid ' + (cur.includes(o.id) ? 'on' : '')} style={{ ['--r' as any]: ((i * 37) % 7 - 3) + 'deg' }} onClick={() => toggle(o.id)}>
          <span className="pic"><PixelIcon icon={o.icon} size={40} /></span><span className="cap">{l(o.label)}</span>
        </button>))}
    </div>
  </>;
}

export function Scenario({ q, value, onChange }: IProps) {
  const { l } = useI18n(); const v = sel(value);
  return <>
    <div className="scenario-box">{l(q.scenario)}</div>
    <div className="dialog-opts" role="radiogroup">
      {q.options!.map((o, i) => (
        <button key={o.id} role="radio" aria-checked={v === o.id} className={'dopt ' + (v === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); onChange(o.id); }}>
          <span className="arrow"><Tri hollow={v !== o.id} /></span><span className="key sm">{i + 1}</span><span>{l(o.label)}</span>
        </button>))}
    </div>
  </>;
}

export function ObjectShelf({ q, value, onChange }: IProps) {
  const { l } = useI18n(); const v = sel(value); const chosen = q.options!.find(o => o.id === v);
  const rows = [q.options!.slice(0, 4), q.options!.slice(4, 8)];
  return <div className="shelf-wrap">
    {rows.map((row, r) => (
      <div className="shelf" key={r}>
        {row.map((o, i) => (
          <button key={o.id} className={'obj ' + (v === o.id ? 'on' : '')} onClick={() => { audio.sfx('select'); onChange(o.id); }} aria-pressed={v === o.id} title={l(o.label)}>
            <PixelIcon icon={o.icon} size={44} /><span className="key sm">{r * 4 + i + 1}</span>
          </button>))}
      </div>))}
    <p className="obj-label">{chosen ? l(chosen.label) : '…'}</p>
  </div>;
}

export function Letter({ q, value, onChange }: IProps) {
  const { l, t } = useI18n();
  return <div className="letter-paper">
    <p className="salute">{l(q.letterTo)}</p>
    <textarea className="letter-body" rows={7} maxLength={3000} value={typeof value === 'string' ? value : ''} placeholder={t('writeHere')} onChange={e => onChange(e.target.value)} aria-label={l(q.prompt)} />
    <p className="signoff">{t('signOff')}</p>
  </div>;
}

export const INTERACTIONS: Record<Question['kind'], (p: IProps) => JSX.Element> = {
  choice: Choice, dilemma: Dilemma, multi: Multi, image: ImageGrid, color: ColorGrid, text: TextAnswer, sentence: Sentence,
  slider: Slider, rank: Rank, memory: Memory, scenario: Scenario, object: ObjectShelf, letter: Letter,
};
