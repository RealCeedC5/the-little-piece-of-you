import type { Activity, L } from '../types';
import { t } from './dsl';

export const ACTIVITIES: Activity[] = [
  { id: 'letterYounger', icon: 'letter', chapter: 'ch01', title: t('A Letter to Little Me', 'จดหมายถึงตัวฉันตอนเด็ก'), desc: t('Write to the child you used to be.', 'เขียนถึงเด็กคนที่คุณเคยเป็น') },
  { id: 'soundtrack', icon: 'music', chapter: 'ch02', title: t('My Soundtrack', 'เพลงประกอบชีวิตของฉัน'), desc: t('Compose the theme music of your life right now.', 'แต่งเพลงธีมสำหรับชีวิตคุณในตอนนี้') },
  { id: 'fiveLoves', icon: 'heart', chapter: 'ch03', title: t('Five Things I Love', 'ห้าสิ่งที่ฉันรัก'), desc: t('Fill five little hearts.', 'เติมหัวใจดวงเล็กให้ครบห้าดวง') },
  { id: 'scrapbook', icon: 'camera', chapter: 'ch05', title: t('Memory Scrapbook', 'สมุดภาพความทรงจำ'), desc: t('Pin polaroids of moments you want to keep.', 'แปะโพลารอยด์ของช่วงเวลาที่อยากเก็บไว้') },
  { id: 'dreamRoom', icon: 'bed', chapter: 'ch07', title: t('My Dream Bedroom', 'ห้องนอนในฝัน'), desc: t('Decorate a room exactly the way you want.', 'ตกแต่งห้องให้เป็นแบบที่คุณต้องการทุกอย่าง') },
  { id: 'peacefulDay', icon: 'sun', chapter: 'ch08', title: t('One Peaceful Day', 'หนึ่งวันแห่งความสงบ'), desc: t('You earned a day off. Where would you spend it?', 'คุณสมควรได้วันหยุด คุณจะใช้มันที่ไหน'), },
  { id: 'imaginaryWorld', icon: 'planet', chapter: 'ch09', title: t('My Imaginary World', 'โลกในจินตนาการของฉัน'), desc: t('Build a tiny world with its own sky and rules.', 'สร้างโลกใบจิ๋วที่มีท้องฟ้าและกฎเป็นของตัวเอง') },
  { id: 'letterFuture', icon: 'telescope', chapter: 'ch10', title: t('A Letter to Future Me', 'จดหมายถึงตัวฉันในอนาคต'), desc: t('Seal a letter for the person you are becoming.', 'ผนึกจดหมายถึงคนที่คุณกำลังจะเป็น') },
  { id: 'smileJar', icon: 'jar', chapter: 'ch12', title: t('A Jar of Smiles', 'โหลแห่งรอยยิ้ม'), desc: t('Fill a jar with things that make you smile.', 'เติมโหลให้เต็มไปด้วยสิ่งที่ทำให้คุณยิ้ม') },
  { id: 'personalObjects', icon: 'box', chapter: 'ch13', title: t('A Box of Me', 'กล่องแห่งตัวฉัน'), desc: t('Choose three objects that represent you.', 'เลือกสิ่งของสามชิ้นที่เป็นตัวแทนของคุณ') },
  { id: 'garden', icon: 'sprout', chapter: 'ch15', title: t('My Little Garden', 'สวนเล็ก ๆ ของฉัน'), desc: t('Plant seeds, water them, watch them bloom.', 'ปลูกเมล็ด รดน้ำ แล้วดูมันเบ่งบาน') },
  { id: 'pixelHome', icon: 'house', chapter: 'ch16', title: t('A Little Pixel Home', 'บ้านพิกเซลหลังน้อย'), desc: t('Paint your own tiny home, pixel by pixel.', 'วาดบ้านหลังจิ๋วของคุณเอง ทีละพิกเซล') },
  { id: 'fictionalWeather', icon: 'rainbow', chapter: 'ch17', title: t('Favorite Fictional Weather', 'สภาพอากาศในจินตนาการ'), desc: t('Pick a weather that only exists in dreams.', 'เลือกสภาพอากาศที่มีอยู่แค่ในความฝัน') },
  { id: 'bucketList', icon: 'memo', chapter: 'ch19', title: t('My Someday List', 'ลิสต์สักวันหนึ่งของฉัน'), desc: t('A bucket list for the things you want to do.', 'บักเก็ตลิสต์สำหรับสิ่งที่คุณอยากทำ') },
  { id: 'bouquet', icon: 'bouquet', chapter: 'ch20', title: t('A Bouquet for Me', 'ช่อดอกไม้ให้ตัวเอง'), desc: t('Arrange the flowers you collected into a bouquet.', 'จัดดอกไม้ที่สะสมมาให้เป็นช่อ') },
];
export const ACT_BY_ID: Record<string, Activity> = Object.fromEntries(ACTIVITIES.map(a => [a.id, a]));

