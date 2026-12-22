// Wide scenes for the middle of a page.

import { C } from '../characters.ts';
import { GRASS, MEADOW, SHALLOW, SOIL, bubbles, bunting, cartwheel, cloud, tuft, twinkles, wide } from './wide.ts';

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

wide('Section scenes', 'section-train', 'All aboard', 'train steps journey travel wagons kids', 1200, 320, (p, stand) => {
  p.l('-20,296 1220,296', 2); for (let x = -10; x < 1220; x += 40) p.l(`${x},302 ${x - 8},314`, 1.6, C.brown);
  const wagon = (x: number, tone: string, riders: [string, number][]) => {
    riders.forEach(([who, h], i) => stand(who, x + 92 + (i - (riders.length - 1) / 2) * 82, 216, h));
    p.b(`${x},176! ${x + 184},176! ${x + 174},262! ${x + 10},262!`, tone); p.box(x - 6, 166, 196, 16, C.cream); p.l(`${x + 24},222 ${x + 160},222`, 1.4);
    p.l(`${x + 184},250 ${x + 214},250`, 3); cartwheel(p, x + 48, 270, 25); cartwheel(p, x + 138, 270, 25);
  };
  wagon(12, C.hot, [['pig', 118], ['chick', 104]]); wagon(222, C.yellow, [['bear', 142]]); wagon(432, C.green, [['bunny', 138], ['mouse', 104]]); wagon(642, C.blue, [['lion', 136]]);
  p.move('rumble', 1020, 262, () => {
    p.b('1066,110! 1060,50! 1052,38! 1112,38! 1104,50! 1098,110!', C.dark); p.b('970,64 984,50 996,64 996,112! 970,112!', C.yellow);
    stand('dog', 902, 170, 96); p.box(852, 128, 112, 138, C.red); p.b('838,56! 978,56! 978,74! 838,74!', C.dark); p.l('858,74 858,130', 2.4); p.l('958,74 958,130', 2.4);
    p.b('950,120 962,106! 1120,106 1146,136 1146,214 1130,244! 950,244!', C.red); p.box(1000, 106, 14, 138, C.yellow); p.box(850, 238, 296, 26, C.dark); p.b('1146,232! 1192,276! 1146,276!', C.yellow);
    p.eye(1106, 158, 11); p.eye(1062, 158, 11); p.smile(1084, 178, 15, 11); p.blush(1084, 184, 42, 9); p.box(874, 156, 66, 44, C.yellow);
  }, { m: 4 });
  cartwheel(p, 890, 262, 33); cartwheel(p, 968, 268, 27); cartwheel(p, 1034, 268, 27); cartwheel(p, 1100, 268, 27);
  for (const [x, y, r, d] of [[1070, 20, 20, 0], [1030, 30, 16, -0.9], [996, 22, 12, -1.8]] as const) p.move('rise', x, y, () => p.puff(x, y, r, r * 0.8, 6, C.white), { m: 18, delay: d });
});

