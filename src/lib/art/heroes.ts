// Wide scenes for the top of a page.

import { C } from '../characters.ts';
import { GRASS, MEADOW, SAND, SHALLOW, bubbles, bunting, cartwheel, cloud, puffs, tuft, twinkles, wide } from './wide.ts';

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

wide('Hero scenes', 'hero-tree-house', 'Tree house', 'tree cabin forest home community kids', 1200, 620, (p, stand) => {
  p.b('-40,520! 180,470 420,506 700,478 980,508 1240,470! 1240,700! -40,700!', MEADOW);
  puffs(p, [[330, 216, 104], [876, 210, 112]], '#3f9f5b');
  p.b('470,640 528,560 548,430 536,300 552,220! 650,220! 664,300 652,430 676,560 736,640', C.brown);
  p.limb('566,350 470,300 380,240', 46, C.brown, 26); p.limb('640,330 760,290 850,220', 46, C.brown, 26);
  puffs(p, [[600, 124, 112], [450, 146, 122], [750, 142, 126], [240, 218, 84], [980, 214, 92]], C.green);
  for (const [x, y] of [[420, 96], [560, 66], [700, 92], [800, 130], [330, 170], [640, 130], [950, 180]]) p.l(`${x - 14},${y} ${x},${y + 9} ${x + 14},${y}`, 1.3, '#3f9f5b');
  // the porch on the left, with a cabin
  p.limb('556,470 470,404', 20, C.umber); stand('cabin', 414, 388, 158); p.b('300,386! 566,386! 566,404! 300,404!', C.tan);
  // the deck on the right, with a rail and a ladder
  p.limb('650,450 740,376', 20, C.umber); stand('reader', 762, 362, 134); p.b('640,360! 876,360! 876,378! 640,378!', C.tan);
  p.l('852,378 866,560', 2.2, C.umber); p.l('892,378 908,560', 2.2, C.umber); for (let i = 0; i < 7; i++) p.l(`${855 + i * 2},${402 + i * 24} ${895 + i * 2},${402 + i * 24}`, 1.8, C.umber);
  // a window in the trunk, and a door
  p.o(600, 300, 34, 36, C.dark); stand('owl', 600, 332, 58); p.b('564,600! 564,540 600,510 638,540 640,600!', C.umber); p.o(626, 562, 5, 5, C.yellow);
  // the swing
  p.move('swing', 1010, 240, () => { p.l('964,240 964,430', 1.1); p.l('1020,240 1020,430', 1.1); stand('bunny', 992, 432, 112); p.b('950,428! 1034,428! 1034,440! 950,440!', C.red); });
  stand('robin', 226, 150, 50); stand('squirrel', 330, 116, 78); stand('chick', 992, 138, 44);
  p.b('-40,582! 200,556 460,590 760,570 1000,592 1240,560! 1240,700! -40,700!', GRASS);
  bunting(p, 566, 410, 850, 384, 30, 8);
  stand('maker', 150, 602, 190); stand('dog', 286, 600, 104); stand('fox', 414, 604, 108); stand('guitarist', 1110, 606, 164); stand('mushroom', 800, 602, 54);
  for (const [x, y] of [[40, 600], [500, 604], [720, 606], [930, 606]]) tuft(p, x, y);
});