// ───────── Activity content ─────────

export interface Item { id: string; icon: string; label: L; note?: L; color?: string }
const i = (id: string, icon: string, en: string, th: string, note?: L, color?: string): Item => ({ id, icon, label: t(en, th), note, color });

export const ROOM_WALLS = ['#f7d6c4', '#d8e7d0', '#d6d8f5', '#f5e6b8', '#f2c9d7', '#cfe8ee', '#3c3f6b', '#eae4dc'];
export const ROOM_FLOORS = ['#b58663', '#d9b991', '#8c6b5d', '#c9c3d6', '#7a8f6e'];
export const ROOM_ITEMS: Item[] = [
  i('bed', 'bed', 'Bed', 'เตียง'), i('sofa', 'sofa', 'Sofa', 'โซฟา'), i('plant', 'plant', 'Plant', 'ต้นไม้'),
  i('lamp', 'bulb', 'Lamp', 'โคมไฟ'), i('books', 'books', 'Books', 'หนังสือ'), i('art', 'palette', 'Painting', 'ภาพวาด'),
  i('window', 'window', 'Window', 'หน้าต่าง'), i('teddy', 'bear', 'Teddy', 'ตุ๊กตาหมี'), i('cat', 'cat', 'Cat', 'แมว'),
  i('guitar', 'guitar', 'Guitar', 'กีตาร์'), i('desk', 'tv', 'Desk', 'โต๊ะคอม'), i('candle', 'candle', 'Candle', 'เทียน'),
  i('game', 'gamepad', 'Games', 'เครื่องเล่นเกม'), i('lantern', 'lantern', 'Lantern', 'โคมไฟกระดาษ'), i('mirror', 'mirror', 'Mirror', 'กระจก'),
  i('fish', 'fish', 'Fish tank', 'ตู้ปลา'), i('stars', 'sparkle', 'Fairy lights', 'ไฟประดับ'), i('dog', 'dog', 'Dog', 'หมา'),
];

export const SEEDS: Item[] = [
  i('tulip', 'tulip', 'Tulip', 'ทิวลิป'), i('sunflower', 'sunflower', 'Sunflower', 'ทานตะวัน'), i('rose', 'rose', 'Rose', 'กุหลาบ'),
  i('daisy', 'daisy', 'Daisy', 'เดซี่'), i('herb', 'herb', 'Herbs', 'สมุนไพร'), i('strawberry', 'strawberry', 'Strawberry', 'สตรอว์เบอร์รี'),
  i('mushroom', 'mushroom', 'Mushroom', 'เห็ด'), i('cactus', 'cactus', 'Cactus', 'กระบองเพชร'), i('tomato', 'apple', 'Tomato', 'มะเขือเทศ'),
  i('blossom', 'sakura', 'Blossom', 'ซากุระ'),
];

export const PERSONAL_OBJECTS: Item[] = [
  i('key', 'key', 'An old key', 'กุญแจเก่า', t('You open doors for yourself and others.', 'คุณเปิดประตูให้ทั้งตัวเองและคนอื่น')),
  i('compass', 'compass', 'A compass', 'เข็มทิศ', t('You always find your way back.', 'คุณหาทางกลับมาได้เสมอ')),
  i('mug', 'mug', 'A favorite mug', 'แก้วใบโปรด', t('You find comfort in small rituals.', 'คุณพบความสบายใจในกิจวัตรเล็ก ๆ')),
  i('notebook', 'notebook', 'A notebook', 'สมุดบันทึก', t('Your head is full of ideas worth keeping.', 'หัวของคุณเต็มไปด้วยไอเดียที่ควรค่าแก่การเก็บไว้')),
  i('shell', 'shell', 'A seashell', 'เปลือกหอย', t('You carry calm places inside you.', 'คุณพกสถานที่อันสงบไว้ในใจ')),
  i('lantern', 'lantern', 'A lantern', 'โคมไฟ', t('You light the way for people you love.', 'คุณส่องทางให้คนที่คุณรัก')),
  i('camera', 'camera', 'A camera', 'กล้องถ่ายรูป', t('You notice beautiful moments.', 'คุณสังเกตเห็นช่วงเวลาที่สวยงาม')),
  i('headphones', 'headphones', 'Headphones', 'หูฟัง', t('Music is how you feel things.', 'ดนตรีคือวิธีที่คุณรับรู้ความรู้สึก')),
  i('plant', 'plant', 'A small plant', 'ต้นไม้เล็ก ๆ', t('You grow slowly and steadily.', 'คุณเติบโตอย่างช้า ๆ และมั่นคง')),
  i('dice', 'dice', 'A die', 'ลูกเต๋า', t('You are open to chance and play.', 'คุณเปิดรับโอกาสและความสนุก')),
  i('teddy', 'bear', 'A teddy bear', 'ตุ๊กตาหมี', t('Your heart stays soft.', 'หัวใจของคุณยังคงอ่อนโยน')),
  i('map', 'map', 'A folded map', 'แผนที่พับ', t('Adventure is never far from your mind.', 'การผจญภัยไม่เคยห่างจากความคิดของคุณ')),
  i('paintbrush', 'brush', 'A paintbrush', 'พู่กัน', t('You add color wherever you go.', 'คุณเติมสีสันทุกที่ที่ไป')),
  i('umbrella', 'umbrella', 'An umbrella', 'ร่ม', t('You shelter others in the rain.', 'คุณเป็นที่หลบฝนให้คนอื่น')),
  i('letter', 'letter', 'A letter', 'จดหมาย', t('Words matter deeply to you.', 'ถ้อยคำมีความหมายลึกซึ้งสำหรับคุณ')),
  i('star', 'star', 'A paper star', 'ดาวกระดาษ', t('You still make wishes, and that is brave.', 'คุณยังคงอธิษฐาน และนั่นคือความกล้า')),
];

