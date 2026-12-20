import { useEffect, useMemo, useRef, useState } from 'react';
import type { Answer } from '../types';
import { CH_BY_ID, CHAPTERS, Q_BY_ID, chapterSteps } from '../content/chapters';
import { NARR_BY_ID } from '../content/narratives';
import { ACT_BY_ID } from '../content/activities';
import { COLLECT_FLOWERS } from '../content/collectibles';
import { useStore } from '../engine/store';
import { useI18n } from '../i18n';
import { audio } from '../audio/AudioManager';
import { SceneCanvas } from './SceneCanvas';
import { Btn, PixelIcon, Typewriter, Tri } from './ui';
import { INTERACTIONS } from './interactions/Interactions';
import { flowerIcon } from '../scenes/sprites';

interface Props {
  chId: string;
  onExit: () => void;
  onNextChapter: (id: string) => void;
  onFinale: () => void;
  openActivity: (id: string) => void;
  onFragment: (scene: any) => void;
  onChar: () => void;
}

const OPTION_KINDS = new Set(['choice', 'dilemma', 'image', 'color', 'scenario', 'object']);

export function ChapterPlayer({ chId, onExit, onNextChapter, onFinale, openActivity, onFragment, onChar }: Props) {
  const { s, dispatch } = useStore();
  const { t, l } = useI18n();
  const ch = CH_BY_ID[chId];
  const steps = useMemo(() => chapterSteps(ch), [ch]);
  const [idx, setIdx] = useState(() => Math.min(s.chapters[chId]?.step ?? 0, steps.length - 1));
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState(false);
  const [complete, setComplete] = useState(false);
  const step = steps[idx];
  const transAt = steps.findIndex(x => x.t === 'trans');
  const phase = transAt >= 0 && idx >= transAt ? 1 : 0;
  const isStory = complete || step.t === 'narr' || step.t === 'trans';
  const qSteps = steps.filter(x => x.t === 'q');
  const qPos = step.t === 'q' ? qSteps.findIndex(x => x.id === step.id) : -1;
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => { audio.setMood(ch.music); audio.setAmbience(ch.ambience); dispatch({ type: 'visit', scene: ch.scene }); }, [chId]);
  useEffect(() => { dispatch({ type: 'step', ch: chId, step: idx }); setLine(0); setTyped(false); panelRef.current?.scrollTo?.({ top: 0 }); }, [idx, chId]);

  const finish = () => {
    dispatch({ type: 'chapterDone', ch: chId, flower: ch.flower });
    audio.sfx('flower'); setComplete(true);
  };
  const next = () => {
    if (complete) return;
    if (isStory) {
      const n = NARR_BY_ID[step.id];
      if (!typed) { setTyped(true); return; }
      if (n && line < n.lines.length - 1) { setLine(line + 1); setTyped(false); audio.sfx('click'); return; }
    }
    if (step.t === 'q') {
      const q = Q_BY_ID[step.id];
      const v = s.answers[q.id];
      if (v === undefined) {
        if (q.kind === 'rank') dispatch({ type: 'answer', id: q.id, value: q.options!.map(o => o.id) });
        else if (q.kind === 'slider') dispatch({ type: 'answer', id: q.id, value: 50 });
        else dispatch({ type: 'skip', id: q.id });
      }
    }
    audio.sfx('page');
    if (idx < steps.length - 1) setIdx(idx + 1); else finish();
  };
  const prev = () => {
    if (complete) return;
    if (isStory && line > 0) { setLine(line - 1); setTyped(true); return; }
    if (idx > 0) { audio.sfx('back'); setIdx(idx - 1); }
  };
  const skip = () => { if (step.t === 'q') dispatch({ type: 'skip', id: step.id }); audio.sfx('back'); if (idx < steps.length - 1) setIdx(idx + 1); else finish(); };
  const answer = (v: Answer) => dispatch({ type: 'answer', id: step.id, value: v });

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.modal-back')) return;
      const tag = (e.target as HTMLElement)?.tagName;
      const typing = tag === 'TEXTAREA' || tag === 'INPUT';
      if (e.key === 'Enter' && tag === 'TEXTAREA') return;
      if (e.key === 'Enter' || (e.key === 'ArrowRight' && !typing) || (e.key === ' ' && isStory && !typing)) {
        if ((e.target as HTMLElement)?.tagName === 'BUTTON' && e.key !== 'ArrowRight') return;
        e.preventDefault(); next(); return;
      }
      if (e.key === 'ArrowLeft' && !typing) { e.preventDefault(); prev(); return; }
      if (!typing && step.t === 'q' && /^[1-9]$/.test(e.key)) {
        const q = Q_BY_ID[step.id]; const o = q.options?.[Number(e.key) - 1]; if (!o) return;
        if (OPTION_KINDS.has(q.kind)) { audio.sfx('select'); answer(o.id); }
        else if (q.kind === 'multi' || q.kind === 'memory') {
          const cur = Array.isArray(s.answers[q.id]) ? (s.answers[q.id] as string[]) : [];
          if (cur.includes(o.id)) answer(cur.filter(x => x !== o.id)); else if (cur.length < (q.max ?? 99)) answer([...cur, o.id]);
          audio.sfx('select');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const nextCh = CHAPTERS[ch.num];
  const flower = COLLECT_FLOWERS.find(f => f.id === ch.flower)!;

  return (
    <div className={'stage ' + (isStory ? 'story' : 'panel')}>
      <div className="scene-wrap">
        <SceneCanvas scene={ch.scene} phase={phase} motion={!s.settings.reduceMotion} fragmentFound={s.fragments.includes(ch.scene)} onFragment={onFragment} onChar={onChar} onPet={() => audio.sfx('meow')} />
        {isStory && !complete && (() => {
          const n = NARR_BY_ID[step.id];
          return (
            <div className="dialog pxbox" onClick={next} role="button" tabIndex={0} aria-label={t('next')}>
              {idx === 0 && line === 0 && <p className="ch-tag">{t('chapterN', { n: ch.num })} · {l(ch.title)}</p>}
              <p className="story-text">
                {n && <Typewriter key={`${step.id}-${line}-${typed}`} text={l(n.lines[line])} speed={typed ? 'instant' : s.settings.textSpeed} onDone={() => setTyped(true)} />}
              </p>
              <div className="dialog-nav">
                <button className="tiny" onClick={e => { e.stopPropagation(); prev(); }} disabled={idx === 0 && line === 0} aria-label={t('previous')}><Tri d="left" /></button>
                <span className="dots">{n?.lines.map((_, i) => <i key={i} className={i <= line ? 'on' : ''} />)}</span>
                <span className={'more ' + (typed ? 'blink' : '')}><Tri d="down" /></span>
              </div>
            </div>
          );
        })()}
        {complete && (
          <div className="complete pxbox">
            <p className="ch-tag">{t('chapterN', { n: ch.num })} · {t('chapterComplete')}</p>
            <h2>{l(ch.title)}</h2>
            <img src={flowerIcon(flower.shape, flower.petal, flower.center)} width={80} height={96} className="big-flower" alt="" />
            <p className="muted">{t('flowerReceived')}</p>
            <p><b>{l(flower.name)}</b> · {l(flower.meaning)}</p>
            <div className="row center gap wrap">
              <Btn kind="ghost" onClick={onExit} sound="back">{t('backToJourney')}</Btn>
              {ch.num === 20 ? <Btn kind="primary" onClick={onFinale} sound="select">{t('toResult')}</Btn>
                : nextCh && <Btn kind="primary" onClick={() => onNextChapter(nextCh.id)} sound="select">{t('nextChapter')} <Tri /></Btn>}
            </div>
          </div>
        )}
      </div>

      <aside className="side" ref={panelRef} aria-hidden={isStory}>
        {!isStory && step.t === 'q' && (() => {
          const q = Q_BY_ID[step.id]; const Comp = INTERACTIONS[q.kind];
          return (
            <div className="qview" key={q.id}>
              <div className="q-head">
                <span className="ch-tag">{t('chapterN', { n: ch.num })} · {l(ch.title)}</span>
                <span className="qdots" aria-label={`${qPos + 1} / ${qSteps.length}`}>{qSteps.map((x, i) => <i key={x.id} className={(i === qPos ? 'cur ' : '') + (s.answers[x.id] !== undefined ? 'ans' : s.skipped[x.id] ? 'skp' : '')} />)}</span>
              </div>
              <h2 className="prompt">{l(q.prompt)}</h2>
              {q.hint && <p className="hint">{l(q.hint)}</p>}
              {q.deep && <p className="deep-note"><PixelIcon icon="moon" size={16} /> {t('optionalNote')}</p>}
              <div className="interaction"><Comp q={q} value={s.answers[q.id]} onChange={answer} /></div>
              <div className="q-foot">
                <Btn kind="ghost" onClick={prev} disabled={idx === 0} sound={null}><Tri d="left" /> {t('previous')}</Btn>
                <span className="grow" />
                <Btn kind="soft" onClick={skip} sound={null}>{t('skip')}</Btn>
                <Btn kind="primary" onClick={next} sound={null}>{t('next')} <Tri /></Btn>
              </div>
            </div>
          );
        })()}
        {!isStory && step.t === 'activity' && (() => {
          const a = ACT_BY_ID[step.id]; const done = !!s.activities[a.id]?.done;
          return (
            <div className="qview offer">
              <span className="ch-tag">{t('activityOffer')}</span>
              <div className="offer-card pxbox">
                <PixelIcon icon={a.icon} size={72} />
                <h2>{l(a.title)}</h2>
                <p>{l(a.desc)}</p>
                {done && <p className="done-mark">✓ {t('finished')}</p>}
              </div>
              <p className="hint">{t('activityOfferHint')}</p>
              <div className="q-foot">
                <Btn kind="ghost" onClick={prev} sound={null}><Tri d="left" /> {t('previous')}</Btn>
                <span className="grow" />
                <Btn kind="soft" onClick={next} sound={null}>{done ? t('next') : t('maybeLater')}</Btn>
                <Btn kind="primary" onClick={() => openActivity(a.id)} sound="select">{done ? t('open') : t('tryIt')}</Btn>
              </div>
            </div>
          );
        })()}
      </aside>
    </div>
  );
}
