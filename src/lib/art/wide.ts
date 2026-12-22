import { C, CHARACTERS, add } from '../characters.ts';
import type { Box } from '../geometry.ts';
import { standingMotion } from '../motion.ts';
import { measure } from '../pen.ts';
import type { Pen } from '../types.ts';

/**
 * Wide drawings for the big places on a page. The space around them is empty, so they sit on any
 * background, and the ground runs off both sides so they can span the full width.
 */
type Stand = (who: string, x: number, foot: number, height: number, rot?: number) => void;
const boxes = new Map<string, Box>();
const wide = (group: string, id: string, name: string, tags: string, w: number, h: number, draw: (p: Pen, stand: Stand) => unknown) =>
  add(group, id, name, tags, (p) => {
    // stand a drawing from the library on its feet: centre x, where the feet go, how tall
    const stand: Stand = (who, x, foot, height, rot = 0) => {
      const c = CHARACTERS.find((k) => k.id === who)!;
      const d = c.draw;
      const b = boxes.get(who) ?? measure(d);
      boxes.set(who, b);
      const [cx, tall] = [(b.x0 + b.x1) / 2, b.y1 - b.y0];
      p.at(x, foot, rot, height / tall, () => p.at(-cx, -b.y1, 0, 1, () => p.move(standingMotion(c), cx, b.y1, () => d(p), { m: tall * 0.024, delay: -(x % 40) / 10, who })));
    };
    return draw(p, stand);
  }, w, h);

const GRASS = '#7cc98a';
const MEADOW = '#b9dfa0';
const SOIL = '#4a2f2a';
const SEA = '#2a5fc4';
const SHALLOW = '#69b4ee';
const SAND = '#f3d79b';

const tuft = (p: Pen, x: number, y: number, s = 1) => p.move('swing', x, y, () => p.l(`${x - 9 * s},${y} ${x - 11 * s},${y - 13 * s}! ${x - 2 * s},${y - 1} ${x},${y - 19 * s}! ${x + 3 * s},${y - 1} ${x + 12 * s},${y - 12 * s}! ${x + 9 * s},${y}`, 0.9), { delay: -(x % 26) / 10 });
const puffs = (p: Pen, list: [x: number, y: number, r: number][], fill: string) => { for (const [x, y, r] of list) p.move('squish', x, y, () => p.puff(x, y, r, r * 0.82, 7, fill), { delay: -(x % 19) / 10 }); };

/* ── Heroes ── */

wide('Hero scenes', 'hero-town', 'Hillside', 'people hills summer community town outdoors', 1200, 560, (p, stand) => {
  p.b('-40,360! 120,290 330,330 560,300 800,350 1010,286 1240,330! 1240,620! -40,620!', MEADOW);
  stand('pine', 40, 340, 190); stand('windmill', 300, 338, 262); stand('tree', 640, 338, 220); stand('house', 872, 346, 176); stand('pine', 1010, 314, 150); stand('pine', 1128, 328, 220);
  p.b('-40,470! 140,416 380,440 620,410 860,452 1080,418 1240,440! 1240,620! -40,620!', GRASS);
  for (const [x, y] of [[270, 470], [585, 446], [930, 480], [1170, 470]]) tuft(p, x, y);
  stand('explorer', 158, 566, 300); stand('cyclist', 432, 530, 290); stand('dog', 604, 536, 128); stand('reader', 762, 540, 258); stand('cat', 906, 538, 112); stand('guitarist', 1056, 546, 280);
});