wide('Hero scenes', 'hero-balloons', 'Up in the air', 'hot air balloon travel sky flight adventure', 1200, 620, (p, stand) => {
  cloud(p, 420, 300, 1); cloud(p, 800, 130, 0.9); cloud(p, 90, 110, 0.8); cloud(p, 1120, 420, 0.8);
  p.b('-40,520! 160,470 420,520 660,476 900,520 1240,470! 1240,700! -40,700!', MEADOW);
  stand('pine', 60, 512, 80); stand('house', 330, 520, 76); stand('windmill', 850, 520, 120); stand('pine', 1160, 508, 74);
  const balloon = (x: number, y: number, s: number, skin: string, band: string, riders: string[]) => p.move('float', x, y, () => p.at(x, y, 0, s, () => {
    p.b('-104,-70 -92,-146 -50,-190 0,-202 50,-190 92,-146 104,-70 74,8 32,58! -32,58! -74,8', skin);
    p.pb('-38,-190 0,-201 38,-190 46,-70 26,57! -26,57! -46,-70', band); p.pb('-103,-90 -98,-128 -84,-156 -80,-76 -66,18 -78,2', band); p.pb('103,-90 98,-128 84,-156 80,-76 66,18 78,2', band);
    p.eyes(0, -88, 30, 8); p.smile(0, -72, 11, 9); p.blush(0, -72, 50, 9);
    p.l('-29,58 -32,98', 1); p.l('29,58 32,98', 1);
    riders.forEach((who, i) => stand(who, (i - (riders.length - 1) / 2) * 34, 128, 58));
    p.b('-42,100! 42,100! 34,150! -34,150!', C.tan); p.l('-39,116 39,116', 0.9); p.l('-36,132 36,132', 0.9);
  }), { m: 9, delay: -(x % 40) / 9 });
  balloon(410, 128, 0.42, C.teal, C.cream, []); balloon(1130, 104, 0.34, C.orange, C.yellow, []);
  balloon(200, 278, 1.02, C.blue, C.yellow, ['fox', 'mouse']); balloon(608, 276, 1.34, C.red, C.cream, ['cat', 'robot']); balloon(972, 316, 0.98, C.purple, '#ffc2d3', ['bear']);
  p.b('-40,574! 220,548 500,584 800,556 1240,580! 1240,700! -40,700!', GRASS);
  stand('runner', 400, 602, 142); stand('dog', 500, 604, 84); stand('sheep', 760, 602, 70); stand('sheep', 850, 608, 58); stand('cyclist', 1060, 606, 146);
  for (const [x, y] of [[80, 600], [260, 604], [650, 606], [950, 604]]) tuft(p, x, y);
});

wide('Hero scenes', 'hero-dragon', 'Castle on a dragon', 'fantasy story magic knight friendly game', 1200, 620, (p, stand) => {
  const skin = '#49b98c';
  const belly = '#d8f3c4';
  cloud(p, 880, 110, 1); cloud(p, 470, 80, 0.7);
  p.b('-40,520! 220,470 520,510 860,474 1240,512! 1240,700! -40,700!', MEADOW);
  // tail, wing, body
  p.move('swing', 930, 520, () => { p.limb('880,560 1030,540 1110,440 1060,350', 104, skin, 30); p.b('1060,372 1006,352 1020,280 1070,300 1118,266 1128,340', C.orange); });
  for (const [x, y, r] of [[500, 372, -34], [566, 318, -20], [812, 330, 20], [872, 392, 38], [922, 466, 52]]) p.at(x, y, r, 1, () => p.b('-26,16! 0,-40! 26,16!', C.orange));
  p.b('400,640 420,480 500,360 640,300 780,310 890,400 950,520 960,640', skin);
  p.pb('430,640 440,520 500,440 560,470 570,560 560,640', belly);
  stand('castle', 690, 322, 240);
  p.b('620,470 690,420 780,440 830,510 830,640 620,640', skin); for (const x of [650, 700, 750]) p.l(`${x},604 ${x + 2},622`, 1.6);
  // neck and head
  p.limb('470,560 380,480 330,340', 150, skin, 118); for (const [x, y] of [[452, 500], [412, 452], [382, 398]]) p.at(x, y, 58, 0.8, () => p.b('-24,14! 0,-36! 24,14!', C.orange));
  p.pb('280,360 300,450 370,540 420,600 380,600 310,520 270,430', belly);
  p.b('336,134 364,70 392,50 388,104 372,160', C.cream); p.b('268,120 280,58 304,34 308,92 306,140', C.cream);
  p.b('60,300 66,250 130,226 184,160 262,120 350,136 398,206 394,300 340,366 230,384 120,372', skin);
  p.pb('70,320 160,340 270,336 330,352 230,383 122,371', belly);
  p.dot(104, 262, 7, 9); p.dot(136, 252, 6, 8); p.eye(262, 218, 25); p.l('222,170 252,156 284,166', 3); p.blush(310, 282, 0, 24); p.l('78,312 170,334 270,322 318,286', 2.4); p.b('150,330! 168,356! 184,333!', C.white);
  p.b('390,220 446,190 452,236 430,250 450,282 392,280', C.orange);
  p.move('rise', 60, 190, () => stand('big-heart', 64, 206, 44), { m: 34 }); p.move('rise', 110, 130, () => stand('big-heart', 112, 146, 30), { m: 34, delay: -1.3 });
  p.b('-40,588! 220,560 480,590 760,574 1240,596! 1240,700! -40,700!', GRASS);
  stand('knight', 122, 604, 158); stand('princess', 1010, 606, 170); stand('horse', 1130, 608, 132); stand('unicorn', 250, 608, 116); stand('robin', 1108, 284, 44);
  for (const [x, y] of [[40, 604], [540, 606], [820, 606], [920, 604]]) tuft(p, x, y);
});

