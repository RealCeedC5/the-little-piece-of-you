import { useEffect, useState } from 'react';
import type { Lang, SceneId } from '../types';
import { useStore } from '../engine/store';
import { useI18n } from '../i18n';
import { CHAPTERS, QUESTIONS_BY_CHAPTER, chapterSteps } from '../content/chapters';
import { COLLECT_FLOWERS } from '../content/collectibles';
import { NARR_BY_ID } from '../content/narratives';
import { SCENES, sceneThumb } from '../scenes';
import { SceneCanvas } from './SceneCanvas';
import { Btn, Confirm, Modal, PixelIcon, Typewriter, Tri } from './ui';
import { FlowerImg } from './activities/ActivitiesB';
import { audio } from '../audio/AudioManager';

export function LangToggle({ compact }: { compact?: boolean }) {
  const { s, dispatch } = useStore(); const { t } = useI18n();
  const set = (lang: Lang) => { audio.sfx('select'); dispatch({ type: 'lang', lang }); };
  return (
    <div className={'lang-toggle ' + (compact ? 'compact' : '')} role="group" aria-label={t('language')}>
      <button className={s.lang === 'th' ? 'on' : ''} onClick={() => set('th')} aria-pressed={s.lang === 'th'}>{compact ? 'TH' : 'ภาษาไทย'}</button>
      <button className={s.lang === 'en' ? 'on' : ''} onClick={() => set('en')} aria-pressed={s.lang === 'en'}>{compact ? 'EN' : 'English'}</button>
    </div>
  );
}

export function Hud({ title, onMap, onJournal, onSettings, showMap = true }: { title?: string; onMap?: () => void; onJournal: () => void; onSettings: () => void; showMap?: boolean }) {
  const { s, dispatch } = useStore(); const { t } = useI18n();
  const muted = s.settings.muted;
  return (
    <header className="hud">
      <div className="hud-title">{title}</div>
      <nav className="hud-btns">
        {showMap && onMap && <button onClick={() => { audio.sfx('page'); onMap(); }} title={t('map')} aria-label={t('map')}><PixelIcon icon="map" size={22} /><span>{t('map')}</span></button>}
        <button onClick={() => { audio.sfx('page'); onJournal(); }} title={t('journal')} aria-label={t('journal')}><PixelIcon icon="journal" size={22} /><span>{t('journal')}</span></button>
        <button onClick={() => { audio.init(); dispatch({ type: 'settings', patch: { muted: !muted } }); }} title={muted ? t('musicOff') : t('musicOn')} aria-label={muted ? t('musicOff') : t('musicOn')} aria-pressed={!muted}><PixelIcon icon={muted ? 'mute' : 'music'} size={22} /></button>
        <LangToggle compact />
        <button onClick={() => { audio.sfx('click'); onSettings(); }} title={t('settings')} aria-label={t('settings')}><PixelIcon icon="gear" size={22} /></button>
      </nav>
    </header>
  );
}

// ───────── Intro ─────────
export function Intro({ onStart, hasSave, onFragment, onChar }: { onStart: () => void; hasSave: boolean; onFragment: (id: SceneId) => void; onChar: () => void }) {
  const { s, dispatch } = useStore(); const { t, l } = useI18n();
  const lines = NARR_BY_ID.opening.lines;
  const [i, setI] = useState(0); const [typed, setTyped] = useState(false);
  const allShown = i >= lines.length - 1 && typed;
  useEffect(() => { if (!typed || i >= lines.length - 1) return; const id = setTimeout(() => { setI(i + 1); setTyped(false); }, 1500); return () => clearTimeout(id); }, [typed, i]);
  const advance = () => { audio.init(); if (!typed) setTyped(true); else if (i < lines.length - 1) { setI(i + 1); setTyped(false); } };
  return (
    <div className="intro" onPointerDown={() => audio.init()}>
      <SceneCanvas scene="window" phase={0} motion={!s.settings.reduceMotion} fragmentFound={s.fragments.includes('window')} onFragment={onFragment} onChar={onChar} />
      <div className="intro-top"><LangToggle /><button className="snd" onClick={() => { audio.init(); dispatch({ type: 'settings', patch: { muted: !s.settings.muted } }); }} aria-label={s.settings.muted ? t('musicOff') : t('musicOn')}><PixelIcon icon={s.settings.muted ? 'mute' : 'music'} size={24} /></button></div>
      <div className="intro-center">
        <h1 className="logo"><span>{t('appTitle')}</span></h1>
        <p className="tagline">{t('tagline')}</p>
      </div>
      <div className="intro-lines pxbox" onClick={advance} role="button" tabIndex={0} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && advance()}>
        <p className="cur-line"><Typewriter key={i + ':' + typed} text={l(lines[i])} speed={typed ? 'instant' : s.settings.textSpeed} onDone={() => setTyped(true)} /></p>
        <div className="dialog-nav"><span className="dots">{lines.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</span>{!allShown && <span className="more blink"><Tri d="down" /></span>}</div>
      </div>
      <div className={'intro-actions ' + (allShown ? 'show' : '')}>
        <Btn kind="primary" onClick={() => { audio.init(); dispatch({ type: 'lang', lang: s.lang }); onStart(); }} sound="select">{hasSave ? t('continue') : t('start')} <Tri /></Btn>
        <p className="muted small"><PixelIcon icon="headphones" size={16} /> {t('bestWithSound')}</p>
      </div>
    </div>
  );
}

