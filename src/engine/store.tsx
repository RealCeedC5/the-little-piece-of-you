import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode, type Dispatch } from 'react';
import type { Answer, Lang, SaveState, SceneId, Settings } from '../types';
import { QUESTIONS_BY_CHAPTER } from '../content/chapters';

const KEY = 'alpoy.save.v1';

export const defaultSettings: Settings = { music: 0.6, sfx: 0.7, muted: false, reduceMotion: false, textSpeed: 'normal' };

export function freshState(lang: Lang = guessLang()): SaveState {
  return {
    v: 1, lang, langChosen: false, answers: {}, skipped: {}, chapters: {}, activities: {},
    flowers: [], fragments: [], achievements: {}, visitedScenes: [], resultSeen: false,
    settings: { ...defaultSettings }, langSwitches: 0, journeys: 1, startedAt: Date.now(),
  };
}

function guessLang(): Lang {
  try { return navigator.language?.toLowerCase().startsWith('th') ? 'th' : 'en'; } catch { return 'en'; }
}

/** Merge whatever was saved with current defaults so older saves keep loading. */
export function hydrate(raw: any): SaveState {
  const base = freshState();
  if (!raw || typeof raw !== 'object' || raw.v !== 1) return base;
  return { ...base, ...raw, settings: { ...base.settings, ...(raw.settings || {}) } };
}

export function loadSave(): SaveState | null {
  try {
    const s = localStorage.getItem(KEY);
    return s ? hydrate(JSON.parse(s)) : null;
  } catch { return null; }
}
function writeSave(s: SaveState) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage unavailable: hot snapshot still keeps state */ }
}

export type Action =
  | { type: 'lang'; lang: Lang }
  | { type: 'answer'; id: string; value: Answer }
  | { type: 'clearAnswer'; id: string }
  | { type: 'skip'; id: string }
  | { type: 'step'; ch: string; step: number }
  | { type: 'chapterDone'; ch: string; flower: string }
  | { type: 'chapterReplay'; ch: string }
  | { type: 'activity'; id: string; data: any }
  | { type: 'fragment'; scene: SceneId }
  | { type: 'achieve'; id: string }
  | { type: 'visit'; scene: SceneId }
  | { type: 'finalLetter'; letter: { en: string; th: string } | undefined }
  | { type: 'resultSeen' }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'newJourney' }
  | { type: 'reset' }
  | { type: 'replace'; state: SaveState };

function isEmpty(v: Answer) {
  return v === '' || (Array.isArray(v) && v.length === 0) || (typeof v === 'string' && !v.trim());
}

export function reducer(s: SaveState, a: Action): SaveState {
  switch (a.type) {
    case 'lang':
      return s.lang === a.lang ? { ...s, langChosen: true } : { ...s, lang: a.lang, langChosen: true, langSwitches: s.langChosen ? s.langSwitches + 1 : s.langSwitches };
    case 'answer': {
      if (isEmpty(a.value)) {
        const answers = { ...s.answers }; delete answers[a.id];
        return { ...s, answers };
      }
      const skipped = { ...s.skipped }; delete skipped[a.id];
      return { ...s, answers: { ...s.answers, [a.id]: a.value }, skipped };
    }
    case 'clearAnswer': {
      const answers = { ...s.answers }; delete answers[a.id];
      return { ...s, answers };
    }
    case 'skip':
      if (s.answers[a.id] !== undefined) return s;
      return { ...s, skipped: { ...s.skipped, [a.id]: true } };
    case 'step': {
      const prev = s.chapters[a.ch] ?? { started: false, done: false, step: 0 };
      return { ...s, chapters: { ...s.chapters, [a.ch]: { ...prev, started: true, step: a.step } } };
    }
    case 'chapterDone': {
      const prev = s.chapters[a.ch] ?? { started: true, done: false, step: 0 };
      const flowers = s.flowers.includes(a.flower) ? s.flowers : [...s.flowers, a.flower];
      return { ...s, flowers, chapters: { ...s.chapters, [a.ch]: { ...prev, started: true, done: true, step: 0 } } };
    }
    case 'chapterReplay': {
      const ids = (QUESTIONS_BY_CHAPTER[a.ch] ?? []).map(q => q.id);
      const answers = { ...s.answers }; const skipped = { ...s.skipped };
      ids.forEach(id => { delete answers[id]; delete skipped[id]; });
      const prev = s.chapters[a.ch] ?? { started: true, done: false, step: 0 };
      return { ...s, answers, skipped, chapters: { ...s.chapters, [a.ch]: { ...prev, step: 0 } } };
    }
    case 'activity':
      return { ...s, activities: { ...s.activities, [a.id]: a.data } };
    case 'fragment':
      return s.fragments.includes(a.scene) ? s : { ...s, fragments: [...s.fragments, a.scene] };
    case 'achieve':
      return s.achievements[a.id] ? s : { ...s, achievements: { ...s.achievements, [a.id]: Date.now() } };
    case 'visit':
      return s.visitedScenes.includes(a.scene) ? s : { ...s, visitedScenes: [...s.visitedScenes, a.scene] };
    case 'finalLetter':
      return { ...s, finalLetter: a.letter };
    case 'resultSeen':
      return { ...s, resultSeen: true };
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } };
    case 'newJourney':
      // keep collections, letters (activities) and achievements; clear answers and chapter progress
      return { ...s, answers: {}, skipped: {}, chapters: {}, finalLetter: undefined, resultSeen: false, journeys: s.journeys + 1, startedAt: Date.now() };
    case 'reset':
      return { ...freshState(s.lang), langChosen: true, settings: s.settings };
    case 'replace':
      return a.state;
  }
}

interface StoreCtx { s: SaveState; dispatch: Dispatch<Action> }
const Ctx = createContext<StoreCtx>(null as any);
export const useStore = () => useContext(Ctx);

export function StoreProvider({ initial, children, onChange }: { initial: SaveState; children: ReactNode; onChange?: (s: SaveState) => void }) {
  const [s, dispatch] = useReducer(reducer, initial);
  const timer = useRef<number>();
  useEffect(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => writeSave(s), 250);
    onChange?.(s);
  }, [s]);
  return <Ctx.Provider value={{ s, dispatch }}>{children}</Ctx.Provider>;
}