wide('Hero scenes', 'hero-moon-base', 'Moon base', 'space astronaut science planet future explore', 1200, 600, (p, stand) => {
  twinkles(p, [[60, 60, 11], [330, 70, 8], [420, 160, 9], [820, 60, 11], [920, 190, 8], [1150, 120, 10], [40, 330, 8], [560, 60, 7]]);
  stand('globe', 178, 296, 190); stand('ufo', 440, 130, 92, -8);
  p.b('-40,440! 200,398 480,420 760,396 1240,430! 1240,700! -40,700!', '#c5ccdd');
  stand('rocket', 1040, 440, 330);
  // the dome
  p.b('410,470! 414,350 470,252 600,204 730,252 786,350 790,470!', '#c9edff'); p.l('600,206 600,300', 1.2, '#86c6e6'); p.l('470,254 520,330 526,460', 1.2, '#86c6e6'); p.l('730,254 680,330 674,460', 1.2, '#86c6e6');
  stand('tree', 494, 466, 150); stand('reader', 628, 468, 150); stand('plant', 736, 466, 92);
  p.b('392,464! 808,464! 822,500! 378,500!', C.pale); for (const x of [420, 480, 540, 600, 660, 720, 780]) p.move('glow', x, 482, () => p.po(x, 482, 6, 6, C.orange), { delay: -(x % 9) / 6 });
  p.b('808,500! 808,430 846,404 884,430 884,500!', C.orange); p.b('826,500! 826,446 846,430 866,446 866,500!', C.dark);
  p.b('-40,512! 260,484 560,512 860,488 1240,508! 1240,700! -40,700!', '#aab3c8');
  for (const [x, y, rx] of [[90, 556, 48], [470, 562, 60], [720, 574, 42], [960, 548, 50], [1150, 580, 36]]) p.po(x, y, rx, rx * 0.3, '#8f99b3');
  // the buggy
  p.move('rumble', 330, 540, () => {
    p.l('246,486 246,410', 1.4); p.move('look', 246, 400, () => p.b('216,392! 262,408! 246,428! 210,414!', C.white), { m: 4 }); stand('astronaut', 320, 506, 122);
    p.b('214,496 224,480! 420,480! 436,502 430,528! 220,528!', C.white); p.box(236, 494, 60, 16, C.red);
  }, { m: 6 });
  for (const x of [250, 326, 402]) cartwheel(p, x, 536, 26);
  stand('alien', 640, 592, 88); stand('robot', 880, 572, 112); p.l('1090,566 1090,450', 2); p.move('swing', 1090, 470, () => p.b('1090,452! 1160,460 1158,494 1090,494!', C.hot));
});