// ───────── Journey map ─────────
export function isUnlocked(s: ReturnType<typeof useStore>['s'], num: number) {
  if (num === 1) return true;
  const prev = CHAPTERS[num - 2]; const me = CHAPTERS[num - 1];
  return !!s.chapters[prev.id]?.done || !!s.chapters[me.id]?.started;
}
export function JourneyMap({ onPlay, onResult, onFragment, onChar }: { onPlay: (id: string, replay?: boolean) => void; onResult: () => void; onFragment: (id: SceneId) => void; onChar: () => void }) {
  const { s } = useStore(); const { t, l } = useI18n();
  const [pick, setPick] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const doneN = CHAPTERS.filter(c => s.chapters[c.id]?.done).length;
  const canResult = doneN >= 5 || !!s.chapters.ch20?.done;
  const answered = Object.keys(s.answers).length;
  const ch = pick ? CHAPTERS.find(c => c.id === pick)! : null;
  const nextUp = CHAPTERS.find(c => !s.chapters[c.id]?.done && isUnlocked(s, c.num));
  return (
    <div className="journey">
      <SceneCanvas scene="window" phase={1} motion={!s.settings.reduceMotion} fragmentFound={s.fragments.includes('window')} onFragment={onFragment} onChar={onChar} />
      <div className="journey-panel">
        <div className="j-intro">
          <h1>{t('journeyTitle')}</h1>
          <p>{t('journeySub')}</p>
          <div className="stats">
            <span><PixelIcon icon="book" size={16} /> {t('statChapters', { n: doneN })}</span><span><PixelIcon icon="speech" size={16} /> {t('statAnswers', { n: answered })}</span>
            <span><PixelIcon icon="tulip" size={16} /> {t('statFlowers', { n: s.flowers.length })}</span><span><PixelIcon icon="star" size={16} /> {t('statStars', { n: s.fragments.length })}</span>
          </div>
          <div className="progress"><i style={{ width: `${doneN * 5}%` }} /></div>
        </div>
        <ol className="path">
          {CHAPTERS.map(c => {
            const open = isUnlocked(s, c.num); const done = !!s.chapters[c.id]?.done; const started = !!s.chapters[c.id]?.started;
            const f = COLLECT_FLOWERS.find(x => x.id === c.flower)!;
            return (
              <li key={c.id}>
                <button className={'stamp ' + (done ? 'done ' : '') + (open ? '' : 'locked ') + (nextUp?.id === c.id ? 'next' : '')} disabled={!open} onClick={() => { audio.sfx('select'); setPick(c.id); }}
                  aria-label={`${t('chapterN', { n: c.num })}: ${l(c.title)}`}>
                  <span className="thumb">{open ? <img src={sceneThumb(c.scene, 0, false)} alt="" /> : <span className="lock"><PixelIcon icon="lock" size={32} /></span>}</span>
                  <span className="n">{c.num}</span>
                  <span className="ttl">{open ? l(c.title) : t('locked')}</span>
                  {done && <span className="badge"><FlowerImg f={f} size={18} /></span>}
                  {!done && started && <span className="badge prog">…</span>}
                </button>
              </li>
            );
          })}
        </ol>
        <div className="j-end">
          <Btn kind="primary" disabled={!canResult} onClick={onResult} sound="select"><PixelIcon icon="orb" size={16} /> {t('seeResult')}</Btn>
          {!canResult && <p className="muted small">{t('resultLockedHint', { n: 5 - doneN })}</p>}
        </div>
      </div>
      {ch && (
        <Modal onClose={() => setPick(null)} label={l(ch.title)}>
          <img className="ch-preview" src={sceneThumb(ch.scene, 0, true)} alt="" />
          <p className="ch-tag">{t('chapterN', { n: ch.num })} · {l(ch.subtitle)}</p>
          <h2>{l(ch.title)}</h2>
          {(() => { const qs = QUESTIONS_BY_CHAPTER[ch.id]; const a = qs.filter(q => s.answers[q.id] !== undefined).length; const st = s.chapters[ch.id];
            const steps = chapterSteps(ch);
            return <>
              <p className="muted">{st?.done ? '✓ ' + t('completed') : st?.started ? t('inProgress') : ''} · {t('statAnswers', { n: `${a}/${qs.length}` })}</p>
              <div className="progress"><i style={{ width: `${st?.done ? 100 : Math.round(((st?.step ?? 0) / steps.length) * 100)}%` }} /></div>
              <div className="row gap wrap end mt">
                {(st?.done || (st?.step ?? 0) > 0) && <Btn kind="ghost" onClick={() => setConfirm(ch.id)}>{t('replay')}</Btn>}
                <Btn kind="primary" sound="select" onClick={() => { setPick(null); onPlay(ch.id); }}>{st?.done ? t('revisit') : (st?.step ?? 0) > 0 ? t('resume') : t('begin')} <Tri /></Btn>
              </div>
            </>; })()}
        </Modal>
      )}
      {confirm && <Confirm text={t('replay') + ' — ' + l(CHAPTERS.find(c => c.id === confirm)!.title) + '?'} onNo={() => setConfirm(null)} onYes={() => { const id = confirm; setConfirm(null); setPick(null); onPlay(id, true); }} />}
    </div>
  );
}

