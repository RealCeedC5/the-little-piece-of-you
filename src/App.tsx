import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SceneId, SaveState } from './types';
import { useStore } from './engine/store';
import { I18nCtx, makeI18n, useI18n } from './i18n';
import { audio } from './audio/AudioManager';
import { CHAPTERS, CH_BY_ID } from './content/chapters';
import { ACHIEVEMENTS, FRAGMENT_MESSAGES } from './content/collectibles';
import { ACTIVITIES } from './content/activities';
import { NARR_BY_ID } from './content/narratives';
import { collectLetters } from './engine/letter';
import { SceneCanvas } from './components/SceneCanvas';
import { ChapterPlayer } from './components/ChapterPlayer';
import { Results } from './components/Results';
import { Journal } from './components/Journal';
import { Intro, JourneyMap, Settings, Hud, PlaceView } from './components/Screens';
import { ActivityModal } from './components/activities';
import { Toasts, Typewriter, Tri, type Toast } from './components/ui';

export type Screen =
  | { name: 'intro' } | { name: 'map' } | { name: 'chapter'; id: string }
  | { name: 'finale' } | { name: 'result' } | { name: 'place'; scene: SceneId };

/** Which achievements the current save has earned. */
function earned(s: SaveState): string[] {
  const done = CHAPTERS.filter(c => s.chapters[c.id]?.done).length;
  const ans = Object.keys(s.answers).length;
  const acts = ACTIVITIES.filter(a => s.activities[a.id]?.done).length;
  const h = new Date().getHours();
  const out: string[] = [];
  if (Object.values(s.chapters).some(c => c.started)) out.push('firstStep');
  if (ans >= 1) out.push('firstAnswer');
  if (done >= 1) out.push('chapter1'); if (done >= 5) out.push('chapter5'); if (done >= 10) out.push('chapter10'); if (done >= 20) out.push('chapter20');
  if (ans >= 50) out.push('answers50'); if (ans >= 100) out.push('answers100'); if (ans >= 150) out.push('answers150');
  if (collectLetters(s.answers, s.activities).length) out.push('firstLetter');
  if (s.flowers.length >= 5) out.push('flowers5'); if (s.flowers.length >= 20) out.push('flowers20');
  if (s.fragments.length >= 1) out.push('fragment1'); if (s.fragments.filter(f => f !== 'stargarden').length >= 10) out.push('fragment10');
  if (acts >= 1) out.push('activity1'); if (acts >= ACTIVITIES.length) out.push('activityAll');
  if (s.langSwitches >= 1) out.push('bilingual');
  if (ans >= 1 && h >= 0 && h < 4) out.push('nightOwl');
  if (s.resultSeen) out.push('result');
  return out;
}