wide('Hero scenes', 'hero-big-friend', 'Big friend', 'monster giant friendly huge fluffy welcome', 1200, 600, (p, stand) => {
  p.b('330,250 262,176 268,84 300,58 330,128 398,196', C.cream); p.b('870,250 938,176 932,84 900,58 870,128 802,196', C.cream);
  p.star(600, 610, 470, 432, 46, C.purple);
  p.po(600, 660, 300, 190, C.lilac);
  for (const [x, y] of [[300, 330], [352, 290], [880, 320], [840, 276], [560, 196], [640, 190]]) p.l(`${x - 14},${y - 8} ${x},${y + 10} ${x + 14},${y - 8}`, 1.2);
  p.move('blink', 600, 334, () => { p.o(470, 330, 92, 96, C.white); p.o(730, 330, 92, 96, C.white); p.dot(492, 340, 44, 48); p.dot(708, 340, 44, 48); p.glint(508, 320, 15); p.glint(724, 320, 15); p.glint(480, 362, 7); p.glint(696, 362, 7); });
  p.move('float', 600, 205, () => { p.l('392,212 450,196 500,214', 3); p.l('700,214 750,196 808,212', 3); }, { m: 6 });
  p.b('470,452! 600,468 730,452! 704,542 600,572 496,542', '#8c2743'); p.po(600, 540, 62, 26, '#ff8fa6'); p.b('520,457! 548,461! 535,492!', C.white); p.b('652,461! 680,457! 665,492!', C.white);
  p.blush(600, 440, 236, 40);
  // hands over the edge, with company
  p.limb('96,640 120,520 210,508', 128, C.purple, 118); p.limb('1104,640 1080,520 990,508', 128, C.purple, 118);
  for (const x of [176, 214, 250]) p.l(`${x},528 ${x + 2},562`, 1.6); for (const x of [950, 986, 1024]) p.l(`${x},528 ${x - 2},562`, 1.6);
  stand('maker', 176, 462, 206); stand('bunny', 1040, 460, 170); stand('robin', 602, 176, 76); stand('chick', 400, 186, 70); stand('cat', 818, 196, 112);
});

wide('Hero scenes', 'hero-table', 'Everyone at the table', 'team work office meeting startup laptop collaborate', 1200, 520, (p, stand) => {
  p.b('410,30! 790,30! 790,214! 410,214!', C.white); p.l('436,184 500,140! 560,158! 640,92! 764,62', 2.4, C.blue); for (const [x, y] of [[500, 140], [560, 158], [640, 92]]) p.o(x, y, 8, 8, C.yellow);
  p.l('446,62 520,62', 1.4); p.l('446,82 494,82', 1.4);
  p.l('180,0 180,74', 1.2); p.b('132,122! 156,74 204,74 228,122!', C.yellow); p.l('1010,0 1010,56', 1.2); p.b('962,104! 986,56 1034,56 1058,104!', C.yellow);
  stand('greeter', 200, 428, 270); stand('painter', 452, 428, 290); stand('stargazer', 706, 428, 270); stand('thinker', 976, 426, 268);
  p.b('-30,404! 1230,404! 1230,440! -30,440!', C.tan); p.box(70, 440, 34, 120, C.brown); p.box(1096, 440, 34, 120, C.brown);
  stand('computer', 330, 408, 118); stand('coffee', 590, 408, 64); stand('plant', 1140, 408, 150); stand('sleepy-cat', 828, 408, 82); stand('dog', 600, 522, 96);
});

wide('Hero scenes', 'hero-launch', 'Launch day', 'rocket startup launch space ship release', 1200, 620, (p, stand) => {
  for (const [x, y, r] of [[120, 90, 12], [300, 180, 8], [420, 60, 9], [820, 80, 11], [990, 210, 8], [1100, 70, 12], [220, 300, 7]]) p.move('twinkle', x, y, () => p.star(x, y, r, r * 0.42, 4, C.yellow), { delay: -(x % 16) / 10 });
  stand('planet', 1000, 180, 130); stand('moon', 214, 190, 120);
  p.limb('600,410 604,500 596,620', 130, C.white, 190); p.move('flicker', 600, 396, () => { p.limb('600,400 600,470', 70, C.orange, 26); p.limb('600,400 600,440', 38, C.yellow, 14); });
  stand('rocket', 600, 420, 392);
  puffs(p, [[380, 560, 84], [820, 556, 88], [500, 590, 96], [700, 592, 96], [250, 604, 78], [950, 604, 78]], C.white);
  p.b('-40,580! 200,560 420,596 640,574 900,598 1240,562! 1240,680! -40,680!', GRASS);
  stand('greeter', 128, 628, 230); stand('dog', 262, 600, 104); stand('runner', 1040, 606, 224); stand('robot', 892, 606, 134); stand('cat', 370, 612, 92);
});

/* ── Sections ── */