wide('Hero scenes', 'hero-submarine', 'Deep dive', 'submarine ocean underwater sea explore fish', 1200, 600, (p, stand) => {
  stand('jellyfish', 96, 220, 150); stand('fish', 1090, 120, 74); stand('fish', 1150, 190, 52); stand('turtle', 940, 122, 84); stand('fish', 260, 120, 58);
  p.b('-40,520! 200,484 470,516 760,486 1240,522! 1240,700! -40,700!', '#e2b978');
  stand('coral', 60, 520, 170); stand('coral', 1150, 524, 190);
  p.move('float', 600, 320, () => {
    // propeller and fin
    p.b('930,300! 1010,226 1040,240 1010,320 1040,398 1010,414 930,340!', C.orange); p.move('flap', 1062, 320, () => p.b('1056,320 1040,262 1062,240 1084,262 1068,320 1084,378 1062,400 1040,378', C.grey)); p.o(1044, 320, 18, 16, C.dark);
    // tower and periscope
    p.move('look', 640, 90, () => p.limb('650,140 650,84 612,80', 20, C.grey), { m: 5 }); p.b('520,170! 546,116 566,108! 720,108! 742,120 760,170!', C.orange); stand('chick', 580, 112, 54);
    p.b('150,320 176,226 300,172 520,156 760,160 920,214 980,320 920,424 760,474 520,478 300,466 176,412', C.yellow);
    p.pb('172,390 300,430 520,440 760,436 936,396 900,438 760,473 520,477 300,465 200,430', C.orange); p.l('360,176 340,320 360,462', 1.1, '#d99a1c'); p.l('900,222 916,320 900,416', 1.1, '#d99a1c');
    p.eye(238, 288, 22); p.l('206,240 236,228 264,238', 2.6); p.smile(204, 340, 30, 20); p.blush(284, 342, 0, 20);
    // who is inside
    for (const [x, who] of [[466, 'cat'], [636, 'panda'], [806, 'frog']] as const) { p.o(x, 312, 76, 78, C.dark); p.o(x, 312, 62, 64, '#bfe9ff'); stand(who, x, 364, 100); }
  }, { m: 9 });
  p.b('-40,560! 240,532 560,566 860,540 1240,562! 1240,700! -40,700!', SAND);
  stand('octopus', 210, 588, 132); stand('crab', 480, 588, 66); stand('starfish', 620, 590, 38); stand('seahorse', 1024, 566, 104); stand('shell', 760, 588, 40);
  p.b('850,584! 850,540! 864,520 926,520 940,540! 940,584!', C.brown); p.box(850, 540, 90, 11, C.yellow); p.o(895, 551, 9, 10, C.yellow);
  bubbles(p, [[1100, 330, 12], [1130, 280, 8], [1110, 236, 6], [360, 110, 8], [380, 78, 5], [820, 90, 7], [150, 300, 7]]);
});