wide('Section scenes', 'section-washing-line', 'Washing line', 'clothes laundry hanging divider home fresh', 1200, 340, (p, stand) => {
  p.l('-20,320 1220,320', 1.4); for (const x of [90, 480, 900, 1160]) tuft(p, x, 320);
  p.limb('46,322 46,40', 18, C.brown); p.limb('1154,322 1154,40', 18, C.brown); p.limb('14,62 78,62', 12, C.brown); p.limb('1122,62 1186,62', 12, C.brown);
  const y = (x: number) => 62 + 44 * (1 - ((x - 600) / 554) ** 2);
  p.l([46, 230, 415, 600, 785, 970, 1154].map((x) => `${x},${Math.round(y(x))}`).join(' '), 1.3);
  const hang = (x: number, w: number, draw: () => void) => {
    const top = y(x);
    p.move('swing', x, top, () => { p.at(x, top, 0, 1, draw); for (const s of [-1, 1]) p.b(`${x + s * w - 4},${top - 13}! ${x + s * w + 4},${top - 13}! ${x + s * w + 4},${top + 12}! ${x + s * w - 4},${top + 12}!`, C.tan); }, { delay: -(x % 27) / 10 });
  };
  hang(150, 34, () => { p.b('-34,0! -16,0! 0,14 16,0! 34,0! 66,34! 46,56! 38,46! 38,120! -38,120! -38,46! -46,56! -66,34!', C.red); p.star(0, 72, 20, 9, 5, C.yellow); });
  hang(280, 20, () => { for (const [x, c] of [[-24, C.teal], [22, C.teal]] as const) { p.b(`${x - 13},0! ${x + 13},0! ${x + 13},52 ${x + 34},74 ${x + 24},90 ${x - 8},84 ${x - 13},66`, c); p.box(x - 13, 10, 26, 9, C.white, true); p.box(x - 13, 26, 26, 9, C.white, true); } });
  hang(424, 50, () => { p.b('-60,0! 60,0! 60,130! -60,130!', C.blue); for (const k of [22, 62, 102]) p.box(-60, k, 120, 14, C.white, true); p.l('-52,130 -52,142', 1); for (const x of [-26, 0, 26, 52]) p.l(`${x},130 ${x},142`, 1); });
  hang(582, 26, () => { p.b('-28,0! -14,0! 0,20 14,0! 28,0! 30,50 72,150 0,162 -72,150 -30,50', C.hot); p.b('-32,46! 32,46! 32,60! -32,60!', C.yellow); for (const [x, k] of [[-30, 100], [0, 116], [30, 100], [-46, 134], [46, 134], [0, 82]]) p.po(x, k, 6, 6, C.white); });
  hang(740, 38, () => { p.b('-44,0! 44,0! 48,40! 52,134! 10,134! 0,60! -10,134! -52,134! -48,40!', C.navy); p.l('-40,12 40,12', 1.2, C.yellow); p.box(-40, 84, 24, 24, C.lilac); });
  hang(880, 10, () => { p.b('-19,0! 19,0! 19,138! -19,138!', C.green); for (const k of [18, 50, 82, 114]) p.box(-19, k, 38, 13, C.cream, true); for (const x of [-13, 0, 13]) p.l(`${x},138 ${x},150`, 1); });
  hang(1030, 40, () => { p.b('-46,0! 46,0! 52,92! -52,92!', C.orange); p.eyes(0, 40, 18, 6); p.smile(0, 54, 9, 7); p.blush(0, 56, 34, 7); });
  stand('robin', 350, y(350) + 2, 46); stand('robin', 660, y(660) + 2, 46); stand('chick', 958, y(958) + 2, 46);
  stand('sleepy-cat', 300, 322, 76); p.b('730,266 756,240 784,248 806,238 830,266', C.lilac); p.b('720,266! 840,266! 826,322! 734,322!', C.tan); p.l('726,284 834,284', 1); p.l('730,302 830,302', 1); stand('mouse', 424, 322, 66); stand('dog', 1040, 322, 104);
});

wide('Section scenes', 'section-bridge', 'Mind the gap', 'rope bridge crossing connect before after journey', 1200, 480, (p, stand) => {
  cloud(p, 420, 80, 0.8); cloud(p, 790, 120, 1);
  p.b('-40,460! 200,436 480,462 760,434 1240,458! 1240,560! -40,560!', SHALLOW); p.l('300,474 350,466 400,474', 1.2, C.white); p.l('640,470 690,462 740,470', 1.2, C.white);
  p.b('-40,220! 120,206 262,218 280,262 252,330 268,410 240,500! -40,500!', '#c98a5a'); p.b('1240,220! 1080,206 938,218 920,262 948,330 932,410 960,500! 1240,500!', '#c98a5a');
  for (const t of ['40,300 90,310 130,300', '150,370 190,378 220,366', '30,420 70,428 100,418', '1060,310 1110,318 1150,306', '980,380 1020,390 1050,378', '1120,420 1160,428 1190,416']) p.l(t, 1.3, C.umber);
  p.b('-40,190! 140,176 284,194 298,222 262,240 220,228 150,250 80,232 -40,248!', GRASS); p.b('1240,190! 1060,176 916,194 902,222 938,240 980,228 1050,250 1120,232 1240,248!', GRASS);
  const y = (x: number) => 206 + 96 * (1 - ((x - 600) / 316) ** 2);
  const curve = (up: number) => [284, 390, 495, 600, 705, 810, 916].map((x) => `${x},${Math.round(y(x) - up)}`).join(' ');
  p.l(curve(66), 1.3, C.umber); for (let x = 300; x < 916; x += 50) p.l(`${x},${Math.round(y(x))} ${x},${Math.round(y(x) - 66)}`, 0.9, C.umber);
  stand('snail', 366, y(366) + 2, 44); stand('bunny', 452, y(452) + 2, 96); stand('fox', 556, y(556) + 2, 104); stand('bear', 668, y(668) + 2, 118); stand('chick', 756, y(756) + 2, 44); stand('mouse', 828, y(828) + 2, 62);
  for (let x = 292; x < 912; x += 25) p.at(x + 11, y(x + 11), (-((x - 600) / 316) * 96 * 2 * 57.3) / 316, 1, () => p.box(-11, 0, 21, 13, C.tan));
  p.l(curve(34), 1.5, C.brown);
  for (const x of [284, 916]) p.limb(`${x},228 ${x},122`, 18, C.brown);
  stand('house', 116, 186, 136); stand('pine', 226, 190, 118); stand('castle', 1092, 186, 170); tuft(p, 40, 188); tuft(p, 1190, 188);
});

