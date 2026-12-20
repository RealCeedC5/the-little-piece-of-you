import type { Chapter, Question, Step } from '../types';
import { t } from './dsl';
import { PART1 } from './questions/part1';
import { PART2 } from './questions/part2';
import { PART3 } from './questions/part3';
import { PART4 } from './questions/part4';
import { NARR_BY_ID } from './narratives';

export const QUESTIONS_BY_CHAPTER: Record<string, Question[]> = { ...PART1, ...PART2, ...PART3, ...PART4 };
export const ALL_QUESTIONS: Question[] = Object.values(QUESTIONS_BY_CHAPTER).flat();
export const Q_BY_ID: Record<string, Question> = Object.fromEntries(ALL_QUESTIONS.map(q => [q.id, q]));

export const CHAPTERS: Chapter[] = [
  { id: 'ch01', num: 1, scene: 'kidroom', music: 'nostalgic', ambience: ['birds', 'clock'], flower: 'dandelion', activity: 'letterYounger',
    title: t('Little Me', 'ตัวฉันตอนเด็ก'), subtitle: t('A childhood bedroom', 'ห้องนอนวัยเด็ก') },
  { id: 'ch02', num: 2, scene: 'balcony', music: 'acoustic', ambience: ['city', 'birds'], flower: 'morningglory', activity: 'soundtrack',
    title: t('The Present', 'ปัจจุบัน'), subtitle: t('A balcony in the morning', 'ระเบียงยามเช้า') },
  { id: 'ch03', num: 3, scene: 'cafe', music: 'lofi', ambience: ['cafe'], flower: 'sweetpea', activity: 'fiveLoves',
    title: t('Things I Love', 'สิ่งที่ฉันรัก'), subtitle: t('A cozy café', 'คาเฟ่แสนอบอุ่น') },
  { id: 'ch04', num: 4, scene: 'rainstreet', music: 'rainy', ambience: ['rain'], flower: 'bluebell',
    title: t('Hidden Feelings', 'ความรู้สึกที่ซ่อนอยู่'), subtitle: t('A rainy street at night', 'ถนนยามค่ำคืนที่ฝนตก') },
  { id: 'ch05', num: 5, scene: 'attic', music: 'nostalgic', ambience: ['clock'], flower: 'forgetmenot', activity: 'scrapbook',
    title: t('My Memories', 'ความทรงจำของฉัน'), subtitle: t('A room full of old photographs', 'ห้องที่เต็มไปด้วยรูปถ่ายเก่า') },
  { id: 'ch06', num: 6, scene: 'lanterns', music: 'hopeful', ambience: ['river', 'crickets'], flower: 'jasmine',
    title: t('People', 'ผู้คน'), subtitle: t('Lanterns on the river', 'แสงไฟลอยบนสายน้ำ') },
  { id: 'ch07', num: 7, scene: 'rooftop', music: 'dreamy', ambience: ['city', 'wind'], flower: 'moonflower', activity: 'dreamRoom',
    title: t('My Dreams', 'ความฝันของฉัน'), subtitle: t('A rooftop under the stars', 'ดาดฟ้าใต้แสงดาว') },
  { id: 'ch08', num: 8, scene: 'mountain', music: 'hopeful', ambience: ['wind'], flower: 'sunflower', activity: 'peacefulDay',
    title: t('Self Appreciation', 'ชื่นชมตัวเอง'), subtitle: t('A mountain above the clouds', 'ภูเขาเหนือทะเลเมฆ') },
  { id: 'ch09', num: 9, scene: 'skyisland', music: 'magical', ambience: ['wind'], flower: 'snapdragon', activity: 'imaginaryWorld',
    title: t('What If', 'ถ้าเกิดว่า'), subtitle: t('Islands floating in the sky', 'หมู่เกาะลอยฟ้า') },
  { id: 'ch10', num: 10, scene: 'lighthouse', music: 'hopeful', ambience: ['waves', 'wind'], flower: 'daffodil', activity: 'letterFuture',
    title: t('My Future', 'อนาคตของฉัน'), subtitle: t('A lighthouse at dawn', 'ประภาคารยามรุ่งสาง') },
  { id: 'ch11', num: 11, scene: 'desk', music: 'nostalgic', ambience: ['fire', 'clock'], flower: 'violet',
    title: t('Letters', 'จดหมาย'), subtitle: t('A candlelit writing desk', 'โต๊ะเขียนหนังสือใต้แสงเทียน') },
  { id: 'ch12', num: 12, scene: 'flowerfield', music: 'acoustic', ambience: ['birds', 'wind'], flower: 'daisy', activity: 'smileJar',
    title: t('Little Happiness', 'ความสุขเล็ก ๆ'), subtitle: t('A field of flowers', 'ทุ่งดอกไม้') },
  { id: 'ch13', num: 13, scene: 'bookstore', music: 'lofi', ambience: ['rain', 'clock'], flower: 'cornflower', activity: 'personalObjects',
    title: t('My World', 'โลกของฉัน'), subtitle: t('A small bookstore', 'ร้านหนังสือเล็ก ๆ') },
  { id: 'ch14', num: 14, scene: 'beach', music: 'ambient', ambience: ['waves'], flower: 'statice',
    title: t('The Things I Never Said', 'สิ่งที่ฉันไม่เคยพูด'), subtitle: t('A beach at sunset', 'ชายหาดยามอาทิตย์อัสดง') },
  { id: 'ch15', num: 15, scene: 'garden', music: 'acoustic', ambience: ['birds'], flower: 'crocus', activity: 'garden',
    title: t('A New Beginning', 'การเริ่มต้นใหม่'), subtitle: t('A garden in the morning', 'สวนยามเช้า') },
  { id: 'ch16', num: 16, scene: 'cabin', music: 'ambient', ambience: ['fire', 'wind'], flower: 'chamomile', activity: 'pixelHome',
    title: t('My Safe Place', 'ที่ปลอดภัยของฉัน'), subtitle: t('A cozy cabin in the snow', 'กระท่อมอบอุ่นกลางหิมะ') },
  { id: 'ch17', num: 17, scene: 'forest', music: 'magical', ambience: ['crickets'], flower: 'foxglove', activity: 'fictionalWeather',
    title: t('If I Were...', 'ถ้าฉันเป็น...'), subtitle: t('A forest full of fireflies', 'ป่าที่เต็มไปด้วยหิ่งห้อย') },
  { id: 'ch18', num: 18, scene: 'lake', music: 'dreamy', ambience: ['crickets', 'wind'], flower: 'primrose',
    title: t('The Other Side of Me', 'อีกด้านของฉัน'), subtitle: t('A still lake under the moon', 'ทะเลสาบนิ่งใต้แสงจันทร์') },
  { id: 'ch19', num: 19, scene: 'station', music: 'hopeful', ambience: ['train', 'birds'], flower: 'cosmos', activity: 'bucketList',
    title: t('Someday', 'สักวันหนึ่ง'), subtitle: t('A train station at sunset', 'สถานีรถไฟยามเย็น') },
  { id: 'ch20', num: 20, scene: 'starhill', music: 'magical', ambience: ['crickets', 'wind'], flower: 'lotus',
    title: t('Just Being Me', 'แค่เป็นตัวฉัน'), subtitle: t('A hill under the stars', 'เนินเขาใต้ท้องฟ้าเต็มดาว') },
];

export const CH_BY_ID: Record<string, Chapter> = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

/**
 * Build a chapter's flow from its data: intro → questions → interlude → questions →
 * scene transition → questions → optional activity → closing.
 * Chapters may override with an explicit `steps` array.
 */
export function chapterSteps(ch: Chapter): Step[] {
  if (ch.steps) return ch.steps;
  const qs = QUESTIONS_BY_CHAPTER[ch.id] ?? [];
  const steps: Step[] = [];
  const has = (k: string) => !!NARR_BY_ID[`${ch.id}.${k}`];
  if (has('intro')) steps.push({ t: 'narr', id: `${ch.id}.intro` });
  const a = Math.ceil(qs.length * 0.34), b = Math.ceil(qs.length * 0.67);
  qs.forEach((q, i) => {
    if (i === a && has('inter')) steps.push({ t: 'narr', id: `${ch.id}.inter` });
    if (i === b && has('trans')) steps.push({ t: 'trans', id: `${ch.id}.trans` });
    steps.push({ t: 'q', id: q.id });
  });
  if (ch.activity) steps.push({ t: 'activity', id: ch.activity });
  if (has('close')) steps.push({ t: 'narr', id: `${ch.id}.close` });
  return steps;
}
