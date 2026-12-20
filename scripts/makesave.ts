import { ALL_QUESTIONS, CHAPTERS } from '../src/content/chapters';
import { freshState } from '../src/engine/store';
import { SCENE_ORDER } from '../src/scenes';
const s: any = freshState('en'); s.langChosen = true;
const texts: Record<string, string> = { c01_dream: 'a baker with a tiny bakery', c01_surprise: 'that I travel alone now', c02_smallwin: 'I finally cleaned my desk', c03_comfort: 'rice soup', c05_keep: 'the night we watched fireworks from the roof', c06_changed: 'my grandma', c06_safe: 'my best friend', c08_proud: 'I never give up on the people I love', c07_nothing: 'open a little bookshop by the sea', c20_never: 'how much I care about people', c03_talk: 'old films and plants', c16_loud: 'put on rain sounds and make tea', c18_guess: 'love heavy metal', c15_allowed: 'rest without feeling guilty' };
ALL_QUESTIONS.forEach((q, i) => {
  const o = q.options;
  switch (q.kind) {
    case 'multi': case 'memory': s.answers[q.id] = o!.filter((_, k) => (k + i) % 3 === 0).slice(0, q.max ?? 2).map(x => x.id); break;
    case 'rank': s.answers[q.id] = o!.map(x => x.id); break;
    case 'slider': s.answers[q.id] = (i * 37) % 100; break;
    case 'text': case 'sentence': case 'letter': s.answers[q.id] = texts[q.id] ?? 'a small honest answer'; break;
    default: s.answers[q.id] = o![(i * 7) % o!.length].id;
  }
});
CHAPTERS.forEach(c => { s.chapters[c.id] = { started: true, done: true, step: 0 }; s.flowers.push(c.flower); });
s.visitedScenes = SCENE_ORDER.slice(0, 21); s.fragments = ['window', 'kidroom', 'cafe', 'lake', 'forest', 'beach', 'attic', 'desk', 'garden', 'cabin'];
s.activities = { fiveLoves: { items: ['tea', 'my cat', 'rainy days', '', ''], done: true }, pixelHome: { pixels: Array(256).fill('').map((_, k) => (k % 16 > 3 && k % 16 < 12 && k > 100) ? '#ff9e7a' : (k > 60 && k < 100 && Math.abs((k % 16) - 8) < (k - 60) / 16 + 2) ? '#e85d75' : ''), done: true },
  bouquet: { picks: ['dandelion', 'jasmine', 'sunflower', 'daisy', 'lotus'], wrap: '#f6c6d3', done: true }, imaginaryWorld: { name: 'Mellowmere', terrain: 'islands', sky: 'aurora', beings: ['whales', 'cats'], rule: 2, custom: '', done: true },
  fictionalWeather: { pick: 'starfall', done: true }, soundtrack: { mood: 'lofi', tempo: 1, layers: { melody: true, chords: true, bass: true, drums: true, sparkle: true, rain: false }, name: 'Song for slow Sundays', theme: true, done: true } };
process.stdout.write(JSON.stringify(s));