wide('Hero scenes', 'hero-machine', 'The idea machine', 'product factory process automation make build app', 1200, 560, (p, stand) => {
  p.l('-20,520 1220,520', 1.6);
  // pipes and chimney
  p.limb('700,170 704,84 800,64 930,76 960,140 960,230', 34, C.grey); p.b('930,220! 990,220! 1004,250! 916,250!', C.orange); for (const [x, d] of [[944, 0], [962, -0.4], [978, -0.8]] as const) p.move('fall', x, 290, () => p.star(x, 290, 11, 5, 5, C.yellow), { m: 44, delay: d }); p.b('494,150! 500,70! 560,70! 566,150!', C.orange); p.box(490, 58, 80, 18, C.red);
  for (const [x, y, r, d] of [[530, 34, 20, 0], [556, 18, 14, -0.9], [506, 20, 13, -1.8]] as const) p.move('rise', x, y, () => p.puff(x, y, r, r * 0.8, 6, C.white), { m: 30, delay: d });
  // the machine
  p.b('420,170 440,146! 760,146! 780,170 786,500! 414,500!', C.purple); p.box(394, 496, 412, 26, C.dark);
  p.b('470,200 480,190! 720,190! 730,200 730,320 720,330! 480,330! 470,320', C.dark); p.move('blink', 600, 246, () => { p.po(546, 246, 15, 20, C.lime); p.po(654, 246, 15, 20, C.lime); }); p.l('562,284 600,304 638,284', 3.4, C.lime);
  for (const [x, c, d] of [[488, C.red, 0], [524, C.yellow, -0.5], [560, C.lime, -1]] as const) p.move('glow', x, 366, () => p.o(x, 366, 12, 12, c), { delay: d });
  p.o(684, 380, 34, 34, C.white); p.move('swing', 684, 390, () => p.l('684,392 698,360', 2, C.red)); p.box(478, 404, 120, 14, C.lilac, true); p.box(478, 430, 84, 14, C.lilac, true);
  const gear = (x: number, y: number, r: number, fill: string) => p.move('spin', x, y, () => { p.star(x, y, r, r * 0.76, 10, fill); p.o(x, y, r * 0.36, r * 0.36, C.white); });
  gear(800, 300, 58, C.yellow); gear(866, 366, 40, C.hot); gear(400, 250, 48, C.teal);
  // belts, with someone on each side
  stand('greeter', 236, 440, 250); stand('robot', 1056, 440, 190);
  for (const [x0, x1] of [[-60, 414], [786, 1260]] as const) { p.b(`${x0},424! ${x1},424! ${x1},464! ${x0},464!`, C.dark); for (let x = x0 + 36; x < x1; x += 64) p.move('roll', x, 444, () => { p.o(x, 444, 13, 13, C.grey); p.l(`${x - 11},444 ${x + 11},444`, 1); }); }
  for (const x of [60, 320, 900, 1140]) p.box(x, 464, 18, 58, C.grey);
  stand('pencil', 44, 424, 84, 10); stand('bulb', 124, 424, 84); stand('puzzle', 350, 424, 70);
  stand('gift', 932, 424, 80); stand('trophy', 1168, 424, 62);
   stand('cat', 610, 148, 96); stand('mouse', 700, 148, 66);
  stand('dog', 200, 522, 60); stand('robin', 850, 54, 44);
});