export const WORLD_TERRAINS: Item[] = [
  i('meadow', 'wheat', 'Rolling meadows', 'ทุ่งหญ้าเนินลอน', undefined, '#8fc97a'),
  i('islands', 'beach', 'Ocean islands', 'หมู่เกาะกลางทะเล', undefined, '#5fb7d4'),
  i('snow', 'mountain', 'Snowy peaks', 'ยอดเขาหิมะ', undefined, '#e8eef7'),
  i('dunes', 'desert', 'Golden dunes', 'เนินทรายสีทอง', undefined, '#e8c27a'),
  i('candy', 'candy', 'Candy hills', 'เนินเขาลูกกวาด', undefined, '#f4a7c8'),
  i('crystal', 'gem', 'Crystal caves', 'ถ้ำคริสตัล', undefined, '#9b8cf0'),
];
export const WORLD_SKIES: Item[] = [
  i('day', 'sun', 'Clear day', 'ฟ้าใสยามกลางวัน', undefined, '#9fd4ff'),
  i('sunset', 'sunset', 'Endless sunset', 'อาทิตย์อัสดงไม่รู้จบ', undefined, '#ffab8a'),
  i('stars', 'galaxy', 'Starry night', 'ค่ำคืนเต็มไปด้วยดาว', undefined, '#1f2350'),
  i('aurora', 'sparkle', 'Aurora', 'แสงออโรรา', undefined, '#1b3a4b'),
  i('twomoons', 'moon', 'Two moons', 'จันทร์สองดวง', undefined, '#3a2f63'),
  i('pink', 'cloud', 'Pink clouds', 'เมฆสีชมพู', undefined, '#ffd1e3'),
];
export const WORLD_BEINGS: Item[] = [
  i('cats', 'cat', 'Cats', 'แมว'), i('dragons', 'dragon', 'Gentle dragons', 'มังกรใจดี'), i('whales', 'whale', 'Sky whales', 'วาฬลอยฟ้า'),
  i('robots', 'robot', 'Friendly robots', 'หุ่นยนต์ใจดี'), i('fairies', 'fairy', 'Fairies', 'นางฟ้าตัวจิ๋ว'), i('foxes', 'fox', 'Foxes', 'จิ้งจอก'),
  i('mushrooms', 'mushroom', 'Walking mushrooms', 'เห็ดเดินได้'), i('birds', 'bird', 'Singing birds', 'นกร้องเพลง'), i('ghosts', 'ghost', 'Shy ghosts', 'ผีขี้อาย'),
  i('people', 'people', 'Kind villagers', 'ชาวบ้านใจดี'),
];
export const WORLD_RULES: L[] = [
  t('Everyone gets an afternoon nap.', 'ทุกคนได้งีบตอนบ่าย'),
  t('It only rains at night, softly.', 'ฝนตกเฉพาะตอนกลางคืนเบา ๆ'),
  t('Nobody is ever in a hurry.', 'ไม่มีใครต้องรีบร้อน'),
  t('Every door leads somewhere surprising.', 'ทุกประตูพาไปที่ที่น่าประหลาดใจ'),
  t('Kindness makes flowers grow.', 'ความใจดีทำให้ดอกไม้เติบโต'),
  t('Wishes are spoken to the wind and always heard.', 'คำอธิษฐานพูดกับสายลม และมีคนได้ยินเสมอ'),
];