// ───────── Settings ─────────
export function Settings({ onClose, onNewJourney, onReset }: { onClose: () => void; onNewJourney: () => void; onReset: () => void }) {
  const { s, dispatch } = useStore(); const { t } = useI18n();
  const [confirm, setConfirm] = useState<'new' | 'reset' | null>(null);
  const st = s.settings; const set = (patch: Partial<typeof st>) => dispatch({ type: 'settings', patch });
  return (
    <Modal onClose={onClose} label={t('settingsTitle')}>
      <h2>{t('settingsTitle')}</h2>
      <div className="set-row"><span>{t('language')}</span><LangToggle /></div>
      <div className="set-row"><span>{t('musicVolume')}</span><input type="range" min={0} max={100} value={Math.round(st.music * 100)} onChange={e => { audio.init(); set({ music: Number(e.target.value) / 100 }); }} style={{ ['--v' as any]: st.music * 100 + '%' }} aria-label={t('musicVolume')} /></div>
      <div className="set-row"><span>{t('sfxVolume')}</span><input type="range" min={0} max={100} value={Math.round(st.sfx * 100)} onChange={e => set({ sfx: Number(e.target.value) / 100 })} onPointerUp={() => audio.sfx('select')} style={{ ['--v' as any]: st.sfx * 100 + '%' }} aria-label={t('sfxVolume')} /></div>
      <label className="set-row check"><span>{t('muteAll')}</span><input type="checkbox" checked={st.muted} onChange={e => set({ muted: e.target.checked })} /></label>
      <label className="set-row check"><span>{t('reduceMotion')}</span><input type="checkbox" checked={st.reduceMotion} onChange={e => set({ reduceMotion: e.target.checked })} /></label>
      <div className="set-row"><span>{t('textSpeed')}</span>
        <div className="seg">{(['slow', 'normal', 'fast', 'instant'] as const).map(k => <button key={k} className={st.textSpeed === k ? 'on' : ''} onClick={() => set({ textSpeed: k })}>{t(k === 'slow' ? 'speedSlow' : k === 'normal' ? 'speedNormal' : k === 'fast' ? 'speedFast' : 'speedInstant')}</button>)}</div>
      </div>
      <p className="muted small">{t('keyboardHelp')}</p>
      <p className="muted small"><PixelIcon icon="lock" size={16} /> {t('privacy')} {t('about')}</p>
      <div className="row gap wrap end mt">
        <Btn kind="soft" onClick={() => setConfirm('new')}>{t('newJourney')}</Btn>
        <Btn kind="danger" onClick={() => setConfirm('reset')}>{t('restart')}</Btn>
      </div>
      {confirm && <Confirm text={confirm === 'new' ? t('newJourneyConfirm') : t('restartConfirm')} onNo={() => setConfirm(null)} onYes={() => { const c = confirm; setConfirm(null); onClose(); if (c === 'new') onNewJourney(); else onReset(); }} />}
    </Modal>
  );
}

// ───────── Sit in a place ─────────
export function PlaceView({ scene, onLeave, onFragment, onChar }: { scene: SceneId; onLeave: () => void; onFragment: (id: SceneId) => void; onChar: () => void }) {
  const { s } = useStore(); const { t, l } = useI18n();
  const [phase, setPhase] = useState(0);
  return (
    <div className="placeview">
      <SceneCanvas scene={scene} phase={phase} motion={!s.settings.reduceMotion} fragmentFound={s.fragments.includes(scene)} onFragment={onFragment} onChar={onChar} onPet={() => audio.sfx('meow')} />
      <div className="place-bar pxbox">
        <b>{l(SCENES[scene].name)}</b>
        <Btn small kind="soft" onClick={() => setPhase(phase ? 0 : 1)}><PixelIcon icon={phase ? 'sun' : 'moon'} size={16} /></Btn>
        <Btn small kind="primary" onClick={onLeave} sound="back">{t('leave')}</Btn>
      </div>
    </div>
  );
}
