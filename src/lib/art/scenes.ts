import { C, CHARACTERS, add } from '../characters.ts';
import { standingMotion } from '../motion.ts';
import type { Pen } from '../types.ts';

/** Several drawings set in one place, on a big artboard. */
type Put = (who: string, x: number, y: number, scale?: number, rot?: number) => void;
const scene = (id: string, name: string, tags: string, draw: (p: Pen, put: Put) => void) => add('Scenes', id, name, tags, (p) => {
  // put a drawing from the library into the scene: centre x, centre y, scale
  const put: Put = (who, x, y, s = 0.6, rot = 0) => p.at(x, y, rot, s, () => p.at(-100, -100, 0, 1, () => {
    const c = CHARACTERS.find((k) => k.id === who)!;
    p.move(standingMotion(c), 100, 186, () => c.draw(p), { m: 5, delay: -((x + y) % 40) / 10, who });
  }));
  draw(p, put);
}, 420);
const ground = (p: Pen, y: number, fill: string, h = 60) => p.pb(`-10,${y + 8} 90,${y - 8} 210,${y + 4} 330,${y - 8} 430,${y + 6}! 424,${y + h - 14} 390,${y + h} 30,${y + h} -4,${y + h - 14}`, fill);
const backdrop = (p: Pen, fill: string) => p.pb('6,60 40,14 150,2 300,8 390,30 424,110 420,260 400,330 210,344 20,330 -4,250 -2,130', fill);

