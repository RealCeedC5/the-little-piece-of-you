import type { Answer, Archetype, L, Lang, Option, Question, ResultCategory, ResultItem, Trait, Weights } from '../types';
import { TRAITS } from '../types';
import { ALL_QUESTIONS, Q_BY_ID } from '../content/chapters';
import { RESULT_SETS, ARCHETYPES, STRENGTHS } from '../content/results';

export type TraitScores = Record<Trait, number>;
const zero = (): TraitScores => Object.fromEntries(TRAITS.map(k => [k, 0])) as TraitScores;

const OPTION_KINDS = new Set(['choice', 'dilemma', 'image', 'color', 'scenario', 'object']);
const MULTI_KINDS = new Set(['multi', 'memory']);
const TEXT_KINDS = new Set(['text', 'sentence', 'letter']);
const RANK_W = [1, 0.6, 0.3, 0.1, 0];

function add(to: TraitScores, w: Weights | undefined, k = 1) {
  if (!w) return;
  for (const [t, v] of Object.entries(w)) to[t as Trait] += (v as number) * k;
}

export interface Tally {
  traits: TraitScores;
  picks: Record<ResultCategory, Record<string, number>>;
  answered: number;
}

/** Turn every answer into trait points and direct result affinities. */
export function tally(answers: Record<string, Answer>): Tally {
  const traits = zero();
  const picks = Object.fromEntries(Object.keys(RESULT_SETS).map(c => [c, {}])) as Tally['picks'];
  const addPick = (o: Option, k: number) => {
    if (!o.pick) return;
    for (const [cat, id] of Object.entries(o.pick)) {
      const bag = picks[cat as ResultCategory];
      bag[id as string] = (bag[id as string] ?? 0) + k;
    }
  };
  let answered = 0;
  for (const [qid, a] of Object.entries(answers)) {
    const q = Q_BY_ID[qid];
    if (!q) continue;
    answered++;
    const opt = (id: string) => q.options?.find(o => o.id === id);
    if (OPTION_KINDS.has(q.kind) && typeof a === 'string') {
      const o = opt(a); if (o) { add(traits, o.w); addPick(o, isDirect(q) ? 1.8 : 1); }
    } else if (MULTI_KINDS.has(q.kind) && Array.isArray(a)) {
      const k = a.length > 2 ? 0.8 : 1;
      a.forEach(id => { const o = opt(id); if (o) { add(traits, o.w, k); addPick(o, 0.5); } });
    } else if (q.kind === 'rank' && Array.isArray(a)) {
      a.forEach((id, i) => { const o = opt(id); if (o) { add(traits, o.w, RANK_W[i] ?? 0); if (i === 0) addPick(o, 0.6); } });
    } else if (q.kind === 'slider' && typeof a === 'number' && q.slider) {
      const t = (a - 50) / 50;
      if (t < 0) add(traits, q.slider.left, -t * 1.4); else add(traits, q.slider.right, t * 1.4);
    } else if (TEXT_KINDS.has(q.kind) && typeof a === 'string' && a.trim()) {
      add(traits, q.textW);
    }
  }
  return { traits, picks, answered };
}

/** "If I were…" style questions point straight at a result and count for more. */
const isDirect = (q: Question) => q.options?.every(o => o.pick && Object.values(o.pick).includes(o.id)) ?? false;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) / 4294967295;
}

function rank<T extends ResultItem>(items: T[], norm: TraitScores, picks: Record<string, number>, seed: string): { item: T; score: number }[] {
  return items.map(item => {
    let dot = 0, sum = 0;
    for (const [k, v] of Object.entries(item.traits)) { dot += (v as number) * norm[k as Trait]; sum += v as number; }
    const affinity = sum ? dot / sum : 0;
    const pick = Math.min(picks[item.id] ?? 0, 3) * 0.32;
    return { item, score: affinity + pick + hash(seed + item.id) * 0.015 };
  }).sort((a, b) => b.score - a.score);
}

export interface Insight { text: L }
export interface ResultData {
  answered: number;
  traits: TraitScores;
  norm: TraitScores;
  topTraits: Trait[];
  archetypes: Archetype[];          // top 3
  animal: ResultItem; flower: ResultItem; color: ResultItem; season: ResultItem; weather: ResultItem;
  element: ResultItem; environment: ResultItem; home: ResultItem;
  strengths: L[];
  favorites: (L | string)[];
  insights: L[];
}

export function computeResult(answers: Record<string, Answer>, activities: Record<string, any>): ResultData {
  const { traits, picks, answered } = tally(answers);
  // A gentle baseline keeps an almost-empty journey from producing extreme results
  const base = zero(); TRAITS.forEach(k => base[k] = traits[k] + 0.6);
  const max = Math.max(...TRAITS.map(k => base[k]), 1);
  const norm = zero(); TRAITS.forEach(k => norm[k] = Math.max(0, base[k]) / max);
  const seed = Object.keys(answers).sort().join('|');
  const best = (cat: ResultCategory) => rank(RESULT_SETS[cat], norm, picks[cat], seed + cat)[0].item;
  const topTraits = [...TRAITS].sort((a, b) => base[b] - base[a]);
  const arch = rank(ARCHETYPES, norm, picks.archetype, seed + 'arch').slice(0, 3).map(x => x.item);
  const strengths = topTraits.slice(0, 3).map((k, i) => STRENGTHS[k][Math.floor(hash(seed + k + i) * 2)]);
  return {
    answered, traits, norm, topTraits, archetypes: arch,
    animal: best('animal'), flower: best('flower'), color: best('color'), season: best('season'),
    weather: best('weather'), element: best('element'), environment: best('environment'), home: best('home'),
    strengths, favorites: collectFavorites(answers, activities), insights: buildInsights(answers),
  };
}