export const PEACEFUL_PLACES: (Item & { scene: string })[] = [
  { ...i('beach', 'beach', 'A quiet beach', 'ชายหาดเงียบสงบ'), scene: 'beach' },
  { ...i('forest', 'pine', 'A forest path', 'ทางเดินในป่า'), scene: 'forest' },
  { ...i('cabin', 'mountain', 'A snowy cabin', 'กระท่อมกลางหิมะ'), scene: 'cabin' },
  { ...i('cafe', 'mug', 'A little café', 'คาเฟ่เล็ก ๆ'), scene: 'cafe' },
  { ...i('field', 'daisy', 'A flower field', 'ทุ่งดอกไม้'), scene: 'flowerfield' },
  { ...i('books', 'books', 'A bookstore', 'ร้านหนังสือ'), scene: 'bookstore' },
  { ...i('lake', 'moon', 'A moonlit lake', 'ทะเลสาบใต้แสงจันทร์'), scene: 'lake' },
  { ...i('mountain', 'mountain', 'A mountaintop', 'ยอดเขา'), scene: 'mountain' },
];
export const DAY_PARTS: { id: 'morning' | 'afternoon' | 'evening'; label: L; options: Item[] }[] = [
  { id: 'morning', label: t('Morning', 'ช่วงเช้า'), options: [
    i('sleep', 'sleepy', 'Sleep in', 'นอนตื่นสาย'), i('walk', 'runner', 'A slow walk', 'เดินเล่นช้า ๆ'),
    i('breakfast', 'bread', 'A long breakfast', 'อาหารเช้ามื้อยาว'), i('stretch', 'meditate', 'Gentle stretching', 'ยืดเส้นยืดสายเบา ๆ')] },
  { id: 'afternoon', label: t('Afternoon', 'ช่วงบ่าย'), options: [
    i('read', 'book', 'Read for hours', 'อ่านหนังสือเป็นชั่วโมง'), i('nap', 'zzz', 'A nap', 'งีบหลับ'),
    i('create', 'palette', 'Make something', 'สร้างสรรค์อะไรสักอย่าง'), i('explore', 'compass', 'Wander around', 'เดินสำรวจไปเรื่อย ๆ')] },
  { id: 'evening', label: t('Evening', 'ช่วงเย็น'), options: [
    i('sunset', 'sunset', 'Watch the sunset', 'ดูพระอาทิตย์ตก'), i('dinner', 'bowl', 'Dinner with someone', 'กินข้าวเย็นกับใครสักคน'),
    i('music', 'music', 'Music and candles', 'ฟังเพลงจุดเทียน'), i('stars', 'galaxy', 'Count the stars', 'นับดาว')] },
];

export const FICTIONAL_WEATHERS: (Item & { fx: string; desc: L })[] = [
  { ...i('petals', 'sakura', 'Raining petals', 'ฝนกลีบดอกไม้'), fx: 'petals', desc: t('Soft pink petals fall instead of rain. Umbrellas are optional.', 'กลีบดอกไม้สีชมพูโปรยลงมาแทนเม็ดฝน จะกางร่มหรือไม่ก็ได้') },
  { ...i('warmsnow', 'snow', 'Warm snow', 'หิมะอุ่น'), fx: 'snow', desc: t('Snow that feels like a cozy blanket and never melts your mood.', 'หิมะที่อุ่นเหมือนผ้าห่ม และไม่เคยทำให้อารมณ์ละลาย') },
  { ...i('starfall', 'sparkle', 'Starfall', 'ฝนดาว'), fx: 'stars', desc: t('Tiny stars drift down and land like glitter on your shoulders.', 'ดาวดวงจิ๋วลอยลงมาเกาะบนไหล่เหมือนกากเพชร') },
  { ...i('bubbles', 'bubble', 'Bubble showers', 'ฝนฟองสบู่'), fx: 'bubbles', desc: t('Rainbow bubbles float up from the ground and pop into giggles.', 'ฟองสบู่สีรุ้งลอยขึ้นจากพื้น แล้วแตกเป็นเสียงหัวเราะคิกคัก') },
  { ...i('lanternwind', 'lantern', 'Lantern wind', 'ลมโคมไฟ'), fx: 'lanterns', desc: t('A warm breeze carries little glowing lanterns across the sky.', 'สายลมอุ่นพาโคมไฟดวงน้อยลอยข้ามท้องฟ้า') },
  { ...i('aurorafog', 'galaxy', 'Aurora fog', 'หมอกออโรรา'), fx: 'aurora', desc: t('A low, glowing fog in shifting colors that hums quietly.', 'หมอกเรืองแสงเปลี่ยนสีไปมา ลอยต่ำ ๆ และส่งเสียงฮัมแผ่วเบา') },
  { ...i('rainbowdrizzle', 'rainbow', 'Rainbow drizzle', 'ฝนปรอยสีรุ้ง'), fx: 'rainbow', desc: t('Each raindrop is a different color. Puddles look like paint.', 'เม็ดฝนแต่ละเม็ดมีสีไม่ซ้ำกัน แอ่งน้ำดูเหมือนจานสี') },
  { ...i('fireflymist', 'sparkle', 'Firefly mist', 'หมอกหิ่งห้อย'), fx: 'fireflies', desc: t('A gentle mist full of slow, golden fireflies.', 'หมอกบาง ๆ ที่เต็มไปด้วยหิ่งห้อยสีทองบินช้า ๆ') },
];