wide('Hero scenes', 'hero-festival', 'On stage tonight', 'music concert festival event band party', 1200, 600, (p, stand) => {
  for (const [x, a, c] of [[220, 420, '#fff0a8'], [470, 540, '#ffd1df'], [730, 660, '#cfe6ff'], [980, 780, '#fff0a8']] as const) p.move('swing', x, 60, () => p.pb(`${x - 14},70! ${x + 14},70! ${a + 90},440! ${a - 90},440!`, c), { delay: -(x % 13) / 6 });
  // the rig
  p.b('60,40! 1140,40! 1140,66! 60,66!', C.dark); for (let x = 80; x < 1120; x += 52) p.l(`${x},64 ${x + 26},42 ${x + 52},64`, 0.9, C.grey);
  p.box(66, 66, 24, 400, C.dark); p.box(1110, 66, 24, 400, C.dark);
  for (const x of [220, 470, 730, 980]) p.b(`${x - 20},66! ${x + 20},66! ${x + 14},98! ${x - 14},98!`, C.red);
  bunting(p, 90, 110, 1110, 110, 50, 24);
  // speakers
  for (const x of [128, 978]) { p.box(x, 262, 96, 176, C.navy); p.move('pulse', x + 48, 384, () => { p.o(x + 48, 384, 34, 34, C.grey); p.o(x + 48, 384, 14, 14, C.dark); }); p.move('pulse', x + 48, 306, () => { p.o(x + 48, 306, 22, 22, C.grey); p.o(x + 48, 306, 9, 9, C.dark); }, { delay: -0.4 }); }
  // the band
  stand('monster', 600, 372, 190); p.o(600, 380, 66, 64, C.white); p.ring(600, 380, 66, 64, 3, C.red); stand('star', 600, 412, 62);
  for (const [x, c] of [[512, C.hot], [688, C.hot]] as const) p.b(`${x - 40},340! ${x + 40},340! ${x + 34},392! ${x - 34},392!`, c);
  p.l('470,440 470,300', 1.3); p.move('swing', 470, 300, () => p.o(470, 298, 44, 8, C.yellow), { delay: -0.6 }); p.l('730,440 730,300', 1.3); p.move('swing', 730, 300, () => p.o(730, 298, 44, 8, C.yellow));
  stand('guitarist', 330, 444, 208); stand('robot', 870, 444, 176); p.l('790,440 790,310 806,296', 1.8); p.dot(810, 292, 9, 10);
  for (const [x, y, d] of [[250, 200, 0], [420, 180, -1.1], [776, 210, -0.6], [950, 190, -1.8]] as const) p.move('rise', x, y, () => { p.dot(x, y, 9, 7, -20); p.l(`${x + 8},${y - 2} ${x + 8},${y - 34}! ${x + 24},${y - 26}`, 1.6); }, { m: 30, delay: d });
  p.b('20,436! 1180,436! 1180,520! 20,520!', C.brown); p.box(20, 436, 1160, 14, C.tan);
  // the crowd, from behind
  const fans: [x: number, y: number, r: number, ears: string, c: string][] = [[40, 580, 58, 'cat', C.dark], [160, 600, 64, 'round', '#4a3f66'], [284, 580, 56, 'bunny', C.dark], [404, 604, 62, 'none', '#4a3f66'], [522, 586, 58, 'cat', C.dark], [644, 602, 64, 'round', '#4a3f66'], [766, 584, 56, 'none', C.dark], [886, 602, 62, 'bunny', '#4a3f66'], [1006, 584, 60, 'cat', C.dark], [1140, 600, 66, 'round', '#4a3f66']];
  for (const [x, y, r, ears, c] of fans) p.move('hop', x, 640, () => {
    if (ears === 'cat') for (const s of [-1, 1]) p.b(`${x + s * r * 0.85},${y - r * 0.4}! ${x + s * r * 0.8},${y - r * 1.35}! ${x + s * r * 0.2},${y - r * 0.8}!`, c);
    if (ears === 'round') for (const s of [-1, 1]) p.o(x + s * r * 0.7, y - r * 0.8, r * 0.34, r * 0.34, c);
    if (ears === 'bunny') for (const s of [-1, 1]) p.o(x + s * r * 0.36, y - r * 1.4, r * 0.2, r * 0.62, c, s * 10);
    if (ears === 'none') p.limb(`${x + r},${y + 30} ${x + r * 1.1},${y - r * 0.8} ${x + r * 0.9},${y - r * 1.7}`, 24, c);
    p.b(`${x - r},${y + 70} ${x - r},${y} ${x - r * 0.6},${y - r * 0.8} ${x},${y - r} ${x + r * 0.6},${y - r * 0.8} ${x + r},${y} ${x + r},${y + 70}`, c);
  }, { m: 7, delay: -(x % 37) / 24 });
});

