import { ALL_QUESTIONS, CHAPTERS, QUESTIONS_BY_CHAPTER, chapterSteps } from '../src/content/chapters';
import { NARRATIVES } from '../src/content/narratives';
import { RESULT_SETS, ARCHETYPES, ANIMALS, FLOWERS, COLORS, WEATHERS, SEASONS } from '../src/content/results';
import { COLLECT_FLOWERS, ACHIEVEMENTS, FRAGMENT_MESSAGES } from '../src/content/collectibles';
import { ACTIVITIES } from '../src/content/activities';
import { en } from '../src/i18n/en';
import { th } from '../src/i18n/th';
import { computeResult } from '../src/engine/scoring';
import { buildLetters } from '../src/engine/letter';

const errs: string[] = [];
const ids = new Set<string>();
for (const q of ALL_QUESTIONS) {
  if (ids.has(q.id)) errs.push('dup question ' + q.id); ids.add(q.id);
  if (!q.prompt.en || !q.prompt.th) errs.push('missing prompt lang ' + q.id);
  const oids = new Set<string>();
  for (const o of q.options ?? []) {
    if (oids.has(o.id)) errs.push(`dup option ${q.id}.${o.id}`); oids.add(o.id);
    if (!o.label.en || !o.label.th) errs.push(`missing label ${q.id}.${o.id}`);
    for (const [cat, id] of Object.entries(o.pick ?? {})) if (!(RESULT_SETS as any)[cat].some((r: any) => r.id === id)) errs.push(`bad pick ${q.id}.${o.id} ${cat}:${id}`);
  }
  if (['choice','dilemma','multi','image','color','rank','memory','scenario','object'].includes(q.kind) && !(q.options?.length)) errs.push('no options ' + q.id);
  if (q.kind === 'dilemma' && q.options!.length !== 2) errs.push('dilemma needs 2 ' + q.id);
  if (q.kind === 'slider' && !q.slider) errs.push('slider cfg ' + q.id);
  if (q.kind === 'scenario' && !q.scenario) errs.push('scenario text ' + q.id);
}
const kinds: Record<string, number> = {}; ALL_QUESTIONS.forEach(q => kinds[q.kind] = (kinds[q.kind] ?? 0) + 1);
for (const c of CHAPTERS) {
  if (!COLLECT_FLOWERS.some(f => f.id === c.flower)) errs.push('flower ' + c.id);
  if (c.activity && !ACTIVITIES.some(a => a.id === c.activity)) errs.push('activity ' + c.id);
  const st = chapterSteps(c);
  if (!st.some(s => s.t === 'trans')) errs.push('no transition ' + c.id);
  if (!FRAGMENT_MESSAGES[c.scene]) errs.push('no fragment msg ' + c.scene);
}
for (const k of Object.keys(en)) if (!(th as any)[k]) errs.push('th missing ' + k);
const narrLines = NARRATIVES.reduce((a, n) => a + n.lines.length, 0);
for (const n of NARRATIVES) for (const l of n.lines) if (!l.en || !l.th) errs.push('narr lang ' + n.id);

// simulate a full random playthrough
const answers: Record<string, any> = {};
for (const q of ALL_QUESTIONS) {
  const o = q.options;
  switch (q.kind) {
    case 'multi': case 'memory': answers[q.id] = o!.slice(0, q.max ?? 2).map(x => x.id); break;
    case 'rank': answers[q.id] = [...o!].reverse().map(x => x.id); break;
    case 'slider': answers[q.id] = 80; break;
    case 'text': case 'sentence': case 'letter': answers[q.id] = 'sample answer for ' + q.id; break;
    default: answers[q.id] = o![Math.floor(o!.length / 2)].id;
  }
}
const r = computeResult(answers, { fiveLoves: { items: ['tea', 'cats', '', '', ''] } });
const L = buildLetters(answers, r);
const empty = computeResult({}, {});
console.log(JSON.stringify({
  chapters: CHAPTERS.length, questions: ALL_QUESTIONS.length,
  perChapter: Object.fromEntries(Object.entries(QUESTIONS_BY_CHAPTER).map(([k, v]) => [k, v.length])),
  kinds, narratives: NARRATIVES.length, narrativeLines: narrLines,
  results: { animals: ANIMALS.length, flowers: FLOWERS.length, colors: COLORS.length, weathers: WEATHERS.length, seasons: SEASONS.length, archetypes: ARCHETYPES.length },
  activities: ACTIVITIES.length, achievements: ACHIEVEMENTS.length,
  sample: { arch: r.archetypes.map(a => a.id), animal: r.animal.id, flower: r.flower.id, color: r.color.id, season: r.season.id, insights: r.insights.length, favorites: r.favorites.length },
  emptyArch: empty.archetypes[0].id,
  letterLen: { en: L.en.length, th: L.th.length },
}, null, 1));
console.log('\n--- EN letter ---\n' + L.en.slice(0, 1800));
console.log('\n--- TH letter (start) ---\n' + L.th.slice(0, 900));
if (errs.length) { console.log('\nERRORS:\n' + errs.join('\n')); process.exit(1); } else console.log('\nNo content errors.');