export const BUCKET_SUGGESTIONS: L[] = [
  t('Watch a sunrise from a mountain', 'ดูพระอาทิตย์ขึ้นจากยอดเขา'),
  t('Learn to bake bread', 'หัดอบขนมปัง'),
  t('Take a solo trip', 'เที่ยวคนเดียวสักครั้ง'),
  t('Plant a tree', 'ปลูกต้นไม้สักต้น'),
  t('Write a letter to my future kids or future self', 'เขียนจดหมายถึงลูกหรือตัวเองในอนาคต'),
  t('Swim in the sea at night', 'ว่ายน้ำทะเลตอนกลางคืน'),
  t('See a whale', 'ได้เห็นวาฬ'),
  t('Learn to play one song on piano', 'เล่นเปียโนได้สักเพลง'),
  t('Have a picnic under cherry blossoms', 'ปิกนิกใต้ต้นซากุระ'),
  t('Go stargazing far from the city', 'ไปดูดาวไกล ๆ จากเมือง'),
  t('Make something with my hands and give it away', 'ทำของสักชิ้นด้วยมือแล้วมอบให้ใคร'),
  t('Say yes to something that scares me a little', 'ตอบตกลงกับเรื่องที่ทำให้กลัวนิด ๆ'),
];

export const SMILE_SUGGESTIONS: L[] = [
  t('dogs that smile', 'หมาที่ยิ้มได้'), t('warm socks from the dryer', 'ถุงเท้าอุ่น ๆ จากเครื่องอบผ้า'),
  t('the first sip of coffee', 'จิบแรกของกาแฟ'), t('inside jokes', 'มุกที่รู้กันแค่ในกลุ่ม'),
  t('rain while I am indoors', 'ฝนตกตอนที่อยู่ในบ้าน'), t('a kid waving at me', 'เด็กโบกมือให้'),
  t('an empty bus seat by the window', 'ที่นั่งริมหน้าต่างบนรถเมล์ว่าง'), t('the smell of a new book', 'กลิ่นหนังสือใหม่'),
];

export const LOVE_SUGGESTIONS: L[] = [
  t('my morning coffee', 'กาแฟยามเช้า'), t('my family', 'ครอบครัว'), t('rainy days', 'วันฝนตก'),
  t('the ocean', 'ทะเล'), t('late-night talks', 'คุยกันยามดึก'), t('my cat', 'แมวของฉัน'),
  t('old songs', 'เพลงเก่า ๆ'), t('street food', 'อาหารริมทาง'), t('drawing', 'การวาดรูป'),
];

export const SCRAP_STICKERS = ['sakura', 'star', 'moon', 'sun', 'cake', 'balloon', 'cat', 'dog', 'wave', 'cake', 'gradcap', 'beach', 'music', 'bowl', 'bike', 'letter', 'xmastree', 'rain', 'plane', 'lantern'];
export const SCRAP_FRAMES = ['#fff8ec', '#ffe1e8', '#e2f0ff', '#e8f6e2', '#f2e8ff', '#fff2c6'];

export const PIXEL_PALETTE = [
  '#2b2238', '#5a4a6b', '#9a8bb0', '#f4efe6', '#ffffff',
  '#e85d75', '#ff9e7a', '#ffd166', '#a7d46f', '#4e9a6b',
  '#7fd1e8', '#4f7ccf', '#b58cf0', '#f7a8c4', '#b07850', '#6b4a3a',
];

export const WRAP_COLORS = ['#f7e3c8', '#f6c6d3', '#cfe3f7', '#d9f0d0', '#e6d8f7', '#2f3463'];