wide('Section scenes', 'section-burrow', 'Underground homes', 'burrow rooms cutaway animals home cosy winter', 1200, 700, (p, stand) => {
  p.box(-40, -40, 1280, 800, SOIL, true);
  for (const [x, y, rx, ry] of [[60, 320, 22, 14], [560, 372, 26, 16], [1150, 330, 20, 13], [90, 640, 28, 17], [640, 650, 18, 12], [1010, 122, 16, 10], [330, 90, 15, 10]]) p.o(x, y, rx, ry, C.grey);
  const rooms: [x: number, y: number, rx: number, ry: number, fill: string][] = [[216, 226, 176, 112, '#ffe2a3'], [612, 196, 178, 108, '#ffc4b0'], [986, 262, 178, 118, '#bfe3f7'], [330, 512, 190, 122, '#d9ccf7'], [820, 540, 212, 124, '#cdeac0']];
  const way = (path: string) => p.l(path, 15, '#e9c48f');
  way('612,-20 640,40 612,104'); way('360,232 420,206 470,204'); way('750,206 800,236 846,256'); way('216,300 220,376 280,430'); way('984,350 960,410 900,460'); way('490,520 560,548 640,546');
  for (const [x, y, rx, ry, fill] of rooms) p.o(x, y, rx, ry, fill);
  p.b('-40,-60! 1240,-60! 1240,34! 1090,52 930,30 760,50 676,34! 548,34! 420,54 240,32 90,50 -40,36!', GRASS);
  // reading room
  p.box(96, 270, 78, 14, C.brown); stand('bunny', 232, 322, 158); stand('book', 134, 270, 52); stand('plant', 330, 312, 88); p.move('swing', 216, 116, () => { p.l('216,118 216,142', 1); p.o(216, 152, 13, 13, C.yellow); });
  // kitchen
  stand('bear', 560, 294, 152); p.b('626,250! 766,250! 766,264! 626,264!', C.brown); p.box(690, 264, 14, 34, C.umber); stand('cake', 696, 250, 76);
  // study
  p.b('974,316! 1140,316! 1140,330! 974,330!', C.brown); p.box(1110, 330, 12, 34, C.umber); p.box(992, 330, 12, 40, C.umber); stand('computer', 1056, 316, 96); stand('fox', 916, 370, 158); p.move('swing', 1000, 146, () => { p.l('1000,146 1000,172', 1); p.o(1000, 182, 13, 13, C.yellow); }, { delay: -1 });
  // bedroom
  p.b('206,588! 470,588! 470,612! 206,612!', C.umber); p.b('214,566 340,556 462,566 462,590! 214,590!', C.hot); stand('sleepy-cat', 326, 570, 112); stand('clock', 438, 498, 62); stand('star', 236, 470, 40);
  // party
  stand('garland', 820, 476, 40); stand('mouse', 704, 640, 120); stand('hedgehog', 822, 652, 128); stand('frog', 944, 636, 118); stand('gift', 1000, 566, 44);
  // finds
  p.l('1074,470 1122,486', 3.4, C.cream); for (const [x, y] of [[1070, 462], [1066, 476], [1126, 480], [1122, 494]]) p.po(x, y, 8, 7, C.cream);
  stand('key', 1120, 620, 46, 24); stand('caterpillar', 552, 452, 40);
});

wide('Section scenes', 'section-long-dog', 'Very long dog', 'dachshund sausage dog divider wide funny', 1200, 330, (p, stand) => {
  const fur = '#b8743f';
  p.move('wag', 72, 152, () => p.limb('70,150 46,96 72,50', 26, fur, 14));
  for (const [x, y] of [[168, 210], [930, 210]]) p.limb(`${x + 34},${y} ${x + 38},262 ${x + 54},300`, 38, C.umber, 34);
  p.b('62,170 80,112 170,96 420,104 700,96 930,92 1010,120 1018,190 960,226 700,226 420,220 150,228 84,214', fur);
  p.pb('150,214 420,206 700,212 950,212 930,226 700,227 420,221 160,228', C.tan);
  for (const [x, y] of [[132, 206], [980, 200]]) p.limb(`${x},${y} ${x - 4},262 ${x + 14},300`, 42, fur, 38);
  for (const x of [140, 204, 990, 1000]) p.l(`${x + 6},294 ${x + 8},306`, 0.9);
  p.b('958,170 960,96 1000,50 1058,42 1100,72 1112,104 1176,116 1192,140 1170,164 1096,168 1050,186', fur);
  p.b('996,62 958,72 934,130 948,182 976,190 1000,140 1012,84', C.umber);
  p.dot(1182, 124, 14, 11); p.eye(1078, 94, 9); p.l('1170,150 1140,158 1108,148', 1.2); p.blush(1092, 132, 0, 10); p.l('1064,74 1080,68 1092,74', 1.3);
  p.b('950,182 1000,196 1052,180 1054,196 1002,214 948,200', C.red); p.o(1006, 218, 11, 11, C.yellow);
  // passengers
  stand('chick', 246, 102, 62); stand('mouse', 356, 106, 84); stand('snail', 494, 106, 72); stand('frog', 628, 102, 82); stand('robin', 746, 98, 58); stand('hamster', 852, 98, 78);
  p.l('-20,308 1220,308', 1.2); tuft(p, 330, 308); tuft(p, 600, 308, 1.2); tuft(p, 800, 308);
});

