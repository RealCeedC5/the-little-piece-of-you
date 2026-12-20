import { useEffect, useState } from 'react';
import type { L, MoodId } from '../../types';
import { useI18n } from '../../i18n';
import { Btn, PixelIcon, Tri } from '../ui';
import { audio, type Layers } from '../../audio/AudioManager';
import { BUCKET_SUGGESTIONS, LOVE_SUGGESTIONS, PERSONAL_OBJECTS, SCRAP_FRAMES, SCRAP_STICKERS, SMILE_SUGGESTIONS } from '../../content/activities';

export interface ActProps<T = any> { data: T | undefined; save: (d: T) => void; close: () => void }

/** Local state that autosaves into the store. */
function useAutosave<T>(data: any, init: T, save: (d: any) => void, done: (d: T) => boolean) {
  const [d, setD] = useState<T>(() => ({ ...init, ...(data ?? {}) }));
  useEffect(() => { save({ ...d, done: done(d) } as T); }, [d]);
  return [d, setD] as const;
}

// ───────── Letters to younger / future self ─────────
export function LetterActivity({ data, save, kind }: ActProps & { kind: 'younger' | 'future' }) {
  const { t } = useI18n();
  const [d, setD] = useAutosave(data, { body: '', openOn: 'oneYear', sealed: false, savedAt: 0 }, save, x => !!x.body.trim());
  const opts = [['oneYear', t('inOneYear')], ['fiveYears', t('inFiveYears')], ['tenYears', t('inTenYears')], ['whenever', t('whenINeedIt')]] as const;
  if (kind === 'future' && d.sealed) return (
    <div className="sealed">
      <div className="envelope"><span className="wax"><PixelIcon icon="heart" size={16} /></span></div>
      <p><b>{t('sealed')}</b> · {t('openOn')}: {opts.find(o => o[0] === d.openOn)?.[1]}</p>
      <Btn onClick={() => setD({ ...d, sealed: false })}>{t('open')}</Btn>
    </div>
  );
  return (
    <div>
      <p className="hint">{kind === 'younger' ? t('promptYounger') : t('promptFuture')}</p>
      <div className="letter-paper">
        <p className="salute">{kind === 'younger' ? t('dearLittle') : t('dearFuture')}</p>
        <textarea className="letter-body" rows={10} maxLength={5000} value={d.body} onChange={e => setD({ ...d, body: e.target.value, savedAt: Date.now() })} placeholder={t('writeHere')} />
        <p className="signoff">{t('signOff')}</p>
      </div>
      {kind === 'future' && (
        <div className="row gap wrap center mt">
          <span>{t('openOn')}:</span>
          {opts.map(([k, lab]) => <button key={k} className={'chip ' + (d.openOn === k ? 'on' : '')} onClick={() => setD({ ...d, openOn: k })}>{lab}</button>)}
          <Btn kind="primary" disabled={!d.body.trim()} onClick={() => { audio.sfx('chime'); setD({ ...d, sealed: true }); }}>{t('sealLetter')}</Btn>
        </div>
      )}
      {d.body.trim() && <p className="saved-note">✓ {t('saved')}</p>}
    </div>
  );
}

// ───────── My soundtrack ─────────
const MOOD_KEYS: [MoodId, 'moodNostalgic' | 'moodAmbient' | 'moodAcoustic' | 'moodDreamy' | 'moodLofi' | 'moodMagical' | 'moodHopeful' | 'moodRainy', string][] = [
  ['nostalgic', 'moodNostalgic', 'piano'], ['ambient', 'moodAmbient', 'fog'], ['acoustic', 'moodAcoustic', 'guitar'], ['dreamy', 'moodDreamy', 'galaxy'],
  ['lofi', 'moodLofi', 'radio'], ['magical', 'moodMagical', 'sparkle'], ['hopeful', 'moodHopeful', 'sunset'], ['rainy', 'moodRainy', 'rain'],
];
export function Soundtrack({ data, save }: ActProps) {
  const { t } = useI18n();
  const [d, setD] = useAutosave(data, { mood: 'lofi' as MoodId, tempo: 1, layers: { melody: true, chords: true, bass: true, drums: false, sparkle: true, rain: false } as Layers, name: '', theme: false }, save, x => !!x.theme);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { if (playing) audio.playCustom({ mood: d.mood, tempo: d.tempo, layers: d.layers }); }, [d.mood, d.tempo, d.layers, playing]);
  const L: [keyof Layers, string][] = [['melody', t('layerMelody')], ['chords', t('layerChords')], ['bass', t('layerBass')], ['drums', t('layerDrums')], ['sparkle', t('layerSparkle')], ['rain', t('layerRain')]];
  return (
    <div className="soundtrack">
      <h4>{t('mood')}</h4>
      <div className="tiles small">{MOOD_KEYS.map(([id, key, icon]) => <button key={id} className={'tile ' + (d.mood === id ? 'on' : '')} onClick={() => { audio.sfx('select'); setD({ ...d, mood: id }); }}><PixelIcon icon={icon} size={32} /><span>{t(key)}</span></button>)}</div>
      <h4>{t('tempo')}</h4>
      <input type="range" min={80} max={125} value={Math.round(d.tempo * 100)} onChange={e => setD({ ...d, tempo: Number(e.target.value) / 100 })} style={{ ['--v' as any]: ((d.tempo * 100 - 80) / 45 * 100) + '%' }} aria-label={t('tempo')} />
      <h4>{t('layers')}</h4>
      <div className="chips">{L.map(([k, lab]) => <button key={k} className={'chip ' + (d.layers[k] ? 'on' : '')} onClick={() => setD({ ...d, layers: { ...d.layers, [k]: !d.layers[k] } })}>{d.layers[k] && <PixelIcon icon="music" size={16} />}{lab}</button>)}</div>
      <h4>{t('trackName')}</h4>
      <input className="field" maxLength={60} value={d.name} placeholder={t('trackPlaceholder')} onChange={e => setD({ ...d, name: e.target.value })} />
      <div className="row gap wrap mt">
        <Btn kind={playing ? 'soft' : 'primary'} onClick={() => { if (playing) { setPlaying(false); audio.stopMusic(); } else setPlaying(true); }}>{playing ? <><i className="sq" aria-hidden="true" /> {t('stop')}</> : <><Tri /> {t('play')}</>}</Btn>
        <Btn kind={d.theme ? 'soft' : 'plain'} onClick={() => { audio.sfx('chime'); setD({ ...d, theme: true }); }}>{d.theme ? '✓ ' : ''}{t('useAsTheme')}</Btn>
      </div>
      {d.theme && <p className="saved-note">{t('themeSet')}</p>}
    </div>
  );
}

