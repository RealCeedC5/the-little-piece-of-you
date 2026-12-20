import type { Answer, L, Lang } from '../types';
import { ALL_QUESTIONS, Q_BY_ID } from '../content/chapters';
import { SEASONS } from '../content/results';
import type { ResultData } from './scoring';

/**
 * Builds the personal closing letter in both languages from the player's real answers.
 * Free-text answers are quoted as written; option answers are woven into sentences.
 */

type Get = (key: string) => Answer | undefined;

const joinList = (items: string[], lang: Lang) => {
  if (items.length <= 1) return items[0] ?? '';
  const last = items[items.length - 1];
  if (lang === 'th') return `${items.slice(0, -1).join(' ')} และ${last}`;
  const head = items.slice(0, -1).join(', ');
  return `${head}${items.length > 2 ? ',' : ''} and ${last}`;
};
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const clean = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/[.。]+$/, '');
const short = (s: string, n = 140) => { const c = clean(s); return c.length > n ? c.slice(0, n - 1) + '…' : c; };

const STRENGTH_WORDS: Record<string, L> = {
  kind: { en: 'kind', th: 'ใจดี' }, trying: { en: 'still trying', th: 'ยังคงพยายาม' },
  funny: { en: 'funny', th: 'ตลก' }, notice: { en: 'someone who notices small things', th: 'คนที่สังเกตเรื่องเล็ก ๆ' },
  honest: { en: 'honest', th: 'ซื่อตรง' }, creative: { en: 'creative', th: 'มีความคิดสร้างสรรค์' },
  listener: { en: 'a good listener', th: 'ผู้ฟังที่ดี' }, curious: { en: 'curious', th: 'ช่างสงสัย' },
  reliable: { en: 'reliable', th: 'พึ่งพาได้' }, brave: { en: 'brave in small ways', th: 'กล้าหาญในแบบเล็ก ๆ' },
  patient: { en: 'patient', th: 'อดทน' }, welcome: { en: 'someone who makes people feel welcome', th: 'คนที่ทำให้คนอื่นรู้สึกเป็นที่ต้อนรับ' },
};

function optLabel(key: string, a: Answer | undefined, lang: Lang): string | undefined {
  const q = ALL_QUESTIONS.find(x => x.letterKey === key);
  if (!q || typeof a !== 'string') return;
  return q.options?.find(o => o.id === a)?.label[lang];
}
function multiLabels(key: string, a: Answer | undefined, lang: Lang, max = 4): string[] {
  const q = ALL_QUESTIONS.find(x => x.letterKey === key);
  if (!q || !Array.isArray(a)) return [];
  return a.slice(0, max).map(id => q.options?.find(o => o.id === id)?.label[lang]).filter(Boolean) as string[];
}