wide('Section scenes', 'section-road', 'The long road', 'steps process journey how it works map path', 1200, 440, (p, stand) => {
  p.b('-40,250! 180,196 420,238 700,190 960,232 1240,186! 1240,500! -40,500!', MEADOW);
  stand('mountains', 640, 226, 190); stand('pine', 96, 236, 150); stand('house', 300, 238, 130); stand('tree', 916, 236, 160); stand('castle', 1090, 226, 190);
  p.b('-40,330! 260,290 560,330 860,296 1240,320! 1240,500! -40,500!', GRASS);
  p.l('-30,404 200,372 460,412 740,374 1000,402 1230,366', 19, '#575066'); p.l('10,400 70,390', 1.4, C.white); p.l('130,381 196,376', 1.4, C.white); p.l('262,382 324,392', 1.4, C.white); p.l('394,402 460,406', 1.4, C.white); p.l('536,400 602,390', 1.4, C.white); p.l('672,380 740,378', 1.4, C.white); p.l('814,384 880,392', 1.4, C.white); p.l('944,397 1010,396', 1.4, C.white); p.l('1080,390 1140,380', 1.4, C.white);
  stand('scooter', 180, 390, 132); stand('bus', 520, 416, 150); stand('cyclist', 850, 402, 196); stand('snail', 1090, 404, 66);
});

wide('Section scenes', 'section-shelf', 'Top shelf', 'books objects shelf study library learn', 1200, 340, (p, stand) => {
  const spines: [x: number, w: number, h: number, c: string][] = [[70, 40, 168, C.red], [112, 30, 190, C.yellow], [144, 48, 150, C.teal], [194, 28, 178, C.navy], [560, 44, 176, C.orange], [606, 34, 148, C.blue], [642, 28, 188, C.hot], [942, 32, 182, C.green], [976, 46, 158, C.purple], [1024, 30, 192, C.red]];
  for (const [x, w, h, c] of spines) { p.box(x, 284 - h, w, h, c); p.box(x + 5, 284 - h + 22, w - 10, 14, C.cream, true); p.l(`${x + 6},${284 - 26} ${x + w - 6},${284 - 26}`, 1.1, C.cream); }
  p.at(262, 284, 14, 1, () => { p.box(-18, -172, 36, 172, C.lilac); p.box(-12, -150, 24, 14, C.white, true); });
  stand('sleepy-cat', 412, 288, 132); stand('globe', 752, 286, 156); stand('cactus', 864, 286, 178); stand('trophy', 1120, 286, 138);
  p.b('-30,284! 1230,284! 1230,312! -30,312!', C.tan); p.b('150,312! 196,312! 160,350!', C.brown); p.b('1010,312! 1056,312! 1046,350!', C.brown);
  p.move('swing', 452, 292, () => p.limb('452,292 486,318 480,344', 18, C.grey, 12));
});

/* ── Footers ── */