wide('Hero scenes', 'hero-market', 'Market day', 'shop store food stalls street local fresh', 1200, 560, (p, stand) => {
  p.b('-40,470! 1240,470! 1240,620! -40,620!', '#e9d3b4'); p.l('-20,470 1220,470', 1.2);
  const stall = (x: number, w: number, tone: string, keeper: string, goods: [string, number][]) => {
    p.box(x + 8, 160, 10, 310, C.brown); p.box(x + w - 18, 160, 10, 310, C.brown);
    stand(keeper, x + w / 2, 398, 176);
    const n = 5;
    for (let i = 0; i < n; i++) {
      const [a, b] = [x - 14 + ((w + 28) / n) * i, x - 14 + ((w + 28) / n) * (i + 1)];
      const [ta, tb] = [x + 14 + ((w - 28) / n) * i, x + 14 + ((w - 28) / n) * (i + 1)];
      p.b(`${ta},110! ${tb},110! ${b},186! ${(a + b) / 2},212 ${a},186!`, i % 2 ? C.white : tone);
    }
    p.b(`${x - 8},356! ${x + w + 8},356! ${x + w + 8},378! ${x - 8},378!`, C.tan); p.box(x, 378, w, 92, tone); for (let k = 1; k < 3; k++) p.l(`${x + (w / 3) * k},384 ${x + (w / 3) * k},464`, 1);
    goods.forEach(([who, h], i) => stand(who, x + w * [0.14, 0.86][i], 358, h * 0.86));
  };
  stall(40, 250, C.red, 'chef', [['apple', 56], ['pineapple', 84]]);
  stall(332, 250, C.teal, 'bear', [['cake', 72], ['cupcake', 64]]);
  stall(624, 250, C.blue, 'cat', [['tulip', 82], ['cactus', 78]]);
  stall(916, 250, C.orange, 'robot', [['camera', 54], ['clock', 62]]);
  bunting(p, -20, 40, 610, 40, 40, 7); bunting(p, 610, 40, 1220, 40, 40, 7);
  stand('detective', 206, 548, 156); stand('dog', 330, 548, 92); stand('fox', 520, 548, 128); stand('bunny', 730, 548, 112); stand('greeter', 1040, 566, 200);
});

wide('Hero scenes', 'hero-giant-robot', 'Helpful giant', 'robot ai assistant automation tech bot', 1200, 620, (p, stand) => {
  const shell = '#7fd0ee';
  cloud(p, 150, 90, 1); cloud(p, 1060, 130, 1.2); cloud(p, 330, 70, 0.6);
  // antenna and ears
  p.l('600,96 600,40', 3.4); p.move('glow', 600, 30, () => p.o(600, 30, 16, 16, C.red)); p.box(376, 176, 36, 80, C.grey); p.box(788, 176, 36, 80, C.grey);
  // arms reach out, palms up
  p.limb('390,470 250,520 196,400', 66, C.grey, 54); p.limb('810,470 950,520 1004,400', 66, C.grey, 54);
  p.b('90,330! 104,384 160,410 236,410 290,384 304,330! 268,330! 256,362 140,362 126,330!', shell); p.b('896,330! 910,384 964,410 1040,410 1096,384 1110,330! 1074,330! 1060,362 944,362 932,330!', shell);
  p.b('126,330! 268,330! 256,364 140,364', C.pale); p.b('932,330! 1074,330! 1060,364 944,364', C.pale);
  // body
  p.b('540,350! 660,350! 660,410! 540,410!', C.grey);
  p.b('360,640! 366,440 392,404! 808,404! 834,440 840,640!', shell); p.b('440,456 450,446! 750,446! 760,456 760,600 440,600', C.white);
  p.l('462,530 530,530! 552,484! 588,580! 616,508! 634,530! 738,530', 4, C.hot); for (const [x, c, d] of [[392, C.red, 0], [392, C.yellow, -0.6]] as const) p.move('glow', x, 470 - d * 70, () => p.o(x, 470 - d * 70, 13, 13, c), { delay: d }); p.o(806, 480, 18, 18, C.yellow);
  // head
  p.b('410,120 436,92! 764,92! 790,120 794,340 768,366! 432,366! 406,340', shell); p.b('446,146 462,130! 738,130! 754,146 754,308 738,324! 462,324! 446,308', C.dark);
  p.move('blink', 600, 214, () => { p.po(528, 214, 28, 34, C.lime); p.po(672, 214, 28, 34, C.lime); }); p.l('552,270 600,296 648,270', 5, C.lime);
  for (const [x, y] of [[430, 112], [770, 112], [430, 346], [770, 346]]) p.o(x, y, 7, 7, C.grey);
  // everyone it is helping
  stand('maker', 196, 364, 188); stand('cat', 966, 364, 112); stand('fox', 1042, 364, 112); stand('robin', 690, 94, 52); stand('mouse', 500, 94, 62);
  p.b('-40,560! 200,528 420,570 700,566 960,530 1240,564! 1240,700! -40,700!', MEADOW);
  stand('house', 110, 572, 96); stand('tree', 220, 578, 84); stand('shop', 1090, 576, 96); stand('pine', 980, 574, 86);
  p.b('-40,592! 260,576 600,598 900,578 1240,594! 1240,700! -40,700!', GRASS); stand('dog', 330, 606, 66); stand('bus', 880, 606, 66); stand('chick', 600, 604, 34);
});

