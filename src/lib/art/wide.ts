import { C, CHARACTERS, add } from '../characters.ts';
import type { Box } from '../geometry.ts';
import { standingMotion } from '../motion.ts';
import { measure } from '../pen.ts';
import type { Pen } from '../types.ts';

/**
 * Wide drawings for the big places on a page. The space around them is empty, so they sit on any
 * background, and the ground runs off both sides so they can span the full width.
 */
export type Stand = (who: string, x: number, foot: number, height: number, rot?: number) => void;
const boxes = new Map<string, Box>();
export const wide = (group: string, id: string, name: string, tags: string, w: number, h: number, draw: (p: Pen, stand: Stand) => unknown) =>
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

export const GRASS = '#7cc98a';
export const MEADOW = '#b9dfa0';
export const SOIL = '#4a2f2a';
export const SEA = '#2a5fc4';
export const SHALLOW = '#69b4ee';
export const SAND = '#f3d79b';

export const tuft = (p: Pen, x: number, y: number, s = 1) => p.move('swing', x, y, () => p.l(`${x - 9 * s},${y} ${x - 11 * s},${y - 13 * s}! ${x - 2 * s},${y - 1} ${x},${y - 19 * s}! ${x + 3 * s},${y - 1} ${x + 12 * s},${y - 12 * s}! ${x + 9 * s},${y}`, 0.9), { delay: -(x % 26) / 10 });
export const puffs = (p: Pen, list: [x: number, y: number, r: number][], fill: string) => { for (const [x, y, r] of list) p.move('squish', x, y, () => p.puff(x, y, r, r * 0.82, 7, fill), { delay: -(x % 19) / 10 }); };

/** A cloud that wanders. */
export const cloud = (p: Pen, x: number, y: number, s = 1, fill = C.white) => p.move('drift', x, y, () => p.b(`${x - 70 * s},${y + 22 * s} ${x - 78 * s},${y - 2 * s} ${x - 46 * s},${y - 12 * s} ${x - 26 * s},${y - 38 * s} ${x + 12 * s},${y - 36 * s} ${x + 28 * s},${y - 14 * s} ${x + 62 * s},${y - 14 * s} ${x + 74 * s},${y + 10 * s} ${x + 60 * s},${y + 24 * s}`, fill), { m: 14 * s, delay: -(x % 30) / 9 });
export const twinkles = (p: Pen, list: [x: number, y: number, r?: number][], fill = C.yellow) => { for (const [x, y, r = 9] of list) p.move('twinkle', x, y, () => p.star(x, y, r, r * 0.42, 4, fill), { delay: -(x % 16) / 10 }); };
export const bubbles = (p: Pen, list: [x: number, y: number, r: number][]) => { for (const [x, y, r] of list) p.move('rise', x, y, () => p.o(x, y, r, r, '#bfe3f7'), { m: 40, delay: -(x % 28) / 10 }); };
export const flakes = (p: Pen, list: [x: number, y: number][]) => { for (const [x, y] of list) p.move('fall', x, y, () => p.po(x, y, 5, 5, C.white), { m: 46, delay: -(x % 23) / 20 }); };
/** Little flags along a string that hangs between two points. */
export const bunting = (p: Pen, x0: number, y0: number, x1: number, y1: number, sag: number, n: number) => {
  const at = (t: number): [number, number] => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
  const tones = [C.red, C.yellow, C.green, C.blue, C.hot, C.orange];
  p.l([0, 0.25, 0.5, 0.75, 1].map((t) => at(t).map(Math.round).join()).join(' '), 1.1);
  for (let i = 0; i < n; i++) {
    const [x, y] = at((i + 0.5) / n).map(Math.round);
    p.move('swing', x, y, () => p.b(`${x - 13},${y}! ${x + 13},${y}! ${x},${y + 27}!`, tones[i % tones.length]), { delay: -(i % 5) / 3 });
  }
};
/** A wheel that turns, with spokes so you can see it. */
export const cartwheel = (p: Pen, x: number, y: number, r: number, rim = C.dark, hub = C.grey) => p.move('roll', x, y, () => {
  p.o(x, y, r, r, rim); p.o(x, y, r * 0.56, r * 0.56, hub);
  p.l(`${x - r * 0.5},${y} ${x + r * 0.5},${y}`, 1); p.l(`${x},${y - r * 0.5} ${x},${y + r * 0.5}`, 1);
});