export function buildLetter(answers: Record<string, Answer>, r: ResultData, lang: Lang): string {
  const byKey: Record<string, Answer> = {};
  for (const q of ALL_QUESTIONS) if (q.letterKey && answers[q.id] !== undefined) byKey[q.letterKey] = answers[q.id];
  const get: Get = k => byKey[k];
  const txt = (k: string) => { const v = get(k); return typeof v === 'string' && v.trim() ? short(v) : ''; };
  const T = lang === 'th';
  const P: string[] = [];

  P.push(T ? 'ถึง คุณ,' : 'Dear you,');

  // Opening
  P.push(T
    ? 'บางทีคุณอาจยังไม่ได้หาคำตอบให้ทุกเรื่อง\nบางทียังมีที่ที่อยากไป สิ่งที่อยากเรียนรู้ และตัวคุณในเวอร์ชันที่ยังไม่เคยได้พบ'
    : "Maybe you haven't figured everything out yet.\nMaybe there are still places you want to visit, things you want to learn, and versions of yourself you haven't met.");

  // Childhood
  {
    const dream = txt('childDream'), surprise = txt('youngerSurprise');
    const five = optLabel('childFiveMinutes', get('childFiveMinutes'), lang);
    const s: string[] = [];
    if (dream) s.push(T ? `ครั้งหนึ่ง ตัวคุณที่ตัวเล็กกว่านี้เคยอยากเป็น "${dream}"` : `Once, a smaller you wanted to be "${dream}."`);
    if (surprise) s.push(T ? `ถ้าเขาได้เห็นคุณตอนนี้ เขาคงประหลาดใจกับเรื่องนี้: "${surprise}"` : `If they could see you now, they might be surprised by this: "${surprise}."`);
    if (dream || surprise) s.push(T ? 'แต่ฉันคิดว่าเขาคงภูมิใจในตัวคุณมาก' : 'I think they would be proud of you.');
    if (five) s.push(T ? `และถ้าวันหนึ่งได้ห้านาทีนั้นกลับมาจริง ๆ ฉันหวังว่าคุณจะได้${five}` : `And if you ever get those five minutes back, I hope you ${lower(five)}.`);
    if (s.length) P.push(s.join(T ? ' ' : ' '));
  }

  // Present
  {
    const win = txt('presentSmallWin');
    const seasonId = typeof get('presentSeason') === 'string' ? get('presentSeason') as string : '';
    const season = SEASONS.find(x => x.id === seasonId);
    const s: string[] = [];
    if (win) s.push(T ? `คุณเล่าให้ฟังถึงเรื่องที่แอบดีใจกับตัวเองเงียบ ๆ ว่า "${win}" เรื่องนั้นนับนะ นับจริง ๆ` : `You told me about something you're quietly glad about: "${win}." That counts. It really does.`);
    if (season) s.push(T ? `ตอนนี้ชีวิตของคุณเหมือน${season.name.th} และทุกฤดูก็มีความงามในแบบของมันเอง` : `Right now your life feels like ${season.name.en.toLowerCase()}, and every season has its own kind of beauty.`);
    if (s.length) P.push(s.join(' '));
  }

  // Loves
  {
    const favs = r.favorites.slice(0, 4).map(f => typeof f === 'string' ? f : (T ? f.th : lower(f.en)));
    const food = txt('comfortFood');
    const s: string[] = [];
    if (favs.length) s.push(T ? `ฉันสังเกตเห็นสิ่งเล็ก ๆ ที่คุณรัก ทั้ง ${joinList(favs, lang)} เก็บมันไว้ให้ดีนะ มันอาจเล็ก แต่มันเป็นของคุณ` : `I noticed the little things you love: ${joinList(favs, lang)}. Hold on to them. They are small, but they are yours.`);
    if (food) s.push(T ? `และในวันที่ยาก ก็ยังมี "${food}" รออยู่เสมอ` : `And on the hard days, there is always ${food}.`);
    if (s.length) P.push(s.join(' '));
  }

  // Memories
  {
    const mem = txt('favMemory') || txt('ordinaryMoment');
    if (mem) P.push(T
      ? `คุณบอกว่าความทรงจำที่อยากเก็บไว้คือ "${mem}" มันน่าอัศจรรย์นะ ที่ชีวิตของคุณมีช่วงเวลาแบบนั้นอยู่แล้ว`
      : `You said one memory you'd keep is "${mem}." Isn't it something, that your life already holds a moment like that?`);
  }

  // People
  {
    const people = [txt('importantPerson'), txt('safePerson')].filter(Boolean);
    const uniq = [...new Set(people)];
    if (uniq.length) P.push(T
      ? `และยังมีผู้คนที่ถักทออยู่ในเรื่องราวของคุณ อย่าง ${joinList(uniq.map(p => `"${p}"`), lang)} คุณเองก็เป็นส่วนหนึ่งในเรื่องราวของพวกเขาเช่นกัน`
      : `There are people woven into your story, like ${joinList(uniq.map(p => `"${p}"`), lang)}. You have been part of their stories, too.`);
  }

  // Pride & strengths
  {
    const proud = txt('proud'), hard = txt('gotThrough');
    const picks = Array.isArray(get('strengthPicks')) ? (get('strengthPicks') as string[]) : [];
    const words = picks.slice(0, 3).map(id => STRENGTH_WORDS[id]?.[lang]).filter(Boolean) as string[];
    const kind = get('selfKindness');
    const s: string[] = [];
    if (proud) s.push(T ? `คุณบอกฉันถึงเรื่องที่แอบภูมิใจว่า "${proud}" พูดมันออกมาดัง ๆ บ่อยกว่านี้ก็ได้นะ` : `You told me something you're secretly proud of: "${proud}." You're allowed to say it out loud more often.`);
    if (words.length) s.push(T ? `แม้ในวันที่แย่ คุณก็ยังเป็นคน${joinList(words, lang)}` : `Even on your bad days, you are ${joinList(words, lang)}.`);
    if (hard) s.push(T ? `และคุณผ่าน "${hard}" มาได้ อย่าลืมเรื่องนั้นนะ` : `And you got through "${hard}." Please don't forget that.`);
    if (typeof kind === 'number') {
      if (kind < 40) s.push(T ? 'ฉันรู้ว่าบางครั้งคุณก็เข้มงวดกับตัวเอง ลองอยู่ข้างตัวเองให้มากขึ้นอีกนิดนะ แบบเดียวกับที่คุณอยู่ข้างเพื่อน' : 'I know you can be hard on yourself. Try being on your own side a little more, the way you would be for a friend.');
      else if (kind > 60) s.push(T ? 'ฉันดีใจที่คุณกำลังเรียนรู้ที่จะอยู่ข้างตัวเอง' : "I'm glad you're learning to be on your own side.");
    }
    if (!s.length) s.push(T ? `ฉันเห็นว่าในตัวคุณมี${r.strengths[0].th.replace(/^คุณ/, '')}` : `Here is something I noticed: ${lower(r.strengths[0].en)}`);
    P.push(s.join(' '));
  }

  // Dreams
  {
    const dream = txt('dream');
    const some = multiLabels('someday', get('someday'), lang, 3).map(x => T ? x : lower(x));
    const fin = txt('finally');
    const s: string[] = [];
    if (dream) s.push(T ? `คุณฝันว่าอยาก "${dream}"` : `You dream of this: "${dream}."`);
    if (some.length) s.push(T ? `สักวันหนึ่ง คุณอยาก${joinList(some, lang)}` : `Someday you want to ${joinList(some, lang)}.`);
    else if (fin) s.push(T ? `สักวันหนึ่ง คุณจะได้ "${fin}" ในที่สุด` : `Someday you'll finally ${fin}.`);
    if (s.length) { s.push(T ? 'ไม่มีความฝันไหนมีวันหมดอายุ' : 'None of it has an expiry date.'); P.push(s.join(' ')); }
  }

  // Gentle acknowledgment of the quieter answers (never quoted)
  if (ALL_QUESTIONS.some(q => q.deep && answers[q.id] !== undefined)) {
    P.push(T ? 'ขอบคุณที่ซื่อตรงกับความรู้สึกที่เงียบงันด้วย ความรู้สึกเหล่านั้นได้รับการต้อนรับที่นี่ และคุณก็เช่นกัน'
             : 'Thank you for being honest about the quieter feelings, too. They are welcome here, and so are you.');
  }

  // Never change
  {
    const never = txt('hopeNeverChange');
    if (never) P.push(T ? `คุณหวังว่าสิ่งนี้จะไม่มีวันเปลี่ยนไป: "${never}" ฉันก็หวังแบบนั้นเหมือนกัน` : `You hope this never changes about you: "${never}." I hope so too.`);
  }

  // Closing (from the heart of the game)
  P.push(T
    ? 'แต่ลองมองดูสิ่งเล็ก ๆ ทั้งหมดที่ทำให้คุณเป็นคุณ\nความทรงจำที่คุณรัก ผู้คนที่คุณห่วงใย ความฝันที่คุณยังไม่ยอมแพ้ และเรื่องเล็ก ๆ ที่ทำให้คุณยิ้มได้'
    : 'But look at all the little things that make you who you are.\nYour favorite memories, the people you care about, the dreams you haven\'t given up on, and the little things that make you smile.');
  P.push(T ? 'คุณไม่จำเป็นต้องกลายเป็นคนพิเศษ ถึงจะสมควรภูมิใจในตัวเอง' : "You don't have to become extraordinary to deserve being proud of yourself.");
  P.push(T ? 'ฉันหวังว่าคุณจะจำเรื่องนี้ไว้นะ' : 'I hope you remember that.');
  P.push(T ? 'ด้วยรัก\nจากโลกใบเล็กที่ได้รู้จักคุณ' : 'With love,\nthe little world that got to know you');
  P.push(T ? `ป.ล. ดาวของคุณเป็นสี${r.color.name.th} และมันสวยมากเลย` : `P.S. Your star is ${r.color.name.en}, and it's lovely.`);

  return P.join('\n\n');
}