wide('Section scenes', 'section-apartments', 'Full house', 'rooms apartment building cutaway neighbours home features', 1200, 660, (p, stand) => {
  p.b('40,150! 130,40! 1070,40! 1160,150!', C.red); for (const [x, y] of [[180, 90], [420, 78], [510, 112], [690, 78], [830, 112], [980, 84]]) p.l(`${x - 22},${y} ${x},${y + 13} ${x + 22},${y}`, 1.2, '#b8332a');
  p.box(250, 4, 56, 74, C.umber); p.box(242, 0, 72, 14, C.brown); p.o(600, 96, 42, 42, C.cream); p.o(600, 96, 32, 32, C.navy); stand('owl', 600, 124, 54);
  p.box(70, 150, 1060, 480, C.umber);
  const room = (c: number, r: number, wall: string, floor: string) => { const [x, y] = [86 + c * 259, 166 + r * 230]; p.box(x, y, 250, 218, wall); p.box(x, y + 190, 250, 28, floor, true); };
  const walls: [string, string][] = [['#ffd9a0', C.tan], ['#bfe3f7', C.brown], ['#f7c4d4', C.tan], ['#cdeac0', C.brown], ['#d9ccf7', C.brown], ['#ffe9a6', C.tan], ['#c3efe6', C.brown], ['#ffc9b5', C.tan]];
  walls.forEach(([wall, floor], i) => room(i % 4, Math.floor(i / 4), wall, floor));
  const lamp = (x: number, y: number, c: string) => p.move('swing', x, y, () => { p.l(`${x},${y} ${x},${y + 24}`, 1); p.b(`${x - 20},${y + 42}! ${x - 10},${y + 22}! ${x + 10},${y + 22}! ${x + 20},${y + 42}!`, c); }, { delay: -(x % 17) / 10 });
  // music, study, bath, garden
  stand('guitarist', 214, 362, 146); lamp(150, 166, C.hot); p.box(256, 194, 54, 50, C.white); stand('big-heart', 283, 236, 30);
  lamp(420, 166, C.yellow); stand('panda', 420, 362, 122); p.box(474, 300, 104, 12, C.brown); p.box(484, 312, 9, 46, C.umber); p.box(560, 312, 9, 46, C.umber); stand('computer', 526, 300, 74);
  bubbles(p, [[660, 236, 10], [690, 204, 7], [790, 226, 9], [820, 196, 6]]); stand('hippo', 728, 336, 118); p.b('630,290! 832,290! 816,350 790,358 672,358 646,350', C.white); p.l('630,290 832,290', 2.4); stand('duck', 830, 290, 40);
  lamp(980, 166, C.red); stand('monstera', 920, 362, 120); stand('frog', 1034, 362, 104);
  // bed, kitchen, games, party
  p.box(104, 508, 14, 82, C.umber); p.b('112,540 200,526 306,540 306,570! 112,570!', C.blue); p.box(112, 566, 200, 14, C.brown); p.box(300, 566, 12, 24, C.umber); stand('sleepy-cat', 206, 544, 84); stand('moon', 290, 466, 44);
  stand('bear', 420, 592, 126); p.b('466,524! 588,524! 588,592! 466,592!', C.orange); p.box(458, 514, 136, 12, C.white); stand('cake', 530, 514, 64); lamp(526, 396, C.teal);
  p.b('624,592! 624,536 640,524 700,524 716,536 716,592!', C.hot); stand('robot', 670, 566, 106); p.box(760, 526, 80, 66, C.brown); p.box(766, 470, 70, 52, C.dark); p.move('blink', 800, 494, () => { p.po(786, 494, 6, 8, C.lime); p.po(816, 494, 6, 8, C.lime); });
  bunting(p, 864, 408, 1112, 408, 22, 5); stand('elephant', 960, 592, 108); stand('mouse', 1066, 592, 68);
  p.l('-20,630 1220,630', 1.6); tuft(p, 26, 630); tuft(p, 1176, 630);
 
});