// ───────── Five things I love ─────────
export function FiveLoves({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { items: ['', '', '', '', ''] }, save, x => x.items.some((i: string) => i.trim()));
  const set = (i: number, v: string) => { const items = [...d.items]; items[i] = v; setD({ ...d, items }); };
  const suggest = (s: L) => { const i = d.items.findIndex((x: string) => !x.trim()); if (i >= 0) { audio.sfx('pop'); set(i, l(s)); } };
  return (
    <div>
      <div className="loves">
        {d.items.map((v: string, i: number) => (
          <label key={i} className={'love ' + (v.trim() ? 'full' : '')}>
            <span className="heart-ico"><PixelIcon icon={v.trim() ? 'heart' : 'heartOutline'} size={32} /></span>
            <input className="field" maxLength={80} value={v} placeholder={t('lovePlaceholder')} onChange={e => set(i, e.target.value)} onBlur={() => v.trim() && audio.sfx('pop')} />
          </label>))}
      </div>
      <h4>{t('suggestions')}</h4>
      <div className="chips">{LOVE_SUGGESTIONS.map((s, i) => <button key={i} className="chip" onClick={() => suggest(s)}>+ {l(s)}</button>)}</div>
    </div>
  );
}

// ───────── Memory scrapbook ─────────
export function Scrapbook({ data, save }: ActProps) {
  const { t } = useI18n();
  const [d, setD] = useAutosave(data, { items: [] as { id: number; sticker: string; caption: string; frame: string; rot: number }[] }, save, x => x.items.length > 0);
  const [sticker, setSticker] = useState(SCRAP_STICKERS[0]); const [frame, setFrame] = useState(SCRAP_FRAMES[0]); const [cap, setCap] = useState('');
  const add = () => { audio.sfx('place'); setD({ ...d, items: [...d.items, { id: Date.now(), sticker, caption: cap.trim(), frame, rot: Math.round(Math.random() * 8 - 4) }] }); setCap(''); };
  return (
    <div>
      <div className="cork">
        {d.items.length === 0 && <p className="muted center">{t('noScrapbook')}</p>}
        {d.items.map(it => (
          <div key={it.id} className="scrap" style={{ ['--r' as any]: it.rot + 'deg', background: it.frame }}>
            <span className="tape" /><span className="pic"><PixelIcon icon={it.sticker} size={44} /></span><span className="cap">{it.caption}</span>
            <button className="del" onClick={() => setD({ ...d, items: d.items.filter(x => x.id !== it.id) })} aria-label={t('delete')}>✕</button>
          </div>))}
      </div>
      <div className="add-box pxbox">
        <h4>{t('addPolaroid')}</h4>
        <p className="lbl">{t('sticker')}</p>
        <div className="sticker-row">{SCRAP_STICKERS.map(s => <button key={s} className={'stk ' + (s === sticker ? 'on' : '')} onClick={() => setSticker(s)}><PixelIcon icon={s} size={26} /></button>)}</div>
        <p className="lbl">{t('frame')}</p>
        <div className="row gap">{SCRAP_FRAMES.map(c => <button key={c} className={'dot ' + (c === frame ? 'on' : '')} style={{ background: c }} onClick={() => setFrame(c)} aria-label={c} />)}</div>
        <p className="lbl">{t('caption')}</p>
        <div className="row gap"><input className="field" maxLength={60} value={cap} placeholder={t('captionPlaceholder')} onChange={e => setCap(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} /><Btn kind="primary" onClick={add}>{t('add')}</Btn></div>
      </div>
    </div>
  );
}

// ───────── Jar of smiles ─────────
export function SmileJar({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { items: [] as string[] }, save, x => x.items.length > 0);
  const [v, setV] = useState('');
  const add = (s: string) => { if (!s.trim()) return; audio.sfx('sparkle'); setD({ ...d, items: [...d.items, s.trim()] }); setV(''); };
  return (
    <div className="jar-wrap">
      <div className="jar">
        <div className="lid" />
        <div className="glass">
          {d.items.map((s, i) => <span key={i} className="jstar" title={s} style={{ left: `${10 + ((i * 37) % 78)}%`, bottom: `${6 + Math.floor(i / 6) * 12 + ((i * 13) % 8)}%`, ['--d' as any]: (i % 5) * 0.4 + 's' }}><PixelIcon icon="star" size={16} /></span>)}
        </div>
      </div>
      <div className="jar-side">
        <p className="counter">{t('smilesInJar', { n: d.items.length })}</p>
        <div className="row gap"><input className="field" maxLength={80} value={v} placeholder={t('smilePlaceholder')} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && add(v)} /><Btn kind="primary" onClick={() => add(v)}>{t('addSmile')}</Btn></div>
        <div className="chips mt">{SMILE_SUGGESTIONS.map((s, i) => <button key={i} className="chip" onClick={() => add(l(s))}>+ {l(s)}</button>)}</div>
        <ul className="smile-list">{d.items.map((s, i) => <li key={i}><span><PixelIcon icon="star" size={16} /> {s}</span> <button onClick={() => setD({ ...d, items: d.items.filter((_, j) => j !== i) })} aria-label={t('delete')}>✕</button></li>)}</ul>
      </div>
    </div>
  );
}

