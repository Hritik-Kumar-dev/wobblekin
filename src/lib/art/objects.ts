import { C, add } from '../characters.ts';
import type { Drawing } from '../types.ts';

const thing = (id: string, name: string, tags: string, draw: Drawing) => add('Objects', id, name, tags, draw);

thing('rocket', 'Rocket', 'launch space startup ship', (p) => {
  p.move('flicker', 100, 152, () => { p.b('84,152 74,180 88,176 100,198 112,176 126,180 116,152', C.orange); p.pb('92,154 90,170 100,184 110,170 108,154', C.yellow); });
  p.b('66,104 38,132 40,164 70,144', C.red); p.b('134,104 162,132 160,164 130,144', C.red);
  p.b('100,2! 130,36 138,84 130,146 70,146 62,84 70,36', C.white); p.b('100,2! 128,34 132,48 68,48 72,34', C.red); p.o(100, 80, 19, 19, C.sky); p.l('72,130 128,130', 1);
});
thing('computer', 'Computer', 'desktop screen retro tech app', (p) => {
  p.b('30,24! 170,24! 172,142! 28,142!', C.cream); p.box(44, 38, 112, 76, C.dark); p.b('62,142! 138,142! 146,164! 54,164!', C.cream); p.b('22,164! 178,164! 186,186! 14,186!', C.cream);
  p.mir(() => p.move('blink', 80, 68, () => p.po(80, 68, 6, 8, C.lime))); p.l('82,88 100,97 118,88', 1.2, C.lime); p.move('glow', 140, 128, () => p.l('126,128 154,128', 1.3)); p.dot(46, 128, 4); p.l('36,175 120,175', 0.9);
});
thing('envelope', 'Letter', 'mail email message newsletter contact', (p) => {
  p.box(20, 50, 160, 108, C.white); p.b('20,50! 180,50! 100,118!', C.cream); p.l('20,156 76,100', 0.9); p.l('180,156 124,100', 0.9); p.move('pulse', 100, 94, () => p.b('100,106 86,92 92,80 100,87! 108,80 114,92', C.red));
});
thing('gift', 'Gift', 'present birthday box reward', (p) => {
  p.box(34, 84, 132, 100, C.hot); p.box(24, 60, 152, 30, C.hot); p.box(88, 60, 24, 124, C.yellow); p.move('swing', 100, 60, () => p.b('100,60! 70,58 48,40 58,18 82,26', C.yellow)); p.move('swing', 100, 60, () => p.b('100,60! 130,58 152,40 142,18 118,26', C.yellow), { delay: -1.3 });
});
thing('globe', 'Globe', 'world earth travel web international', (p) => {
  p.o(100, 100, 82, 82, C.sky); p.pb('46,48 78,30 98,42 88,64 98,78 78,98 60,88 40,92 30,74', C.green); p.pb('108,92 140,84 166,104 156,138 130,162 116,140 118,118', C.green); p.pb('120,34 146,42 158,60 136,64', C.green); p.pb('50,124 72,122 78,144 62,152', C.green);
});
thing('coin', 'Coin', 'money price pay finance dollar', (p) => {
  p.o(106, 104, 80, 82, C.orange); p.o(96, 98, 80, 82, C.yellow); p.ring(96, 98, 62, 64, 0.8); p.l('120,76 104,66 80,72 78,90 96,98 116,106 116,124 94,132 72,122', 2.4); p.l('97,54 97,144', 1.8);
});
thing('chart', 'Bar chart', 'growth data analytics numbers finance', (p) => {
  p.box(28, 120, 32, 60, C.sky); p.box(70, 90, 32, 90, C.yellow); p.move('squish', 128, 180, () => p.box(112, 56, 32, 124, C.hot)); p.l('16,182 184,182', 1.3); p.l('24,96 62,64 92,70 152,18', 1.5); p.l('128,18 154,16! 154,42', 1.5);
});
thing('window', 'Browser window', 'website app interface web design', (p) => {
  p.box(14, 30, 172, 140, C.white); p.box(14, 30, 172, 28, C.dark); p.glint(30, 44, 5); p.glint(46, 44, 5); p.glint(62, 44, 5);
  p.move('glow', 61, 97, () => p.box(28, 72, 66, 50, C.yellow)); p.l('108,78 168,78', 1.3); p.l('108,94 156,94', 1); p.l('108,108 164,108', 1); p.box(28, 134, 40, 22, C.hot); p.l('82,145 164,145', 1);
});
thing('coffee', 'Coffee', 'cup mug drink break cafe', (p) => {
  p.move('rise', 72, 26, () => p.l('74,46 66,32 78,20 70,6', 1.4), { m: 12 }); p.move('rise', 102, 26, () => p.l('104,46 96,32 108,20 100,6', 1.4), { m: 12, delay: -1.4 }); p.b('136,82 170,78 180,104 162,130 130,134 134,116 152,110 156,96 138,98', C.white);
  p.b('34,62! 142,62! 136,140 118,166 58,166 40,140', C.white); p.po(88, 68, 48, 8, C.brown); p.eyes(88, 104, 16, 6); p.smile(88, 114, 8); p.blush(88, 118, 30, 7); p.b('22,168 156,168 144,182 34,182', C.sky);
});
thing('bulb', 'Bright idea', 'lightbulb idea lamp think', (p) => {
  p.move('twinkle', 100, 60, () => { p.l('100,2 100,-12', 1.4); p.l('32,30 20,20', 1.4); p.l('168,30 180,20', 1.4); p.l('14,86 -2,88', 1.4); p.l('186,86 202,88', 1.4); });
  p.b('76,140 70,120 42,96 38,60 62,28 100,18 138,28 162,60 158,96 130,120 124,140', C.yellow); p.b('74,140! 126,140! 124,168 112,182 88,182 76,168', C.grey); p.l('77,154 123,154', 1); p.eyes(100, 78, 20, 6.5); p.smile(100, 90, 11); p.blush(100, 94, 36, 8, C.orange);
});
thing('camera', 'Camera', 'photo picture snap travel', (p) => {
  p.b('66,56! 78,34! 122,34! 134,56!', C.dark); p.b('24,56! 176,56! 180,156! 20,156!', C.red); p.box(20, 82, 160, 44, C.dark, true); p.o(100, 106, 42, 42, C.white); p.o(100, 106, 27, 27, C.navy); p.move('twinkle', 110, 96, () => p.glint(110, 96, 7)); p.o(154, 69, 7, 6, C.yellow);
});
thing('headphones', 'Headphones', 'music audio listen podcast', (p) => {
  p.l('38,116 40,66 70,30 100,22 130,30 160,66 162,116', 4, C.dark); p.b('24,108 42,96 60,104 62,154 46,168 26,158', C.hot); p.b('176,108 158,96 140,104 138,154 154,168 174,158', C.hot); p.l('88,122 88,96! 114,90 114,116', 1.4); p.dot(83, 124, 7, 5); p.dot(109, 118, 7, 5);
});
thing('planet', 'Planet', 'space orbit saturn ring', (p) => {
  p.at(100, 100, -22, 1, () => p.ring(0, 0, 92, 22, 2.4));
  p.o(100, 100, 56, 56, C.orange); p.pb('48,82 84,88 124,78 150,78 154,94 120,98 84,106 47,98', C.yellow); p.po(118, 134, 14, 7, C.yellow, -12); p.po(82, 62, 10, 6, C.yellow, -12);
  p.at(100, 100, -22, 1, () => p.l('-90,4 -58,17 0,22 58,17 90,4', 2.4));
});
thing('plant', 'House plant', 'leaf pot green home office', (p) => {
  p.b('100,126! 70,96 66,50 78,10! 104,46 110,92', C.green); p.move('swing', 100, 126, () => p.b('96,128! 56,118 26,86 18,50! 60,66 88,98', C.teal)); p.move('swing', 100, 126, () => p.b('104,128! 142,120 172,90 182,52! 142,66 114,96', C.lime), { delay: -1.3 }); p.l('80,30 92,78 99,120', 0.8); p.l('34,66 70,96 96,124', 0.8); p.l('168,68 132,96 106,124', 0.8);
  p.b('58,122! 142,122! 134,186! 66,186!', C.orange); p.eyes(100, 148, 16, 5.5); p.smile(100, 157, 7); p.blush(100, 160, 27, 6, C.red);
});
thing('paper-plane', 'Paper plane', 'send message fly launch email', (p) => {
  p.b('10,88! 190,18! 122,176! 88,118!', C.white); p.b('88,118! 190,18! 92,162!', C.pale); p.l('88,118 190,18', 1); p.move('drift', 34, 160, () => p.l('60,150 40,166 24,158 8,172', 1), { m: 6 });
});
thing('trophy', 'Trophy', 'win award prize success', (p) => {
  p.l('52,40 22,38 24,72 60,92', 2.4); p.l('148,40 178,38 176,72 140,92', 2.4); p.b('48,18! 152,18! 146,82 118,112 82,112 54,82', C.yellow); p.box(90, 110, 20, 34, C.yellow); p.b('60,144! 140,144! 146,180! 54,180!', C.dark); p.eyes(100, 52, 18, 6); p.smile(100, 64, 9); p.blush(100, 66, 34, 7, C.orange);
});
thing('moon', 'Sleepy moon', 'night dream sleep sky dark', (p) => {
  p.b('112,6! 60,14 20,60 18,116 52,168 110,186 164,162 184,122! 140,134 98,112 86,66', C.yellow); p.shut(48, 104, 9); p.shut(80, 120, 9); p.smile(56, 130, 8); p.blush(40, 124, 0, 8, C.orange); p.move('twinkle', 151, 52, () => p.b('150,30! 156,46 172,50! 158,58 156,74! 146,60 130,60! 144,48', C.white));
});
thing('magnifier', 'Magnifying glass', 'search find look zoom', (p) => {
  p.limb('126,126 178,178', 26, C.orange); p.o(82, 82, 66, 66, C.dark); p.o(82, 82, 50, 50, C.sky); p.eyes(82, 78, 17, 6.5); p.smile(82, 90, 9); p.blush(82, 94, 30, 7); p.pb('46,66 58,48 74,42 60,58', C.white);
});
thing('big-heart', 'Heart', 'love like favourite charity health', (p) => {
  p.b('100,182! 38,128 14,78 34,32 74,26 100,54! 126,26 166,32 186,78 162,128', C.red); p.eyes(100, 86, 22, 7); p.laugh(100, 100, 12, 14); p.blush(100, 104, 40, 9, C.hot); p.pb('38,64 48,46 64,42 54,58', C.white);
});
thing('bolt', 'Lightning', 'fast energy power electric speed', (p) => {
  p.b('118,4! 40,110! 88,112! 70,196! 162,78! 110,78!', C.yellow); p.eyes(100, 92, 14, 5); p.smile(100, 101, 7);
});
thing('flower', 'Flower', 'garden spring bloom nature', (p) => {
  p.l('100,110 104,150 98,194', 2, C.green); p.move('swing', 102, 166, () => p.b('102,164! 126,136 160,136! 142,166', C.green)); p.b('100,176! 78,150 46,152! 62,178', C.green);
  p.move('spin', 100, 70, () => { for (let i = 0; i < 7; i++) p.at(100, 70, i * 51.4, 1, () => p.o(0, -42, 19, 25, C.pink)); }); p.o(100, 70, 30, 29, C.yellow); p.eyes(100, 67, 11, 4.5); p.smile(100, 75, 6);
});
thing('cursor', 'Cursor', 'click pointer arrow mouse web', (p) => { p.b('46,14! 164,112! 112,120! 142,178! 114,192! 84,132! 46,170!', C.white); });
thing('chat', 'Speech bubble', 'message talk support comment', (p) => {
  p.b('20,84 34,38 100,20 166,38 182,84 166,130 110,146 66,186! 70,142 34,130', C.sky); p.eyes(100, 78, 24, 7); p.laugh(100, 92, 13, 14); p.blush(100, 98, 42, 9);
});
thing('pencil', 'Pencil', 'write draw design edit create', (p) => {
  p.at(100, 100, 45, 1, () => { p.b('-20,-60! 20,-60! 20,62! 0,104! -20,62!', C.yellow); p.pb('-18,64! 18,64! 0,102!', C.cream); p.bd('-7,88! 7,88! 0,104!'); p.box(-20, -76, 40, 18, C.grey); p.b('-20,-76! 20,-76! 18,-100 0,-106 -18,-100', C.pink); p.l('-7,-54 -7,58', 0.8); p.l('8,-54 8,58', 0.8); });
});