export const buildLetters = (answers: Record<string, Answer>, r: ResultData) =>
  ({ en: buildLetter(answers, r, 'en'), th: buildLetter(answers, r, 'th') });

/** Collect every letter the player wrote: letter questions + letter activities. */
export function collectLetters(answers: Record<string, Answer>, activities: Record<string, any>) {
  const out: { id: string; to: L; body: string; from: L; meta?: string }[] = [];
  for (const q of ALL_QUESTIONS) {
    if (q.kind !== 'letter') continue;
    const a = answers[q.id];
    if (typeof a === 'string' && a.trim()) out.push({ id: q.id, to: q.letterTo ?? { en: '', th: '' }, body: a, from: q.prompt });
  }
  const y = activities.letterYounger; if (y?.body?.trim()) out.push({ id: 'letterYounger', to: { en: 'Dear little me,', th: 'ถึง ตัวฉันตอนเด็ก,' }, body: y.body, from: { en: 'A Letter to Little Me', th: 'จดหมายถึงตัวฉันตอนเด็ก' } });
  const f = activities.letterFuture; if (f?.body?.trim()) out.push({ id: 'letterFuture', to: { en: 'Dear future me,', th: 'ถึง ตัวฉันในอนาคต,' }, body: f.body, from: { en: 'A Letter to Future Me', th: 'จดหมายถึงตัวฉันในอนาคต' }, meta: f.openOn });
  return out;
}

export { Q_BY_ID };