/** Pull the player's own little favorites from tagged questions and activities. */
export function collectFavorites(answers: Record<string, Answer>, activities: Record<string, any>): (L | string)[] {
  const out: (L | string)[] = [];
  for (const q of ALL_QUESTIONS) {
    if (q.collect !== 'favorites') continue;
    const a = answers[q.id];
    if (Array.isArray(a)) a.forEach(id => { const o = q.options?.find(x => x.id === id); if (o) out.push(o.label); });
    else if (typeof a === 'string' && a.trim()) out.push(a.trim());
  }
  const loves: string[] = activities.fiveLoves?.items ?? [];
  loves.filter(Boolean).forEach(x => out.unshift(x));
  const seen = new Set<string>();
  return out.filter(x => { const k = typeof x === 'string' ? x : x.en; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 10);
}

export function answerText(q: Question, a: Answer | undefined, lang: Lang): string {
  if (a === undefined) return '';
  if (typeof a === 'number') {
    if (!q.slider) return String(a);
    return a < 35 ? q.slider.min[lang] : a > 65 ? q.slider.max[lang] : (lang === 'th' ? 'ตรงกลางพอดี' : 'somewhere in between');
  }
  if (Array.isArray(a)) return a.map(id => q.options?.find(o => o.id === id)?.label[lang] ?? id).join(lang === 'th' ? ', ' : ', ');
  if (q.options && !TEXT_KINDS.has(q.kind)) return q.options.find(o => o.id === a)?.label[lang] ?? a;
  return a;
}

const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Short, specific observations built from actual answers. */
const INSIGHTS: { q: string; en: string; th: string; option?: boolean }[] = [
  { q: 'c03_talk', en: 'You light up when you talk about {a}.', th: 'คุณจะตาเป็นประกายทุกครั้งที่ได้พูดเรื่อง {a}' },
  { q: 'c03_comfort', en: 'Your comfort food is {a}. You know how to take care of yourself.', th: 'อาหารปลอบใจของคุณคือ {a} แปลว่าคุณรู้วิธีดูแลตัวเอง' },
  { q: 'c01_believe', en: 'Little you believed that {a}. Part of you still knows how to believe in magic.', th: 'ตัวคุณตอนเด็กเคยเชื่อว่า {a} ส่วนหนึ่งในตัวคุณยังรู้วิธีเชื่อในเวทมนตร์' },
  { q: 'c12_instant', en: '{a} can turn your whole day around.', th: '{a} เปลี่ยนวันทั้งวันของคุณให้ดีขึ้นได้' },
  { q: 'c13_rabbit', en: 'At 2am, you might be deep in research about {a}.', th: 'ตอนตีสอง คุณอาจกำลังขุดหาข้อมูลเรื่อง {a} อยู่' },
  { q: 'c18_guess', en: 'People might not guess that you {a}, and that makes you wonderfully surprising.', th: 'คนอื่นอาจไม่คิดว่าคุณ {a} และนั่นทำให้คุณน่าประหลาดใจในแบบที่น่ารัก' },
  { q: 'c16_loud', en: 'When the world gets loud, you {a}. That is real wisdom.', th: 'เวลาโลกวุ่นวาย คุณจะ {a} นั่นคือความฉลาดที่แท้จริง' },
  { q: 'c16_smell', en: 'To you, home smells like {a}.', th: 'สำหรับคุณ บ้านมีกลิ่นเหมือน {a}' },
  { q: 'c15_allowed', en: 'This year, you are allowed to {a}.', th: 'ปีนี้ คุณอนุญาตให้ตัวเอง {a}' },
  { q: 'c09_rule', en: 'In your perfect world, {a}.', th: 'ในโลกที่สมบูรณ์แบบของคุณ {a}' },
  { q: 'c17_dessert', en: 'If you were a dessert: {a}.', th: 'ถ้าคุณเป็นของหวาน: {a}' },
  { q: 'c06_role', en: 'In your circle of friends, you are the {a}.', th: 'ในกลุ่มเพื่อน คุณคือ{a}', option: true },
  { q: 'c12_owl', en: 'At heart, you are a {a}.', th: 'ลึก ๆ แล้ว คุณคือ{a}', option: true },
  { q: 'c03_drink', en: 'Your quiet-afternoon drink: {a}.', th: 'เครื่องดื่มยามบ่ายของคุณ: {a}', option: true },
  { q: 'c09_genre', en: 'If your life were a movie right now, it would be {a}.', th: 'ถ้าชีวิตตอนนี้เป็นหนัง มันคือ{a}', option: true },
  { q: 'c13_room', en: 'Your room says you are {a}.', th: 'ห้องของคุณบอกว่าคุณเป็นคน{a}', option: true },
  { q: 'c20_song', en: 'Your life so far sounds like {a}.', th: 'ชีวิตที่ผ่านมาของคุณฟังดูเหมือน{a}', option: true },
];

function buildInsights(answers: Record<string, Answer>): L[] {
  const out: L[] = [];
  for (const ins of INSIGHTS) {
    const q = Q_BY_ID[ins.q]; const a = answers[ins.q];
    if (!q || a === undefined) continue;
    const enA = answerText(q, a, 'en'), thA = answerText(q, a, 'th');
    if (!enA) continue;
    const enText = ins.option ? lower(enA).replace(/[.]$/, '') : enA.trim().replace(/[.!]$/, '');
    let en = ins.en.replace('{a}', enText);
    en = en.charAt(0).toUpperCase() + en.slice(1);
    out.push({ en, th: ins.th.replace('{a}', thA.trim()) });
  }
  return out.slice(0, 7);
}