wide('Section scenes', 'section-long-lunch', 'Long lunch', 'food dinner table friends restaurant menu share', 1200, 400, (p, stand) => {
  bunting(p, -20, 24, 600, 24, 36, 14); bunting(p, 600, 24, 1220, 24, 36, 14);
  stand('fox', 90, 306, 190); stand('panda', 254, 306, 196); stand('bunny', 412, 306, 230); stand('monster', 588, 306, 204); stand('bear', 770, 306, 200); stand('chef', 936, 306, 226); stand('tiger', 1108, 306, 190);
  p.b('-40,252! 1240,252! 1240,350! 1200,364 1160,350! 1120,364 1080,350! 1040,364 1000,350! 960,364 920,350! 880,364 840,350! 800,364 760,350! 720,364 680,350! 640,364 600,350! 560,364 520,350! 480,364 440,350! 400,364 360,350! 320,364 280,350! 240,364 200,350! 160,364 120,350! 80,364 40,350! 0,364 -40,350!', C.white);
  for (let x = -20; x < 1220; x += 80) p.b(`${x},270! ${x + 40},270! ${x + 40},346! ${x},346!`, C.red);
  p.b('-40,244! 1240,244! 1240,270! -40,270!', C.cream);
  const dish = (who: string, x: number, h: number) => { p.o(x, 256, 46, 8, C.white); stand(who, x, 256, h); };
  dish('ramen', 168, 58); dish('pizza', 336, 62); dish('sushi', 504, 46); dish('cake', 680, 78); dish('pancakes', 856, 54); dish('watermelon', 1026, 50);
  stand('tea', 28, 256, 44); stand('soda', 1180, 256, 54);
  p.box(40, 362, 24, 60, C.brown); p.box(588, 362, 24, 60, C.brown); p.box(1136, 362, 24, 60, C.brown); stand('chick', 860, 400, 34);
});

wide('Section scenes', 'section-climb', 'Up the mountain', 'steps milestones progress goal roadmap journey summit', 1200, 600, (p, stand) => {
  cloud(p, 200, 170, 1); cloud(p, 1040, 130, 1.1);
  p.b('520,640! 700,420 860,300 960,250! 1060,330 1240,480! 1240,700! 520,700!', '#8fa6d8'); p.pb('906,276 960,250! 1016,294 986,314 958,296 934,316', C.white);
  p.b('-40,560! 130,500 250,410 360,370 470,250 590,90! 668,190 760,260 850,390 980,450 1240,560! 1240,700! -40,700!', '#5f78bd');
  p.pb('520,176 590,90! 652,170 676,224 640,206 610,240 580,200 548,232', C.white); p.pb('590,90! 668,190 760,260 850,390 980,450 1240,560! 1240,640! 900,600 760,470 690,330 640,240', '#4f66a8');
  p.b('-40,560! 220,530 520,566 840,534 1240,562! 1240,700! -40,700!', GRASS);
  // the way up
  const way = '150,572 330,520 470,500 640,506 740,470 690,410 560,390 450,350 500,300 600,290 660,250 620,200 594,130';
  p.l(way, 5, '#ffe7b0');
  const flag = (x: number, y: number, c: string) => { p.l(`${x},${y} ${x},${y - 62}`, 1.8); p.move('swing', x, y - 50, () => p.b(`${x},${y - 62}! ${x + 44},${y - 48}! ${x},${y - 32}!`, c), { delay: -(x % 11) / 5 }); };
  flag(330, 516, C.yellow); flag(746, 466, C.teal); flag(446, 346, C.orange); flag(664, 246, C.hot); p.l('590,92 590,14', 2.4); p.move('swing', 590, 30, () => p.b('590,14! 650,22 648,58 590,56!', C.red));
  stand('tent', 214, 540, 104); stand('goat', 778, 330, 74); stand('penguin', 560, 390, 70); stand('fox', 410, 506, 80); stand('bunny', 636, 508, 82); stand('mouse', 540, 296, 48);
  stand('cat', 556, 128, 62);
  stand('pine', 60, 560, 150); stand('pine', 1130, 566, 170); stand('pine', 1020, 560, 122); stand('bear', 924, 586, 120);

  for (const [x, y] of [[320, 586], [700, 584], [1190, 586]]) tuft(p, x, y);
});