export function App({ initialScreen, onSnapshot }: { initialScreen?: Screen; onSnapshot?: (fn: () => any) => void }) {
  const { s, dispatch } = useStore();
  const i18n = useMemo(() => makeI18n(s.lang), [s.lang]);
  const [screen, setScreen] = useState<Screen>(initialScreen ?? { name: 'intro' });
  const [overlay, setOverlay] = useState<'journal' | 'settings' | null>(null);
  const [activity, setActivity] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const sRef = useRef(s); sRef.current = s;
  const screenRef = useRef(screen); screenRef.current = screen;

  useEffect(() => { onSnapshot?.(() => ({ save: sRef.current, screen: screenRef.current.name === 'finale' ? { name: 'result' } : screenRef.current })); }, []);
  useEffect(() => { document.documentElement.lang = s.lang; document.title = i18n.t('appTitle'); }, [s.lang]);
  useEffect(() => { audio.setVolumes(s.settings.music, s.settings.sfx, s.settings.muted); }, [s.settings.music, s.settings.sfx, s.settings.muted]);
  useEffect(() => { document.documentElement.classList.toggle('reduce-motion', s.settings.reduceMotion); }, [s.settings.reduceMotion]);

  const toast = useCallback((icon: string, title: string, text: string) => {
    const id = Date.now() + Math.random();
    setToasts(x => [...x.slice(-1), { id, icon, title, text }]);
    setTimeout(() => setToasts(x => x.filter(y => y.id !== id)), 4200);
  }, []);

  // music & ambience follow the screen
  useEffect(() => {
    if (activity) return;
    switch (screen.name) {
      case 'intro': audio.setMood('nostalgic'); audio.setAmbience(['birds']); break;
      case 'map': audio.setMood('ambient'); audio.setAmbience(['crickets']); break;
      case 'chapter': { const c = CH_BY_ID[screen.id]; audio.setMood(c.music); audio.setAmbience(c.ambience); break; }
      case 'finale': audio.setMood('magical'); audio.setAmbience(['crickets', 'wind']); break;
      case 'result': { const th = s.activities.soundtrack; if (th?.theme) audio.playCustom({ mood: th.mood, tempo: th.tempo, layers: th.layers }); else audio.setMood('magical'); audio.setAmbience(['crickets']); break; }
      case 'place': { const c = CHAPTERS.find(x => x.scene === screen.scene); audio.setMood(c?.music ?? (screen.scene === 'stargarden' ? 'magical' : 'ambient')); audio.setAmbience(c?.ambience ?? ['crickets']); break; }
    }
  }, [screen, activity]);

  // achievements
  useEffect(() => {
    for (const id of earned(s)) if (!s.achievements[id]) {
      dispatch({ type: 'achieve', id });
      const a = ACHIEVEMENTS.find(x => x.id === id)!;
      audio.sfx('chime'); toast(a.icon, i18n.t('achievementUnlocked'), i18n.l(a.title));
    }
  }, [s]);

  const onFragment = useCallback((scene: SceneId) => {
    const before = sRef.current.fragments.filter(f => f !== 'stargarden').length;
    dispatch({ type: 'fragment', scene }); audio.sfx('sparkle');
    toast('star', i18n.t('fragmentFound'), i18n.l(FRAGMENT_MESSAGES[scene]));
    if (scene !== 'stargarden' && before === 9) setTimeout(() => toast('sparkle', i18n.t('sceneUnlocked'), s.lang === 'th' ? 'สวนดวงดาว' : 'The Star Garden'), 1200);
  }, [i18n, toast]);
  const onChar = useCallback(() => { audio.sfx('pop'); dispatch({ type: 'achieve', id: 'friendly' }); if (!sRef.current.achievements.friendly) toast('heart', i18n.t('achievementUnlocked'), i18n.l(ACHIEVEMENTS.find(a => a.id === 'friendly')!.title)); }, [i18n, toast]);

  // Esc opens settings
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !overlay && !activity && screen.name !== 'intro') setOverlay('settings'); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [overlay, activity, screen]);

  const go = (sc: Screen) => { setScreen(sc); window.scrollTo?.(0, 0); };
  const newJourney = () => { dispatch({ type: 'newJourney' }); go({ name: 'map' }); };
  const hasSave = Object.keys(s.answers).length > 0 || Object.values(s.chapters).some(c => c.started);
  const chTitle = screen.name === 'chapter' ? `${i18n.t('chapterN', { n: CH_BY_ID[screen.id].num })} · ${i18n.l(CH_BY_ID[screen.id].title)}` : i18n.t('appTitle');

  return (
    <I18nCtx.Provider value={i18n}>
      <div className={'game ' + (s.lang === 'th' ? 'th' : 'en')}>
        {screen.name === 'intro' && <Intro hasSave={hasSave} onStart={() => go({ name: 'map' })} onFragment={onFragment} onChar={onChar} />}
        {screen.name === 'map' && <JourneyMap onFragment={onFragment} onChar={onChar}
          onPlay={(id, replay) => { if (replay) dispatch({ type: 'chapterReplay', ch: id }); go({ name: 'chapter', id }); }}
          onResult={() => go({ name: 'result' })} />}
        {screen.name === 'chapter' && <ChapterPlayer key={screen.id} chId={screen.id} onExit={() => go({ name: 'map' })}
          onNextChapter={id => go({ name: 'chapter', id })} onFinale={() => go({ name: 'finale' })}
          openActivity={setActivity} onFragment={onFragment} onChar={onChar} />}
        {screen.name === 'finale' && <Finale onDone={() => go({ name: 'result' })} />}
        {screen.name === 'result' && <Results onBack={() => go({ name: 'map' })} onNewJourney={newJourney} />}
        {screen.name === 'place' && <PlaceView scene={screen.scene} onLeave={() => { go({ name: 'map' }); setOverlay('journal'); }} onFragment={onFragment} onChar={onChar} />}

        {screen.name !== 'intro' && screen.name !== 'place' && (
          <Hud title={chTitle} showMap={screen.name !== 'map'} onMap={() => go({ name: 'map' })} onJournal={() => setOverlay('journal')} onSettings={() => setOverlay('settings')} />
        )}
        {overlay === 'journal' && <Journal onClose={() => setOverlay(null)} openActivity={id => setActivity(id)} visitScene={id => { setOverlay(null); go({ name: 'place', scene: id }); }} />}
        {overlay === 'settings' && <Settings onClose={() => setOverlay(null)} onNewJourney={newJourney} onReset={() => { dispatch({ type: 'reset' }); go({ name: 'intro' }); }} />}
        {activity && <ActivityModal id={activity} onClose={() => setActivity(null)} />}
        <Toasts items={toasts} />
      </div>
    </I18nCtx.Provider>
  );
}

function Finale({ onDone }: { onDone: () => void }) {
  const { s } = useStore(); const { l, t } = useI18n();
  const lines = NARR_BY_ID.finale.lines; const [i, setI] = useState(0); const [typed, setTyped] = useState(false);
  const next = () => { if (!typed) { setTyped(true); return; } if (i < lines.length - 1) { setI(i + 1); setTyped(false); audio.sfx('click'); } else { audio.sfx('sparkle'); onDone(); } };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); });
  return (
    <div className="stage story">
      <div className="scene-wrap">
        <SceneCanvas scene="starhill" phase={1} motion={!s.settings.reduceMotion} />
        <div className="dialog pxbox" onClick={next} role="button" tabIndex={0} aria-label={t('next')}>
          <p className="story-text"><Typewriter key={i + ':' + typed} text={l(lines[i])} speed={typed ? 'instant' : s.settings.textSpeed} onDone={() => setTyped(true)} /></p>
          <div className="dialog-nav"><span className="dots">{lines.map((_, k) => <i key={k} className={k <= i ? 'on' : ''} />)}</span><span className={'more ' + (typed ? 'blink' : '')}><Tri d="down" /></span></div>
        </div>
      </div>
    </div>
  );
}
