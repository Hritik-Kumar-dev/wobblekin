import { bounds, flatten, parse } from './geometry.ts';
import type { Drawing, Mark, MarkKind, Part, Pen, Point } from './types.ts';

export const INK = '#231c35';

/** Motions that lean one way first, so a mirrored part has to lean the other. */
const MIRRORS = new Set<string>(['waddle', 'sway', 'tilt', 'wag', 'swing', 'wave', 'beat']);

type Matrix = [number, number, number, number, number, number];

/** Runs a character's drawing function and returns its marks. */
export function record(drawing: Drawing, size = 200, keep = false): Mark[] {
  const marks: Mark[] = [];
  let m: Matrix = [1, 0, 0, 1, 0, 0];
  let parts: readonly Part[] = [];
  const mul = (a: Matrix, b: Matrix): Matrix => [
    a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
  ];
  const place = (pts: Point[]): Point[] => pts.map(([x, y, s]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5], !!s]);
  const add = (kind: MarkKind, pts: Point[], closed: boolean, fill: string, w = 1) => marks.push({ kind, parts, pts: place(pts), closed, fill, w });
  const within = (next: Matrix, fn: () => unknown) => {
    const keep = m;
    m = mul(m, next);
    fn();
    m = keep;
  };
  const oval = (x: number, y: number, rx: number, ry: number, rot = 0): Point[] => {
    const [c, s] = [Math.cos((rot * Math.PI) / 180), Math.sin((rot * Math.PI) / 180)];
    return Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 - 2;
      const [px, py] = [Math.cos(a) * rx, Math.sin(a) * ry];
      return [x + px * c - py * s, y + px * s + py * c];
    });
  };

  const pen: Pen = {
    // outlined forms
    o: (x, y, rx, ry, fill, rot) => add('shape', oval(x, y, rx, ry, rot), true, fill),
    b: (text, fill) => add('shape', parse(text), true, fill),
    // fills only
    po: (x, y, rx, ry, fill, rot) => add('patch', oval(x, y, rx, ry, rot), true, fill),
    pb: (text, fill) => add('patch', parse(text), true, fill),
    // ink
    l: (text, w = 1, color = INK) => add('line', parse(text), false, color, w),
    dot: (x, y, r, ry = r, rot = 0) => add('dot', oval(x, y, r, ry, rot), true, INK),
    bd: (text) => add('dot', parse(text), true, INK),
    glint: (x, y, r) => add('glint', oval(x, y, r, r), true, '#ffffff'),
    // groups
    mir: (fn) => (fn(), within([-1, 0, 0, 1, 200, 0], fn)),
    at: (x, y, rot, scale, fn) => {
      const [c, s] = [Math.cos((rot * Math.PI) / 180) * scale, Math.sin((rot * Math.PI) / 180) * scale];
      within([c, s, -s, c, x, y], fn);
    },
    move: (motion, x, y, fn, { m: far = 8, delay = 0, who } = {}) => {
      const [[px, py]] = place([[x, y]]);
      const area = m[0] * m[3] - m[1] * m[2];
      const outer = parts;
      parts = [...parts, { motion, x: px, y: py, m: far * Math.sqrt(Math.abs(area)), delay, back: area < 0 && MIRRORS.has(motion), who }];
      fn();
      parts = outer;
    },
    limb: (text, w, fill, w2 = w) => {
      const line = flatten(parse(text), false, 14);
      const side = (dir: number): Point[] => line.map(([x, y], i) => {
        const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
        const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const r = (w + ((w2 - w) * i) / (line.length - 1)) / 2;
        return [x - ((b[1] - a[1]) / m) * r * dir, y + ((b[0] - a[0]) / m) * r * dir];
      });
      const cap = (i: number, j: number, r: number): Point => {
        const [a, b] = [line[i], line[j]];
        const m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [a[0] - ((b[0] - a[0]) / m) * r, a[1] - ((b[1] - a[1]) / m) * r];
      };
      add('shape', [cap(0, 1, w / 2), ...side(-1), cap(line.length - 1, line.length - 2, w2 / 2), ...side(1).reverse()], true, fill);
    },
    ring: (x, y, rx, ry = rx, w = 1, color = INK) => {
      const pts = oval(x, y, rx, ry);
      add('line', [...pts, pts[0], pts[1]], false, color, w);
    },
    box: (x, y, w, h, fill, patch) => add(patch ? 'patch' : 'shape', [[x, y, true], [x + w, y, true], [x + w, y + h, true], [x, y + h, true]], true, fill),
    puff: (x, y, rx, ry, n, fill) => add('shape', Array.from({ length: n * 4 }, (_, i) => {
      const lobe = Math.floor(i / 4);
      const t = [0, 0.24, 0.5, 0.76][i % 4];
      const a = ((lobe + t) / n) * Math.PI * 2 - 1.2;
      const k = [0.86, 1, 1.07, 1][i % 4];
      return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k, i % 4 === 0];
    }), true, fill),
    star: (x, y, r1, r2, n, fill, rot = 0, patch) => add(patch ? 'patch' : 'shape', Array.from({ length: n * 2 }, (_, i) => {
      const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2 + (rot * Math.PI) / 180;
      return [x + Math.cos(a) * (i % 2 ? r2 : r1), y + Math.sin(a) * (i % 2 ? r2 : r1), true];
    }), true, fill),
    // little faces
    eye: (x, y, r) => pen.move('blink', x, y, () => eye(x, y, r), { delay: -((x * 7 + y * 3) % 40) / 10 }),
    eyes: (x, y, gap, r) => pen.move('blink', x, y, () => (eye(x - gap, y, r), eye(x + gap, y, r)), { delay: -((x * 7 + y * 3 + gap * 5) % 40) / 10 }),
    shut: (x, y, w = 8, up = 1) => pen.l(`${x - w},${y} ${x},${y + w * 0.6 * up} ${x + w},${y}`),
    smile: (x, y, w = 10, h = w * 0.55) => pen.l(`${x - w},${y} ${x},${y + h} ${x + w},${y}`),
    snout: (x, y, w = 9) => pen.l(`${x - w},${y} ${x - w / 2},${y + w * 0.6} ${x},${y}! ${x + w / 2},${y + w * 0.6} ${x + w},${y}`),
    laugh: (x, y, w = 12, h = w) => {
      pen.b(`${x - w},${y}! ${x},${y + w * 0.12} ${x + w},${y}! ${x + w * 0.6},${y + h * 0.8} ${x},${y + h} ${x - w * 0.6},${y + h * 0.8}`, '#8c2743');
      pen.po(x, y + h * 0.72, w * 0.42, h * 0.2, '#ff8fa6');
    },
    blush: (x, y, gap, r = 7, fill = '#ff9bb3') => {
      for (const s of [-1, 1]) add('blush', oval(x + s * gap, y, r, r * 0.65), true, fill);
    },
  };

  const eye = (x: number, y: number, r = 6) => {
    pen.dot(x, y, r, r * 1.15);
    if (r >= 5) pen.glint(x + r * 0.3, y - r * 0.4, r * 0.34);
  };

  drawing(pen);
  return keep ? marks : fit(marks, size);
}

/** The box a drawing takes up, in its own units. */
export const measure = (drawing: Drawing) => bounds(record(drawing, 0, true).flatMap((k) => k.pts));

/** Scale and centre so every drawing fills its artboard. */
function fit(marks: Mark[], target: number): Mark[] {
  const box = bounds(marks.flatMap((k) => k.pts));
  const longest = Math.max(box.x1 - box.x0, box.y1 - box.y0);
  const s = (target - 32) / longest;
  const [dx, dy] = [target / 2 - ((box.x0 + box.x1) / 2) * s, target / 2 - ((box.y0 + box.y1) / 2) * s];
  const moved = new Map<Part, Part>();
  const part = (p: Part) => {
    if (!moved.has(p)) moved.set(p, { ...p, x: p.x * s + dx, y: p.y * s + dy, m: p.m * s });
    return moved.get(p)!;
  };
  return marks.map((k) => ({ ...k, parts: k.parts.map(part), pts: k.pts.map(([x, y, c]) => [x * s + dx, y * s + dy, c]) }));
}
