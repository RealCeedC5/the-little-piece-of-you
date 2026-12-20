// ───────────────────────── Core shared types ─────────────────────────

export type Lang = 'en' | 'th';
/** A localized string: every piece of player-facing content carries both languages. */
export interface L { en: string; th: string }

/** The trait axes the scoring engine uses. Every answer nudges a few of these. */
export type Trait =
  | 'warm' | 'curious' | 'calm' | 'playful' | 'dreamy' | 'steady'
  | 'nostalgic' | 'hopeful' | 'brave' | 'gentle' | 'creative' | 'free';
export const TRAITS: Trait[] = [
  'warm', 'curious', 'calm', 'playful', 'dreamy', 'steady',
  'nostalgic', 'hopeful', 'brave', 'gentle', 'creative', 'free',
];
export type Weights = Partial<Record<Trait, number>>;

export type ResultCategory =
  | 'animal' | 'flower' | 'color' | 'season' | 'weather'
  | 'element' | 'environment' | 'home' | 'archetype';
/** Direct affinities: an option can point straight at a result item. */
export type Picks = Partial<Record<ResultCategory, string>>;

export interface Option {
  id: string;
  label: L;
  icon?: string;      // glyph rendered as a pixelated sprite
  color?: string;     // hex, for color questions
  w?: Weights;
  pick?: Picks;
}

export type QuestionKind =
  | 'choice' | 'dilemma' | 'multi' | 'image' | 'color' | 'text' | 'sentence'
  | 'slider' | 'rank' | 'memory' | 'scenario' | 'object' | 'letter';

export interface Question {
  id: string;
  kind: QuestionKind;
  prompt: L;
  hint?: L;
  scenario?: L;               // scenario: the situation, shown as a story beat
  options?: Option[];
  max?: number;               // multi / memory: max selections
  placeholder?: L;
  prefix?: L;                 // sentence: text before the blank
  suffix?: L;                 // sentence: text after the blank
  slider?: { min: L; max: L; left?: Weights; right?: Weights };
  textW?: Weights;            // weights applied when a text answer is given
  collect?: 'favorites' | 'dreams' | 'people' | 'memories' | 'strengths';
  letterKey?: string;         // lets the letter engine find this answer
  deep?: boolean;             // personal question: gently reminds it's optional
  letterTo?: L;               // letter: salutation
}

/** string = option id or text · string[] = selections / ranking order · number = slider 0-100 */
export type Answer = string | string[] | number;

export interface Narrative { id: string; lines: L[] }

export type SceneId =
  | 'window' | 'kidroom' | 'balcony' | 'cafe' | 'rainstreet' | 'attic' | 'lanterns'
  | 'rooftop' | 'mountain' | 'skyisland' | 'lighthouse' | 'desk' | 'flowerfield'
  | 'bookstore' | 'beach' | 'garden' | 'cabin' | 'forest' | 'lake' | 'station'
  | 'starhill' | 'stargarden';

export type MoodId =
  | 'nostalgic' | 'ambient' | 'acoustic' | 'dreamy' | 'lofi' | 'magical' | 'hopeful' | 'rainy';

export type AmbienceId =
  | 'rain' | 'waves' | 'wind' | 'crickets' | 'birds' | 'fire' | 'cafe' | 'train' | 'clock' | 'city' | 'river';

export type Step =
  | { t: 'narr'; id: string }
  | { t: 'q'; id: string }
  | { t: 'trans'; id: string }
  | { t: 'activity'; id: string };

export interface Chapter {
  id: string;
  num: number;
  title: L;
  subtitle: L;
  scene: SceneId;
  music: MoodId;
  ambience: AmbienceId[];
  flower: string;             // collectible flower awarded on completion
  activity?: string;          // optional mini activity offered in this chapter
  steps?: Step[];             // optional explicit flow; otherwise built automatically
}

export interface ResultItem {
  id: string;
  name: L;
  desc: L;
  traits: Weights;
  icon?: string;
  color?: string;
}
export interface Archetype extends ResultItem { power: L }

export interface Flower { id: string; name: L; meaning: L; petal: string; center: string; shape: FlowerShape }
export type FlowerShape = 'round' | 'daisy' | 'tulip' | 'bell' | 'star' | 'cluster' | 'lotus' | 'puff';

export interface Achievement { id: string; title: L; desc: L; icon: string }

export interface Activity { id: string; title: L; desc: L; icon: string; chapter: string }

export interface Settings {
  music: number;      // 0-1
  sfx: number;        // 0-1
  muted: boolean;
  reduceMotion: boolean;
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant';
}

export interface ChapterProgress { started: boolean; done: boolean; step: number }

export interface SaveState {
  v: 1;
  lang: Lang;
  langChosen: boolean;
  answers: Record<string, Answer>;
  skipped: Record<string, true>;
  chapters: Record<string, ChapterProgress>;
  activities: Record<string, any>;
  flowers: string[];
  fragments: string[];          // scene ids where the hidden star fragment was found
  achievements: Record<string, number>;
  visitedScenes: SceneId[];
  finalLetter?: { en: string; th: string };
  resultSeen: boolean;
  settings: Settings;
  langSwitches: number;
  journeys: number;
  startedAt: number;
}