scene('scene-camp', 'Campfire', 'camping night tent stars bear', (p, put) => {
  backdrop(p, C.navy); for (const [x, y] of [[150, 40], [220, 70], [90, 90], [300, 34], [250, 120]]) p.move('twinkle', x, y, () => p.star(x, y, 6, 2.6, 4, C.yellow, 0, true), { delay: -x / 90 }); put('moon', 346, 78, 0.42); put('pine', 52, 206, 0.98); put('pine', 126, 224, 0.74); ground(p, 306, C.green, 70); put('tent', 312, 226, 0.94); put('bear', 104, 288, 0.72);
  p.move('flicker', 224, 318, () => { p.b('206,318 196,290 210,276 214,252 232,274 244,266 250,294 242,318', C.orange); p.pb('216,318 214,300 226,284 236,302 234,318', C.yellow); }); p.limb('194,328 254,316', 12, C.brown); p.limb('196,314 252,330', 12, C.brown);
});
scene('scene-reef', 'Under the sea', 'ocean reef fish octopus water', (p, put) => {
  backdrop(p, C.sky); ground(p, 304, C.cream, 74); put('coral', 54, 256, 0.72); put('coral', 366, 268, 0.6); put('whale', 118, 84, 0.8); put('fish', 290, 72, 0.5); put('jellyfish', 354, 150, 0.6); put('octopus', 206, 240, 0.94); put('crab', 304, 316, 0.48); put('starfish', 112, 336, 0.34); for (const [x, y, r] of [[222, 104, 7], [236, 78, 5], [214, 60, 4]]) p.move('rise', x, y, () => p.o(x, y, r, r, C.white), { m: 16, delay: -y / 30 });
});
scene('scene-picnic', 'Picnic', 'park summer friends tree food', (p, put) => {
  backdrop(p, C.cream); put('sun', 70, 66, 0.52); put('tree', 328, 154, 1.32); ground(p, 288, C.lime, 96); p.b('86,322! 300,318! 344,366! 40,370!', C.red); p.pb('140,321! 176,320! 176,368! 122,369!', C.white); p.pb('226,319! 262,319! 292,367! 240,368!', C.white); put('bunny', 86, 262, 0.74); put('fox', 238, 262, 0.74); put('watermelon', 146, 336, 0.32); put('cake', 206, 326, 0.36);
});
scene('scene-desk', 'Desk day', 'work office computer cat plant', (p, put) => {
  backdrop(p, C.lilac); p.box(28, 40, 110, 100, C.sky); p.l('83,42 83,138', 1); p.l('30,90 136,90', 1); put('clock', 338, 74, 0.44); put('computer', 214, 190, 1.02); put('plant', 82, 212, 0.72); put('sleepy-cat', 340, 244, 0.72); put('coffee', 122, 250, 0.32); p.b('-6,288! 426,288! 426,312! -6,312!', C.brown); p.box(20, 312, 22, 82, C.umber); p.box(378, 312, 22, 82, C.umber);
});
scene('scene-street', 'High street', 'city town shop car road', (p, put) => {
  backdrop(p, '#ffd9b8'); put('tower-block', 62, 176, 1.12); put('cloud', 170, 54, 0.44); put('house', 176, 204, 0.86); put('shop', 312, 188, 1.08); p.b('-8,288! 428,288! 428,378! -8,378!', C.grey); p.l('14,342 66,342', 2.2, C.white); p.l('352,342 404,342', 2.2, C.white); put('car', 208, 306, 0.98);
});
scene('scene-space', 'Deep space', 'planet rocket stars astronaut', (p, put) => {
  p.po(210, 200, 206, 196, C.navy); for (const [x, y] of [[90, 130], [170, 60], [250, 100], [120, 250], [310, 230], [200, 340], [280, 330], [60, 200]]) p.move('twinkle', x, y, () => p.star(x, y, 6, 2.6, 4, C.yellow, 0, true), { delay: -x / 90 }); put('planet', 104, 88, 0.72); put('ufo', 322, 104, 0.66); put('astronaut', 208, 208, 0.94, -10); put('rocket', 332, 290, 0.74, 28); put('alien', 92, 312, 0.56, 10);
});
scene('scene-farm', 'Down on the farm', 'cow sheep tractor barn', (p, put) => {
  backdrop(p, C.sky); put('sun', 356, 56, 0.46); ground(p, 226, C.green, 140); put('windmill', 72, 146, 0.98); put('cabin', 200, 186, 0.7); put('tractor', 330, 214, 0.78); ground(p, 290, C.lime, 90); put('cow', 106, 304, 0.66); put('sheep', 214, 324, 0.5); put('chick', 294, 340, 0.3); put('rooster', 364, 320, 0.48);
});
scene('scene-winter', 'Snow day', 'winter snowman penguin igloo cold', (p, put) => {
  backdrop(p, C.blue); for (const [x, y] of [[60, 50], [130, 90], [200, 40], [270, 84], [340, 44], [390, 120], [20, 140]]) p.move('fall', x, y, () => p.po(x, y, 4.5, 4.5, C.white), { m: 26, delay: -x / 110 }); put('pine', 52, 194, 0.92); put('pine', 378, 200, 0.82); ground(p, 280, C.white, 106); put('igloo', 276, 212, 0.96); put('snowman', 130, 232, 1.02); put('penguin', 236, 312, 0.56); put('seal', 334, 324, 0.5);
});
scene('scene-beach', 'Beach day', 'summer holiday sea palm sand', (p, put) => {
  backdrop(p, C.sky); put('sun', 210, 74, 0.56); p.pb('-2,196! 422,196! 420,270! -4,270!', C.blue); put('sailboat', 102, 150, 0.62); ground(p, 262, C.yellow, 122); put('palm', 344, 192, 1.24); put('umbrella', 130, 262, 0.84, -12); put('crab', 238, 320, 0.52); put('shell', 60, 340, 0.3); put('pineapple', 302, 316, 0.42);
});
scene('scene-party', 'Birthday', 'party celebrate cake balloons friends', (p, put) => {
  backdrop(p, C.pink); put('garland', 116, 44, 1.02); put('garland', 310, 44, 1.02); put('gift', 58, 296, 0.56); put('monster', 124, 226, 0.94); put('ghost', 306, 214, 0.86, 6); put('cake', 214, 288, 0.92); put('robot', 370, 296, 0.6); for (const [x, y, c] of [[60, 120, C.blue], [206, 110, C.yellow], [250, 146, C.green], [374, 130, C.red], [180, 146, C.orange], [28, 180, C.purple]] as const) p.move('fall', x, y, () => p.po(x, y, 5, 5, c), { m: 24, delay: -x / 110 });
});