wide('Section scenes', 'section-caterpillar', 'One step at a time', 'caterpillar steps colourful divider kids numbers', 1200, 360, (p, stand) => {
  p.l('-20,330 1220,330', 1.4);
  const tones = [C.hot, C.orange, C.yellow, C.lime, C.teal, C.blue, C.purple];
  tones.forEach((c, i) => {
    const [x, y] = [86 + i * 138, 238 - (i % 2 ? 26 : 0)];
    p.move('squish', x, 330, () => {
      for (const s of [-34, 34]) p.limb(`${x + s},${y + 70} ${x + s},326`, 22, C.dark);
      p.o(x, y, 88, 86, c);
      if (i % 3 === 0) for (const [a, b] of [[-34, -20], [20, -36], [36, 20], [-16, 28]]) p.po(x + a, y + b, 11, 11, C.white);
      if (i % 3 === 1) { p.l(`${x - 40},${y - 34} ${x - 40},${y + 34}`, 4, C.white); p.l(`${x},${y - 46} ${x},${y + 46}`, 4, C.white); p.l(`${x + 40},${y - 34} ${x + 40},${y + 34}`, 4, C.white); }
      if (i % 3 === 2) p.star(x, y, 40, 18, 5, C.white, 0, true);
    }, { delay: -i * 0.27 });
  });
  p.move('sway', 1070, 330, () => {
    p.move('swing', 1040, 70, () => { p.l('1040,84 1024,40 996,30', 2.4); p.o(990, 28, 12, 12, C.red); }); p.move('swing', 1110, 70, () => { p.l('1110,84 1124,38 1152,28', 2.4); p.o(1158, 26, 12, 12, C.red); }, { delay: -0.7 });
    p.o(1076, 178, 112, 108, C.green); p.eyes(1086, 164, 38, 15); p.laugh(1086, 194, 24, 26); p.blush(1086, 196, 66, 15); p.l('1032,128 1048,120 1062,126', 2); p.l('1110,126 1126,120 1140,128', 2);
    for (const s of [1046, 1110]) p.limb(`${s},276 ${s},326`, 24, C.dark);
  });
  stand('ladybug', 86, 158, 48); stand('chick', 362, 156, 60); stand('mouse', 640, 156, 74); stand('snail', 500, 130, 54);
  for (const x of [155, 430, 845]) tuft(p, x, 330);
});

wide('Section scenes', 'section-seesaw', 'Perfect balance', 'compare balance pricing equal versus playground', 1200, 480, (p, stand) => {
  p.b('-40,440! 260,418 600,436 920,416 1240,438! 1240,560! -40,560!', GRASS);
  cloud(p, 600, 70, 1); cloud(p, 120, 110, 0.7); cloud(p, 1100, 140, 0.8);
  p.move('sway', 600, 330, () => p.at(600, 330, -3, 1, () => {
    stand('elephant', -404, -8, 250);
    stand('bear', 410, -8, 150); stand('fox', 296, -8, 118); stand('frog', 408, -146, 78); stand('penguin', 490, -8, 100); stand('mouse', 296, -112, 58); stand('chick', 408, -216, 40);
    p.b('-540,-10! 540,-10! 540,18! -540,18!', C.red); for (const x of [-250, 210]) { p.l(`${x},-10 ${x},-52`, 3); p.l(`${x - 20},-52 ${x + 20},-52`, 3.4); }
    p.box(-540, -10, 40, 28, C.yellow); p.box(500, -10, 40, 28, C.yellow);
  }));
  p.b('600,322! 676,442! 524,442!', C.blue); p.o(600, 334, 20, 20, C.yellow); p.eyes(600, 402, 16, 6); p.smile(600, 414, 9, 7);
  for (const [x, y] of [[70, 440], [420, 442], [780, 440], [1130, 440]]) tuft(p, x, y);
  stand('tulip', 840, 440, 74); stand('tulip', 884, 442, 58);
});