wide('Hero scenes', 'hero-islands', 'Floating islands', 'sky dream fantasy game world travel', 1200, 640, (p, stand) => {
  cloud(p, 90, 440, 1); cloud(p, 640, 610, 1.1); cloud(p, 1130, 500, 0.9); cloud(p, 430, 90, 0.7); cloud(p, 800, 60, 0.8);
  const island = (x: number, y: number, w: number, deep: number) => {
    p.b(`${x - w},${y} ${x - w * 0.7},${y + deep * 0.34} ${x - w * 0.42},${y + deep * 0.5} ${x - w * 0.12},${y + deep}! ${x + w * 0.16},${y + deep * 0.62} ${x + w * 0.5},${y + deep * 0.46} ${x + w * 0.8},${y + deep * 0.28} ${x + w},${y}`, C.brown);
    p.pb(`${x - w * 0.2},${y + deep * 0.3} ${x},${y + deep * 0.4} ${x + w * 0.3},${y + deep * 0.3} ${x + w * 0.12},${y + deep * 0.6} ${x - w * 0.1},${y + deep * 0.9}`, C.umber);
    p.b(`${x - w - 6},${y} ${x - w * 0.6},${y - 20} ${x},${y - 26} ${x + w * 0.6},${y - 20} ${x + w + 6},${y} ${x + w * 0.7},${y + 20} ${x + w * 0.4},${y + 14} ${x + w * 0.1},${y + 28} ${x - w * 0.3},${y + 14} ${x - w * 0.7},${y + 24}`, GRASS);
  };
  const bridge = (x0: number, y0: number, x1: number, y1: number) => {
    const at = (t: number, up = 0) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 120 * t * (1 - t) - up].map(Math.round).join();
    const ts = [0, 0.25, 0.5, 0.75, 1];
    for (let i = 0; i <= 8; i++) p.l(`${at(i / 8)} ${at(i / 8, 30)}`, 0.9, C.umber);
    p.l(ts.map((t) => at(t)).join(' '), 4, C.umber); p.l(ts.map((t) => at(t, 30)).join(' '), 1.1, C.umber);
  };
  bridge(326, 256, 404, 336); bridge(812, 336, 878, 270);
  island(190, 256, 150, 190); island(608, 340, 214, 250); island(1016, 270, 156, 200);
  // water falls off the big one
  p.move('flicker', 474, 350, () => p.limb('474,346 470,440 474,540', 46, SHALLOW, 34)); p.l('466,372 464,470', 1.4, C.white);
  stand('windmill', 200, 244, 212); stand('sheep', 96, 252, 58); stand('sunflower', 296, 252, 70);
  stand('tree', 520, 328, 200); stand('house', 664, 328, 152); stand('fox', 590, 344, 88); stand('mushroom', 772, 340, 54);
  stand('castle', 1024, 258, 208); stand('dragon', 1130, 264, 92);
  p.move('float', 340, 500, () => { island(320, 510, 86, 100); stand('goat', 296, 500, 82); stand('pine', 366, 504, 92); }, { m: 8 });
  p.move('float', 900, 520, () => { island(890, 520, 104, 110); stand('guitarist', 890, 516, 140); }, { m: 8, delay: -1.6 });
  stand('balloon', 420, 230, 130); stand('butterfly', 720, 130, 50);
});
