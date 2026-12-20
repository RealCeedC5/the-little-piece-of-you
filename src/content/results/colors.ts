import type { ResultItem } from '../../types';
import { t } from '../dsl';

export const COLORS: ResultItem[] = [
  { id: 'peach', color: '#ffc8a8', traits: { warm: 3, gentle: 1, playful: 1 },
    name: t('Peach Sunset', 'พีชยามเย็น'), desc: t('The soft warmth of the last light before evening.', 'ความอบอุ่นนุ่มนวลของแสงสุดท้ายก่อนค่ำ') },
  { id: 'lavendermist', color: '#c9b8f0', traits: { dreamy: 2, calm: 2, gentle: 1 },
    name: t('Lavender Mist', 'หมอกลาเวนเดอร์'), desc: t('A dreamy, quiet color that makes the world feel slower.', 'สีที่ฝันละมุนและเงียบสงบ ทำให้โลกหมุนช้าลง') },
  { id: 'mint', color: '#b6ecd4', traits: { hopeful: 2, playful: 1, free: 1 },
    name: t('Mint Breeze', 'สายลมมินต์'), desc: t('Fresh starts and cool, clear air.', 'การเริ่มต้นใหม่ และอากาศเย็นสดชื่น') },
  { id: 'sky', color: '#a8d8ff', traits: { free: 3, hopeful: 1, calm: 1 },
    name: t('Open Sky', 'ฟ้ากว้าง'), desc: t('Room to breathe, room to wander.', 'มีพื้นที่ให้หายใจ และพื้นที่ให้ออกเดินทาง') },
  { id: 'butter', color: '#ffe89a', traits: { playful: 3, hopeful: 1, warm: 1 },
    name: t('Butter Yellow', 'เหลืองเนยสด'), desc: t('A sunny kitchen on a slow morning.', 'ห้องครัวที่มีแดดส่องในเช้าที่ไม่ต้องรีบ') },
  { id: 'rose', color: '#ffb3c6', traits: { warm: 2, gentle: 2, dreamy: 1 },
    name: t('Rose Quartz', 'โรสควอตซ์'), desc: t('Tenderness, kept close to the heart.', 'ความอ่อนโยนที่เก็บไว้ใกล้หัวใจ') },
  { id: 'sage', color: '#b5c9a1', traits: { steady: 2, calm: 2, gentle: 1 },
    name: t('Sage Green', 'เขียวเสจ'), desc: t('Grounded, patient, and growing quietly.', 'หนักแน่น อดทน และเติบโตอย่างเงียบ ๆ') },
  { id: 'midnight', color: '#3d4a8a', traits: { dreamy: 2, curious: 1, calm: 1, nostalgic: 1 },
    name: t('Midnight Blue', 'น้ำเงินเที่ยงคืน'), desc: t('Deep thoughts and late-night honesty.', 'ความคิดลึกซึ้ง และความจริงใจยามดึก') },
  { id: 'coral', color: '#ff8c7a', traits: { brave: 2, playful: 2, warm: 1 },
    name: t('Coral Glow', 'ปะการังเรืองแสง'), desc: t('Bright courage with a warm heart.', 'ความกล้าที่สดใส พร้อมหัวใจที่อบอุ่น') },
  { id: 'lilac', color: '#e0b8f0', traits: { creative: 2, dreamy: 2 },
    name: t('Lilac Dream', 'ไลแลคแห่งความฝัน'), desc: t('Imagination in full bloom.', 'จินตนาการที่เบ่งบานเต็มที่') },
  { id: 'honey', color: '#f4b860', traits: { warm: 2, nostalgic: 2, steady: 1 },
    name: t('Honey Amber', 'อำพันน้ำผึ้ง'), desc: t('Old photographs and golden afternoons.', 'รูปถ่ายเก่า ๆ และยามบ่ายสีทอง') },
  { id: 'seafoam', color: '#9fe3d6', traits: { calm: 2, free: 2, hopeful: 1 },
    name: t('Seafoam', 'ฟองคลื่น'), desc: t('The calm that comes after a wave.', 'ความสงบที่ตามมาหลังคลื่นซัดผ่าน') },
  { id: 'dustyrose', color: '#d9a5a8', traits: { nostalgic: 2, gentle: 2 },
    name: t('Dusty Rose', 'กุหลาบหม่น'), desc: t('Pressed flowers inside a book you love.', 'ดอกไม้ทับแห้งในหนังสือเล่มโปรด') },
  { id: 'silver', color: '#d8dcea', traits: { curious: 2, dreamy: 1, steady: 1, calm: 1 },
    name: t('Starlight Silver', 'เงินแสงดาว'), desc: t('Quiet brilliance that shines best in the dark.', 'ความเฉลียวฉลาดเงียบ ๆ ที่ส่องสว่างที่สุดในความมืด') },
  { id: 'moss', color: '#7f9c6b', traits: { steady: 2, curious: 1, free: 1, calm: 1 },
    name: t('Forest Moss', 'มอสส์ในป่า'), desc: t('Soft ground beneath ancient trees.', 'พื้นดินนุ่ม ๆ ใต้ต้นไม้เก่าแก่') },
];

export const colorHex = (id: string) => COLORS.find(c => c.id === id)?.color ?? '#ffffff';