// ───────── Bucket list ─────────
export function BucketList({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { items: [] as { text: string; done: boolean }[] }, save, x => x.items.length > 0);
  const [v, setV] = useState('');
  const add = (s: string) => { if (!s.trim() || d.items.some(i => i.text === s.trim())) return; audio.sfx('place'); setD({ ...d, items: [...d.items, { text: s.trim(), done: false }] }); setV(''); };
  return (
    <div>
      <div className="row gap"><input className="field" maxLength={100} value={v} placeholder={t('bucketPlaceholder')} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && add(v)} /><Btn kind="primary" onClick={() => add(v)}>{t('addItem')}</Btn></div>
      <ul className="bucket">
        {d.items.map((it, i) => (
          <li key={i} className={it.done ? 'done' : ''}>
            <button className="check" onClick={() => { audio.sfx(it.done ? 'back' : 'chime'); setD({ ...d, items: d.items.map((x, j) => j === i ? { ...x, done: !x.done } : x) }); }} aria-pressed={it.done}>{it.done ? '✓' : ''}</button>
            <span>{it.text}</span>
            <button className="x" onClick={() => setD({ ...d, items: d.items.filter((_, j) => j !== i) })} aria-label={t('delete')}>✕</button>
          </li>))}
      </ul>
      <h4>{t('suggestions')}</h4>
      <div className="chips">{BUCKET_SUGGESTIONS.map((s, i) => <button key={i} className="chip" onClick={() => add(l(s))}>+ {l(s)}</button>)}</div>
    </div>
  );
}

// ───────── A box of me ─────────
export function PersonalObjects({ data, save }: ActProps) {
  const { t, l } = useI18n();
  const [d, setD] = useAutosave(data, { picks: [] as string[] }, save, x => x.picks.length === 3);
  const toggle = (id: string) => {
    if (d.picks.includes(id)) { audio.sfx('back'); setD({ ...d, picks: d.picks.filter(x => x !== id) }); }
    else { audio.sfx('place'); setD({ ...d, picks: d.picks.length < 3 ? [...d.picks, id] : [...d.picks.slice(1), id] }); }
  };
  return (
    <div>
      <p className="hint">{t('chooseThree')}</p>
      <div className="tiles small">{PERSONAL_OBJECTS.map(o => <button key={o.id} className={'tile ' + (d.picks.includes(o.id) ? 'on' : '')} onClick={() => toggle(o.id)}><PixelIcon icon={o.icon} size={36} /><span>{l(o.label)}</span></button>)}</div>
      <div className="memory-box pxbox">
        <h4>{t('yourBox')}</h4>
        {d.picks.map(id => { const o = PERSONAL_OBJECTS.find(x => x.id === id)!; return <div key={id} className="box-item"><PixelIcon icon={o.icon} size={40} /><div><b>{l(o.label)}</b><p>{l(o.note)}</p></div></div>; })}
        {Array.from({ length: 3 - d.picks.length }).map((_, i) => <div key={i} className="box-item empty">?</div>)}
      </div>
    </div>
  );
}