wide('Footer scenes', 'footer-whale', 'Whale ahead', 'sea ocean boat waves water surface', 1200, 420, (p, stand) => {
  p.move('flicker', 356, 96, () => { p.l('356,96 340,50 296,42', 3, SHALLOW); p.l('356,96 372,44 420,40', 3, SHALLOW); });
  p.move('drift', 600, 300, () => p.b('-40,240! 80,206 190,238 310,204 430,238 560,206 690,240 820,206 950,238 1080,204 1240,236! 1240,480! -40,480!', '#a9d8f7'), { m: 10 });
  stand('sailboat', 962, 258, 150, -4); stand('lighthouse', 1118, 236, 250);
  const skin = '#3d6fd6';
  p.move('swing', 700, 330, () => p.b('660,300 742,250 742,186 706,148 768,150 794,184 830,146 880,152 838,190 818,262 740,360', skin));
  p.b('110,300 124,176 240,104 420,100 560,166 660,262 720,330 640,430 200,430', skin);
  p.pb('124,300 240,316 420,310 560,360 600,430 200,430 130,380', '#dcebff'); for (const y of [336, 356, 376]) p.l(`${150 + (y - 336)},${y} 300,${y + 8} 440,${y + 4}`, 1, '#9dbbe8');
  p.eye(226, 236, 16); p.smile(166, 282, 40, 16); p.blush(262, 280, 0, 20); p.l('206,204 226,194 248,202', 1.8);
  stand('penguin', 452, 118, 96); stand('robin', 556, 170, 46);
  p.move('drift', 600, 360, () => p.b('-40,320! 60,286 170,322 290,288 410,324 540,290 670,324 800,288 930,322 1070,288 1240,318! 1240,480! -40,480!', SHALLOW), { m: 14, delay: -1.5 });
  stand('duck', 1040, 342, 84);
  p.move('drift', 600, 420, () => p.b('-40,380! 90,350 220,384 350,352 490,386 620,352 760,384 900,350 1040,384 1240,356! 1240,520! -40,520!', SEA), { m: 18, delay: -3 });
});

wide('Footer scenes', 'footer-reef', 'Sea floor', 'ocean reef coral octopus fish underwater', 1200, 460, (p, stand) => {
  stand('jellyfish', 150, 210, 168); stand('fish', 420, 150, 86); stand('fish', 520, 220, 60); stand('dolphin', 860, 180, 150); stand('seahorse', 1096, 250, 150);
  p.b('-40,392! 160,350 420,384 700,346 960,382 1240,344! 1240,540! -40,540!', '#e2b978');
  stand('coral', 90, 402, 178); stand('coral', 1130, 396, 200); stand('coral', 706, 380, 120);
  p.b('-40,420! 220,392 520,422 800,392 1240,418! 1240,540! -40,540!', SAND);
  stand('octopus', 372, 446, 262); stand('crab', 620, 446, 112); stand('pufferfish', 806, 316, 116); stand('starfish', 226, 452, 58); stand('shell', 516, 450, 56);
  p.b('842,440! 842,384! 860,356 940,356 958,384! 958,440!', C.brown); p.box(842, 384, 116, 14, C.yellow); p.o(900, 398, 12, 13, C.yellow); p.pb('856,384 880,366 910,372 944,384', C.yellow); stand('crown', 912, 370, 44, 8);
  for (const [x, y, r] of [[470, 120, 8], [486, 92, 5], [250, 250, 9], [264, 220, 6], [760, 220, 7], [740, 190, 5], [1010, 230, 8]]) p.move('rise', x, y, () => p.o(x, y, r, r, '#bfe3f7'), { m: 40, delay: -(x % 28) / 10 });
});

wide('Footer scenes', 'footer-long-cat', 'Very long cat', 'sleeping cat long footer calm lazy', 1200, 330, (p, stand) => {
  const fur = '#ff9a45';
  p.move('swing', 1030, 252, () => p.limb('1010,250 1130,262 1168,190 1116,140 1076,162', 46, fur, 30));
  p.b('150,190 220,118 420,104 700,112 930,104 1040,150 1062,240 1030,308 700,312 300,312 150,300', fur);
  p.pb('260,300 460,268 760,270 960,300 940,312 300,312', C.cream);
  for (const x of [430, 500, 570, 640, 710, 780, 850, 920]) p.l(`${x},112 ${x + 9},140 ${x + 2},166`, 3.4, '#c9632a');
  p.b('860,250 940,226 1012,250 1024,300 960,314 868,312', fur); p.l('884,300 880,312', 1); p.l('904,302 902,314', 1);
  p.b('48,190 60,130 74,66 124,96 210,92 262,60 280,130 290,196 254,262 170,284 84,262', fur);
  p.pb('86,96 100,122 122,112', C.pink); p.pb('252,90 240,118 218,110', C.pink);
  p.po(168, 224, 48, 34, C.cream); p.shut(112, 188, 20); p.shut(224, 188, 20); p.b('156,206 180,206 168,220', C.hot); p.snout(168, 226, 18); p.blush(168, 218, 88, 14);
  p.l('62,214 16,204', 1); p.l('64,230 20,234', 1); p.l('276,214 320,206', 1); p.l('274,230 318,236', 1); p.l('150,98 152,124', 2.6, '#c9632a'); p.l('170,94 170,124', 2.6, '#c9632a'); p.l('190,98 188,124', 2.6, '#c9632a');
  p.b('120,276 176,262 238,274 246,306 180,316 118,308', fur); p.l('160,300 158,314', 1); p.l('182,302 182,316', 1);
  p.move('rise', 316, 84, () => p.l('300,70 330,70! 300,100! 332,100', 2), { m: 16 }); p.move('rise', 372, 42, () => p.l('350,24 392,24! 350,62! 394,62', 2.6), { m: 16, delay: -1.4 });
  stand('robin', 520, 110, 58); stand('bunny', 660, 116, 118); stand('mouse', 772, 112, 78); stand('chick', 880, 108, 60);
  p.l('-20,312 1220,312', 1.4);
});