wide('Section scenes', 'section-planets', 'The whole system', 'space planets solar system overview orbit science', 1200, 440, (p, stand) => {
  twinkles(p, [[330, 60, 9], [470, 380, 8], [620, 60, 10], [860, 400, 9], [1010, 50, 8], [1160, 390, 10], [250, 400, 8], [780, 40, 7]]);
  p.l('150,226 400,210 700,236 1000,214 1220,228', 1, '#9aa7c7');
  p.move('spin', -30, 226, () => p.star(-30, 226, 250, 214, 22, C.orange)); p.o(-30, 226, 200, 200, C.yellow); p.eye(56, 196, 15); p.eye(112, 192, 13); p.smile(88, 222, 24, 17); p.blush(82, 230, 52, 13);
  const planet = (x: number, y: number, r: number, c: string, extra: () => void = () => {}) => p.move('float', x, y, () => { p.o(x, y, r, r, c); extra(); p.eyes(x, y - r * 0.05, r * 0.32, Math.max(3.4, r * 0.11)); p.smile(x, y + r * 0.16, r * 0.15, r * 0.13); p.blush(x, y + r * 0.2, r * 0.56, r * 0.13); }, { m: 7, delay: -(x % 37) / 10 });
  planet(254, 218, 22, C.grey); planet(328, 212, 34, '#f0b26b');
  p.move('float', 432, 216, () => stand('globe', 432, 260, 88), { m: 7, delay: -1 });
  planet(530, 222, 32, C.red, () => p.pb('516,194 530,190 544,194 536,202 524,202', C.white));
  planet(676, 230, 88, '#efc08e', () => { p.pb('594,200 640,192 720,202 758,196 764,216 700,222 630,212 590,220', '#d8895a'); p.pb('592,256 650,266 730,256 758,260 744,282 680,288 610,280', '#d8895a'); p.po(720, 270, 17, 10, C.red); });
  p.move('float', 872, 220, () => { p.at(872, 220, -15, 1, () => p.l('-98,0 -66,-20 0,-27 66,-20 98,0', 6, C.lilac)); p.o(872, 220, 58, 58, '#f4d58a'); p.pb('816,206 870,214 928,204 930,222 872,230 814,222', '#dcae5b'); p.eyes(872, 204, 18, 6); p.smile(872, 215, 9, 7); p.at(872, 220, -15, 1, () => p.l('-98,0 -66,22 0,30 66,22 98,0', 6, C.lilac)); }, { m: 7, delay: -2 });
  planet(1026, 214, 42, '#9fe3e0'); planet(1132, 224, 44, C.blue, () => p.pb('1096,236 1130,246 1168,236 1160,252 1132,258 1104,252', '#7ea3f5'));
  stand('astronaut', 590, 122, 104, 12); stand('rocket', 946, 400, 116, 60); stand('ufo', 376, 380, 76, -6); stand('comet', 1096, 110, 84);
});

wide('Section scenes', 'section-line-up', 'Smallest to tallest', 'queue growth sizes compare chart animals height', 1200, 400, (p, stand) => {
  p.l('-20,372 1220,372', 1.6);
  const line: [string, number, number][] = [['ladybug', 40, 34], ['chick', 104, 52], ['mouse', 178, 76], ['frog', 268, 92], ['hedgehog', 372, 108], ['cat', 480, 136], ['penguin', 586, 156], ['fox', 700, 180], ['panda', 824, 210], ['bear', 966, 246], ['giraffe', 1096, 350]];
  for (const [who, x, h] of line) stand(who, x, 374, h);
  stand('robin', 960, 130, 42); stand('butterfly', 330, 200, 48); stand('butterfly', 700, 130, 40, 12);
});