wide('Footer scenes', 'footer-garden', 'Garden edge', 'flowers plants spring garden grass nature', 1200, 360, (p, stand) => {
  p.b('-40,290! 180,262 460,286 760,258 1000,284 1240,256! 1240,420! -40,420!', MEADOW);
  stand('sunflower', 90, 316, 268); stand('tulip', 200, 318, 170); stand('monstera', 316, 322, 190); stand('lavender', 440, 318, 190); stand('sunflower', 1108, 318, 290); stand('tulip', 1000, 318, 176); stand('bush', 860, 320, 130); stand('lavender', 716, 318, 160);
  p.b('-40,322! 220,300 520,324 860,300 1240,322! 1240,420! -40,420!', GRASS);
  stand('mushroom', 560, 346, 128); stand('hedgehog', 664, 350, 116); stand('snail', 262, 350, 84); stand('bunny', 928, 352, 150); stand('ladybug', 400, 352, 54);
  stand('butterfly', 580, 130, 84, -10); stand('bee', 830, 120, 74); stand('butterfly', 260, 90, 62, 12);
  for (const [x, y] of [[40, 344], [480, 348], [800, 344], [1060, 348], [1180, 344]]) tuft(p, x, y);
});

wide('Footer scenes', 'footer-skyline', 'City at night', 'city buildings skyline night windows lights', 1200, 460, (p, stand) => {
  for (const [x, y] of [[90, 60], [260, 110], [430, 40], [640, 90], [780, 36], [1130, 70]]) p.move('twinkle', x, y, () => p.star(x, y, 9, 3.6, 4, C.yellow), { delay: -(x % 16) / 10 });
  stand('moon', 960, 150, 126);
  const block = (x: number, w: number, h: number, wall: string, glow: string, cols: number) => {
    p.box(x, 460 - h, w, h + 60, wall);
    const gap = w / cols;
    for (let c = 0; c < cols; c++) for (let y = 484 - h; y < 420; y += 46) if ((c * 7 + y * 3 + x) % 5 > 1) p.box(x + gap * (c + 0.27), y, gap * 0.46, 22, glow, true);
  };
  block(-20, 150, 250, C.navy, '#8c9be0', 3); block(300, 130, 330, C.navy, '#8c9be0', 3); block(640, 170, 290, C.navy, '#8c9be0', 3); block(1010, 210, 240, C.navy, '#8c9be0', 4);
  block(110, 200, 200, C.purple, C.yellow, 4); block(420, 230, 230, '#e0567c', C.yellow, 4); block(790, 230, 210, C.teal, C.yellow, 4);
  p.b('110,260! 210,196! 310,260!', C.hot); p.l('535,230 535,170', 1.6); p.move('glow', 535, 166, () => p.o(535, 166, 8, 8, C.red)); p.box(850, 214, 60, 36, C.umber); p.b('844,214! 880,190! 916,214!', C.brown);
  stand('cat', 364, 130, 98); stand('ghost', 726, 170, 92); stand('ufo', 180, 130, 84, -8); stand('owl', 966, 250, 84); stand('cat', 480, 230, 78);
  p.b('-40,424! 1240,424! 1240,520! -40,520!', C.dark); stand('bus', 250, 446, 92); stand('car', 640, 446, 66); stand('scooter', 1010, 446, 78);
});
