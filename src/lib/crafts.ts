import { beyond, bounds, crossings, flatten, inset, inside, part, perimeter, reach, scan, toPath, wobble } from './geometry.ts';
import type { Rand } from './geometry.ts';
import type { Mark, Point, StyleContext } from './types.ts';
import { beneath, el, facets, gleam, gloss, hop, middle, n1, sew, stroke, together } from './brush.ts';
import type { Attributes } from './brush.ts';
import { CELL, gridOf, tiles } from './grid.ts';
import { deepen, light, mix } from './color.ts';

// Styles that are things: thread, metal, sugar, glaze, glass and ink. They use no gradients, filters or
// ids, only strokes laid over strokes, so any number of them can stand on one page and still move.

const at = ([x, y]: Point) => `${n1(x)} ${n1(y)}`;
const BUTT: Attributes = { 'stroke-linecap': 'butt' };

/** Lay strokes under the whole drawing, one layer at a time, so that together they make one edge. */
function backing(marks: Mark[], layers: Attributes[]): string {
  const runs = together(marks.filter((k) => k.kind === 'shape' || k.kind === 'line')).map((run) => ({ parts: run.parts, d: run.marks.map((k) => toPath(k.pts, k.closed)).join('') }));
  return layers.map((layer) => sew(runs, (run) => el(run.d, layer))).join('');
}

/** A line from a flat brush: thin one way, broad the other, and pointed where it starts and ends. */
function ribbon(k: Mark, w: number, rand: Rand, drift = 0.9, step = 6): string {
  const pts = wobble(flatten(k.pts, k.closed, step), k.closed, drift, rand);
  const n = pts.length;
  const [left, right]: Point[][] = [[], []];
  pts.forEach(([x, y, sharp], i) => {
    const a = k.closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)];
    const b = k.closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const m = Math.hypot(dx, dy) || 1;
    const h = w * (0.24 + 0.42 * Math.abs(Math.sin(Math.atan2(dy, dx) + 0.75))) * (k.closed ? 1 : 0.35 + 0.9 * Math.sin(((i + 0.5) / n) * Math.PI));
    left.push([x - (dy / m) * h, y + (dx / m) * h, sharp]);
    right.push([x + (dy / m) * h, y - (dx / m) * h, sharp]);
  });
  return k.closed ? toPath(left, true) + toPath(right.reverse(), true) : toPath([...left, ...right.reverse()], true);
}

/** How to stand a drawing in a frame: in the middle, and as large as fits. */
function centred(marks: Mark[], size: number, room: (poly: Point[], x: number, y: number) => number): string {
  const body = marks.filter((k) => k.kind === 'shape' || k.kind === 'line');
  const pts = (body.length ? body : marks).flatMap((k) => flatten(k.pts, k.closed, 9));
  const b = bounds(pts);
  const [x, y] = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
  const by = room(pts, x, y);
  return `translate(${n1(size / 2 - x * by)} ${n1(size / 2 - y * by)}) scale(${+by.toFixed(3)})`;
}

/** The colour that covers most of a drawing, leaving out white and black. */
function mainFill(marks: Mark[], other: string): string {
  const sizes = new Map<string, number>();
  for (const k of marks) {
    const v = light(k.fill);
    if (k.kind !== 'shape' || v > 0.86 || v < 0.16) continue;
    const b = bounds(k.pts);
    sizes.set(k.fill, (sizes.get(k.fill) ?? 0) + (b.x1 - b.x0) * (b.y1 - b.y0));
  }
  return [...sizes].sort((a, b) => b[1] - a[1])[0]?.[0] ?? other;
}

/** Thread on twill: satin stitch across the narrow way of every shape, corded edges, a border sewn round it all. */
export function patch(marks: Mark[], { ink, weight, size, tall }: StyleContext): string {
  const small = tall || size > 260; // figures on a big board are small, and need fewer layers
  const T = tall ? 5 : small ? 3.3 : 2.7; // one thread
  const dash: Attributes = { ...BUTT, 'stroke-dasharray': `${n1(T * 0.72)} ${n1(T * 0.3)}` };
  const cord = (d: string, color: string, w: number) =>
    el(d, stroke(mix(color, '#0d0718', 0.45), w)) + (small ? '' : el(d, { ...stroke(color, w * 0.92), ...dash })) + el(d, { ...stroke(mix(color, '#ffffff', 0.32), w * 0.34), ...dash });
  const satin = (k: Mark, i: number) => {
    const poly = flatten(k.pts, true, 4);
    const [along, stretch] = reach(poly);
    const v = light(k.fill);
    const tones = [k.fill, mix(k.fill, '#ffffff', v < 0.3 ? 0.12 : 0.17), mix(k.fill, '#2a1038', v > 0.85 ? 0.05 : 0.09)];
    const threads = ['', '', '', '', ''];
    let shine = '';
    let longest = 0;
    scan(poly, stretch > 1.3 ? along + Math.PI / 2 + 0.14 : [-0.6, 0.45, -0.25][i % 3], T).forEach((row, r) => {
      for (const [a, b, len] of row) {
        if (len < 1.5) continue;
        longest = Math.max(longest, len);
        threads[(r * 2) % 5] += hop(a, b);
        if (len > (small ? 20 : 11)) shine += hop(part(a, b, 0.2), part(a, b, 0.44));
      }
    });
    // long threads are held down along the way, never twice in a row at the same height
    const stitch = T * 6;
    return el(toPath(k.pts, true), { fill: mix(k.fill, '#1a0c2e', v > 0.8 ? 0.2 : 0.34) }) + threads.map((d, n) => d && el(d, {
      ...stroke(tones[n % 3], T * 0.88), ...BUTT, ...(longest > stitch * 1.7 ? { 'stroke-dasharray': `${n1(stitch)} ${n1(T * 0.2)}`, 'stroke-dashoffset': n1([0, 0.62, 0.21, 0.83, 0.42][n] * stitch) } : {}),
    })).join('') + (shine && el(shine, { ...stroke('#ffffff', T * 0.3), 'stroke-opacity': v < 0.3 ? 0.2 : 0.34 }));
  };
  const W = tall ? 30 : 27;
  const border = mix(mainFill(marks, ink), ink, 0.38);
  const wrap = { 'stroke-dasharray': `${n1(T * 0.95)} ${n1(T * 0.32)}`, ...BUTT };
  return backing(marks, [
    { ...stroke('#1a0c2e', W + 1), 'stroke-opacity': 0.16, transform: 'translate(0 2.5)' },
    stroke(mix(border, '#0d0718', 0.45), W), { ...stroke(border, W - 0.8), ...wrap },
    ...(tall ? [] : [{ ...stroke(mix(border, '#ffffff', 0.24), W - 5), ...wrap }]), stroke(mix(border, '#0d0718', 0.5), W - 9.5), stroke('#fbf1de', W - 11),
  ]) + sew(marks, (k, i) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'shape') return satin(k, i) + cord(d, mix(ink, '#ffffff', 0.12), 5 * weight);
    if (k.kind === 'patch') return satin(k, i);
    if (k.kind === 'line') return cord(d, light(k.fill) < 0.3 ? mix(k.fill, '#ffffff', 0.12) : k.fill, 4.4 * weight * k.w);
    if (k.kind === 'glint') return el(d, { fill: '#ffffff' });
    const across = scan(flatten(k.pts, true, 3), 0.3, T * (k.kind === 'blush' ? 1.25 : 0.8)).flat().filter(([, , len]) => len > 1).map(([a, b]) => hop(a, b)).join('');
    if (k.kind === 'blush') return across && el(across, { ...stroke(k.fill, T * 0.8) });
    return el(d, { fill: mix(k.fill, '#000000', 0.25) }) + (across && el(across, { ...stroke(mix(k.fill, '#ffffff', 0.16), T * 0.5) }));
  });
}

/** Hard enamel between walls of gold, polished flat, so one long reflection crosses all of it. */
export function pin(marks: Mark[], { weight, tall }: StyleContext): string {
  const wall = (d: string, w: number) =>
    el(d, stroke('#6a430f', w)) + el(d, stroke('#d39c33', w * 0.76)) + (tall ? '' : el(d, { ...stroke('#f2cd6c', w * 0.36), transform: 'translate(-.3 -.4)' })) +
    el(d, { ...stroke('#fff8d8', w * 0.24), 'stroke-dasharray': '34 11 7 38', transform: 'translate(-.4 -.5)' });
  const W = 5.4 * weight + 9;
  return backing(marks, [
    { ...stroke('#1a0c2e', W + 1), 'stroke-opacity': 0.22, transform: 'translate(1 3.4)' }, { ...stroke('#7a4f14', W), transform: 'translate(.3 1.6)' }, stroke('#b27a22', W), stroke('#ffe9a3', W - 1.8), stroke('#dda83f', W - 4),
  ]) + sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'line') return light(k.fill) < 0.3 ? el(d, stroke(k.fill, 4.2 * weight * k.w)) : wall(d, 4.2 * weight * k.w);
    if (k.kind === 'glint') return el(d, { fill: '#ffffff' });
    if (k.kind === 'dot') return el(d, { fill: k.fill });
    const enamel = light(k.fill) > 0.95 ? '#f3f1f6' : k.fill;
    const v = light(enamel);
    const shine = perimeter(k.pts, true) > 24 ? gloss(k, tall) : '';
    const lit = el(d, { fill: enamel }) + (shine && el(shine, { fill: '#ffffff', 'fill-opacity': v < 0.3 ? 0.2 : v > 0.9 ? 0.85 : 0.34 }));
    return k.kind === 'shape' ? lit + wall(d, 5.4 * weight) : lit;
  });
}

/** Gingerbread, flooded with icing and piped in white. */
export function biscuit(marks: Mark[], { ink, weight, rand, tall }: StyleContext): string {
  const W = tall ? 28 : 25;
  const choc = mix(ink, '#3b1708', 0.75);
  const pipe = (d: string, w: number, color = '#fffaf0') =>
    el(d, { ...stroke(mix(color, '#5a2a12', 0.42), w * 1.12), transform: 'translate(.3 .9)' }) + (tall ? el(d, stroke(color, w)) : el(d, stroke(mix(color, '#b98a5e', 0.2), w)) + el(d, { ...stroke(mix(color, '#ffffff', 0.6), w * 0.5), transform: 'translate(-.3 -.5)' }));
  const ice = (k: Mark) => {
    const fill = light(k.fill) < 0.24 ? mix(choc, '#ffffff', 0.06) : light(k.fill) > 0.95 ? '#fffdf8' : mix(k.fill, '#ffffff', 0.1);
    const d = toPath(k.pts, k.closed);
    const size = perimeter(k.pts, true);
    let out = el(d, { fill }) + el(d, { ...stroke(deepen(fill, light(fill) > 0.9 ? 0.12 : 0.2), k.kind === 'shape' ? 9 * weight : 2.4) });
    if (size > 70) {
      // still wet: a long highlight, and a drop of one after it
      const worm = gleam(k, k.kind === 'shape' ? 7.6 : 5, -2.2);
      if (worm.length > 3) {
        const long = worm.slice(Math.floor(worm.length * 0.12), Math.ceil(worm.length * 0.7));
        const drop = worm[Math.min(worm.length - 1, Math.ceil(worm.length * 0.88))];
        out += el(`${long.length > 1 ? toPath(long.filter((_, i) => i % 3 === 0 || i === long.length - 1), false) : ''}M${at(drop)}h.1`, { ...stroke('#ffffff', Math.min(3.4, 1.4 + size / 140)), 'stroke-opacity': light(fill) < 0.3 ? 0.4 : 0.78 });
      }
    }
    return out;
  };
  // crumbs belong to the part they are baked into, so that they move with it
  const solid = marks.filter((k) => k.kind === 'shape').map((k) => flatten(k.pts, true, 8));
  const crumbs = tall ? [] : marks.filter((k) => k.kind === 'shape').map((k) => {
    const d = ['', ''];
    for (const p of inset(flatten(k.pts, true, 5), -8.2)) {
      if (rand() < 0.4 && !solid.some((poly) => poly.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 6.2) || inside(poly, p[0], p[1]))) d[rand() < 0.6 ? 0 : 1] += `M${at([p[0] + rand() * 2 - 1, p[1] + rand() * 2 - 1])}h.1`;
    }
    return { parts: k.parts, d };
  });
  return backing(marks, [
    { ...stroke('#2b1204', W + 1), 'stroke-opacity': 0.2, transform: 'translate(0 3.4)' }, { ...stroke('#7d3f14', W), transform: 'translate(0 1.4)' }, stroke('#a35a22', W), stroke('#c67a36', W - 3), stroke('#d58d48', W - 7),
  ]) + sew(crumbs, ({ d }) => d.map((dots, i) => dots && el(dots, stroke('#8f4a18', i ? 1.9 : 1.1))).join('')) + sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'shape') return ice(k) + pipe(d, 4.6 * weight);
    if (k.kind === 'patch' || k.kind === 'blush') return ice(k);
    if (k.kind === 'line') return light(k.fill) < 0.3 ? el(d, stroke(choc, 4 * weight * k.w)) + el(d, { ...stroke(mix(choc, '#ffffff', 0.3), 1 * weight * k.w), transform: 'translate(-.4 -.6)' }) : pipe(d, 3.8 * weight * k.w, k.fill);
    return el(d, { fill: k.kind === 'glint' ? '#ffffff' : choc });
  });
}

/** Cobalt on white glaze, one drawing to a tile. A wide scene runs over a whole wall of them. */
export function tile(marks: Mark[], { ink, weight, rand, size, tall, cut }: StyleContext): string {
  const GLAZE = '#f6f4ec';
  const side = tall ? size / Math.round(size / 120) : size;
  const line = mix(ink, '#0a1233', 0.3);
  const wash = (v: number) => (v > 0.93 ? GLAZE : mix(ink, GLAZE, v > 0.78 ? 0.82 : v > 0.6 ? 0.66 : v > 0.36 ? 0.44 : 0.12));
  let ground = '';
  let crack = '';
  for (let y = 0; !cut && y < (tall ?? size); y += side) for (let x = 0; x < size - 1; x += side) {
    const r = side * 0.02;
    const box = (i: number) => `M${n1(x + i + r)} ${n1(y + i)}h${n1(side - 2 * i - 2 * r)}q${r} 0 ${r} ${r}v${n1(side - 2 * i - 2 * r)}q0 ${r} ${-r} ${r}h${n1(-(side - 2 * i - 2 * r))}q${-r} 0 ${-r} ${-r}v${n1(-(side - 2 * i - 2 * r))}q0 ${-r} ${r} ${-r}z`;
    ground += el(box(side * 0.004), { fill: '#c9c4b3' }) + el(box(side * 0.012), { fill: mix(GLAZE, '#dfe4ea', rand() * 0.55) });
    ground += el(`M${n1(x + side * 0.03)} ${n1(y + side * 0.94)}V${n1(y + side * 0.03)}H${n1(x + side * 0.94)}`, stroke('#ffffff', side * 0.009));
    // the glaze has had three hundred years to craze
    for (let i = 0; i < (tall ? 2 : 6); i++) {
      let [px, py] = [x + rand() * side, y + rand() * side];
      let turn = rand() * 6.3;
      crack += `M${n1(px)} ${n1(py)}`;
      for (let s = 0; s < 4; s++) {
        turn += (rand() - 0.5) * 1.3;
        [px, py] = [Math.min(x + side * 0.97, Math.max(x + side * 0.03, px + Math.cos(turn) * side * 0.1)), Math.min(y + side * 0.97, Math.max(y + side * 0.03, py + Math.sin(turn) * side * 0.1))];
        crack += `L${n1(px)} ${n1(py)}`;
      }
    }
    if (!tall) {
      // the old corner flourish, which joins into a flower where four tiles meet
      const leaf = 'M9 9c9 1 17 5 20 13 -9 0 -17-4-20-13zM9 9c3 8 1 17-3 24 -4-8-3-17 3-24zM9 9c8 3 17 1 24-3 -8-4-17-3-24 3z';
      for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [size, 0, -1, 1], [0, size, 1, -1], [size, size, -1, -1]]) {
        ground += el(leaf, { fill: mix(ink, GLAZE, 0.3), stroke: line, 'stroke-width': 0.8, transform: `translate(${cx} ${cy}) scale(${sx * 0.86} ${sy * 0.86})` }) + el('M34 9q5-3 10 0M9 34q-3 5 0 10', { ...stroke(line, 1.5), transform: `translate(${cx} ${cy}) scale(${sx * 0.86} ${sy * 0.86})` });
      }
    }
  }
  const painting = sew(marks, (k, i) => {
    const v = light(k.fill);
    if (k.kind === 'shape' || k.kind === 'patch') {
      const tone = wash(v);
      const d = toPath(wobble(flatten(k.pts, true, 12), true, 0.7, rand), true);
      const length = perimeter(k.pts, true);
      let out = el(d, tone === GLAZE ? { fill: GLAZE } : { fill: tone, stroke: mix(tone, ink, 0.22), 'stroke-width': 1.6 });
      if (length > 80) {
        // the second coat, laid on in strokes down the side away from the window
        let strokes = '';
        for (const [a, b, len] of scan(flatten(k.pts, true, 5), 0.55, tall ? 5.2 : 3.5).flat()) {
          if (len < 12) continue;
          strokes += hop(part(a, b, 1 - Math.min(0.5, 24 / len) * (0.5 + rand() * 0.8)), part(a, b, 1 - 2.2 / len));
        }
        if (strokes) out += el(strokes, { ...stroke(v < 0.36 ? '#ffffff' : ink, tall ? 2.6 : 2), 'stroke-opacity': v < 0.36 ? 0.16 : v > 0.93 ? 0.16 : 0.26 });
      }
      return out + el(ribbon(k, (k.kind === 'shape' ? 4.4 : 2.4) * weight, rand, 0.9, tall ? 11 : 6), { fill: line });
    }
    const onDark = light(beneath(marks, i)) < 0.36;
    if (k.kind === 'blush') {
      const [x, y] = middle(k);
      const h = (bounds(k.pts).y1 - bounds(k.pts).y0) * 0.42;
      return el([-1, 0, 1].map((n) => `M${n1(x + n * h * 1.1 + h * 0.4)} ${n1(y - h)}l${n1(-h * 0.8)} ${n1(h * 2)}`).join(''), stroke(onDark ? GLAZE : ink, 1.5));
    }
    if (k.kind === 'line') return el(ribbon(k, 4.6 * weight * k.w, rand, 0.6, tall ? 9 : 6), { fill: onDark ? GLAZE : line });
    return el(toPath(k.pts, true), { fill: k.kind === 'glint' || onDark ? GLAZE : line });
  });
  if (cut) return painting;
  return `<g>${ground}${el(crack, { ...stroke('#8d8a78', tall ? 0.9 : 0.6), 'stroke-opacity': 0.34 })}</g>${tall ? painting : `<g transform="${centred(marks, size, (pts) => {
    const b = bounds(pts);
    return Math.min(0.86, (size * 0.68) / (b.x1 - b.x0), (size * 0.72) / (b.y1 - b.y0));
  })}">${painting}</g>`}`;
}

/** The nearest colour a tube of gas can glow in. */
function lit(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [lo, hi] = [Math.min(r, g, b), Math.max(r, g, b)];
  if (hi - lo < 34) return hi > 150 ? '#ffe9cf' : '#8f7bff';
  return '#' + [r, g, b].map((v) => Math.round(70 + ((v - lo) / (hi - lo)) * 185).toString(16).padStart(2, '0')).join('');
}
/** Bent glass on a black board. */
export function neon(marks: Mark[], { ink, weight, rand, size, tall }: StyleContext): string {
  const BOARD = mix(ink, '#0c0914', 0.8);
  /** Glass tube in its own light. Tubes end, so a long outline has a short dark gap somewhere. */
  const tube = (k: Mark, w: number) => {
    const c = lit(k.fill);
    const d = toPath(k.pts, k.closed);
    const length = perimeter(k.pts, k.closed);
    const gap = Math.round((w * 4.6 * 100) / length);
    const ends: Attributes = k.closed && length > 90 ? { pathLength: 100, 'stroke-dasharray': `${100 - gap} ${gap}`, 'stroke-dashoffset': Math.round(rand() * 100) } : {};
    const halo = tall ? (length < 90 ? [[3, 0.24]] : [[5, 0.13], [2.8, 0.26]]) : size > 260 ? [[6, 0.09], [4, 0.13], [2.5, 0.26]] : [[8, 0.05], [5.6, 0.08], [3.8, 0.13], [2.4, 0.26]];
    return halo.map(([by, o]) => el(d, { ...stroke(c, w * by), 'stroke-opacity': o, ...ends })).join('') + el(d, { ...stroke(c, w * 1.25), ...ends }) + el(d, { ...stroke(mix(c, '#ffffff', 0.82), w * 0.55), ...ends });
  };
  const w = (tall ? 4.4 : 3.5) * weight;
  return backing(marks, [
    { ...stroke('#1a0c2e', 37), 'stroke-opacity': 0.2, transform: 'translate(0 4)' }, stroke(mix(BOARD, '#ffffff', 0.34), 36), stroke(mix(BOARD, '#ffffff', 0.07), 34), stroke(BOARD, 30),
  ]) + sew(marks, (k) => {
    if (k.kind === 'shape') return el(toPath(k.pts, true), { fill: BOARD }) + tube(k, w);
    if (k.kind === 'patch') return perimeter(k.pts, true) > 40 ? tube(k, w * 0.62) : el(toPath(k.pts, true), { fill: lit(k.fill) });
    if (k.kind === 'line') return tube(k, w * 0.8 * Math.min(1.4, k.w));
    if (k.kind === 'glint') return '';
    return k.kind === 'blush' ? el(toPath(k.pts, true), { fill: lit(k.fill), 'fill-opacity': 0.5 }) : el(toPath(k.pts, true), { fill: '#fff4de', stroke: '#ffd9a0', 'stroke-width': n1(w * 1.6), 'stroke-opacity': 0.3 });
  });
}

const SPOT = ['#ffd800', '#ff4b9b', '#1f6fe0'];
const absorbs = SPOT.map((hex) => [1, 3, 5].map((i) => 1 - parseInt(hex.slice(i, i + 2), 16) / 255));
const mixes = new Map<string, number[]>();
/** How much yellow, pink and blue ink it takes to print a colour on white. */
function separate(hex: string): number[] {
  let best = mixes.get(hex);
  if (best) return best;
  const want = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  let miss = Infinity;
  for (let y = 0; y <= 10; y++) for (let p = 0; p <= 10; p++) for (let b = 0; b <= 10; b++) {
    const got = [y, p, b];
    const off = want.reduce((sum, w, c) => sum + (w - got.reduce((left, a, i) => left * (1 - (a / 10) * absorbs[i][c]), 1)) ** 2, 0);
    if (off < miss) (miss = off), (best = got.map((a) => a / 10));
  }
  mixes.set(hex, best!);
  return best!;
}
/** A spot ink printed over other inks, given how much of each is already on the paper. */
const over = (plate: number, under: number[]) => '#' + [0, 1, 2].map((c) => {
  const left = under.reduce((v, amount, i) => v * (1 - amount * absorbs[i][c]), 1 - absorbs[plate][c]);
  return Math.round(left * 255).toString(16).padStart(2, '0');
}).join('');
/**
 * Three spot inks through real halftone screens, each a little out of register. The heaviest ink goes
 * down first and the others take its colour, so it needs no blending and stays cheap to move.
 */
export function riso(marks: Mark[], { ink, weight, tall }: StyleContext): string {
  const PITCH = tall ? 5 : 3.2;
  const plates: [turn: number, dx: number, dy: number][] = [[0.05, 0, 0], [1.25, 1.5, -1], [0.52, -1.2, 1.2]];
  const slide = (pts: Point[], dx: number, dy: number): Point[] => pts.map(([x, y, s]) => [x + dx, y + dy, s]);
  const screen = (k: Mark, plate: number, amount: number, color: string) => {
    const [turn, dx, dy] = plates[plate];
    const pts = slide(k.pts, dx, dy);
    if (amount > 0.86) return el(toPath(pts, true), { fill: color });
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    let d = '';
    // the rows start on one grid that runs under the whole drawing, so dots line up across shapes
    const across = flatten(pts, true, 4).map(([x, y]): Point => [x * c + y * s, y * c - x * s]);
    const top = Math.min(...across.map((p) => p[1]));
    const last = Math.max(...across.map((p) => p[1]));
    for (let r = Math.ceil(top / PITCH); r * PITCH < last; r++) {
      for (const [u0, u1] of crossings(across, r * PITCH)) {
        const shift = r % 2 ? PITCH / 2 : 0;
        const from = Math.ceil((u0 - shift) / PITCH) * PITCH + shift;
        if (from > u1) continue;
        const back = (u: number) => `${n1(u * c - r * PITCH * s)} ${n1(r * PITCH * c + u * s)}`;
        d += `M${back(from)}L${back(Math.max(from + 0.01, u1))}`;
      }
    }
    return d && el(d, { ...stroke(color, PITCH * Math.sqrt((amount * 4) / Math.PI)), 'stroke-dasharray': `0 ${PITCH}` });
  };
  return sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'line') return el(d, stroke(k.fill, 3.6 * weight * k.w));
    if (k.kind === 'dot') return el(d, { fill: k.fill });
    if (k.kind === 'glint') return el(d, { fill: '#ffffff' });
    const under = [0, 0, 0];
    const print = separate(k.fill).map((amount, plate) => ({ amount, plate })).filter((p) => p.amount > 0.06).sort((a, b) => b.amount - a.amount).map(({ amount, plate }) => {
      const out = screen(k, plate, amount, over(plate, under));
      under[plate] = amount;
      return out;
    }).join('');
    return el(d, { fill: '#fffdf8' }) + print + (k.kind === 'shape' ? el(toPath(slide(k.pts, 0.4, 0.3), true), stroke(ink, 3.4 * weight)) : '');
  });
}

/** Cut glass held in lead, with the sun behind it: its colours fall on whatever it hangs in front of. */
export function glass(marks: Mark[], { ink, weight, rand, tall }: StyleContext): string {
  const LEAD = mix(ink, '#1d2129', 0.7);
  const lead = (d: string, w: number) => el(d, stroke(LEAD, w)) + el(d, { ...stroke('#8c96a6', w * 0.2), transform: 'translate(-.5 -.7)' });
  const pane = (hex: string) => {
    const v = light(hex);
    return v > 0.93 ? '#e9f3f1' : v < 0.24 ? mix(hex, '#3a4fb4', 0.55) : hex;
  };
  // eyes, nose and mouth, listed under the shape they are painted on: no cut may run through a face
  const faces = new Map<Mark, Point[]>();
  const paint = (k: Mark, i: number, known: boolean) => {
    const [x, y] = middle(k);
    for (let j = i - 1; j >= 0; j--) if ((marks[j].kind === 'shape' || marks[j].kind === 'patch') && inside(flatten(marks[j].pts, true, 6), x, y)) {
      if (!known || faces.has(marks[j])) faces.set(marks[j], [...(faces.get(marks[j]) ?? []), ...k.pts]);
      if (marks[j].kind === 'shape') return;
    }
  };
  marks.forEach((k, i) => (k.kind === 'dot' || k.kind === 'blush' || (k.kind === 'line' && perimeter(k.pts, false) < 44)) && paint(k, i, false));
  // a robot's eyes are lamps, not dots, but they are eyes where there is a mouth
  marks.forEach((k, i) => (k.kind === 'shape' || k.kind === 'patch') && perimeter(k.pts, true) < 64 && paint(k, i, true));
  const cutsOf = (k: Mark, poly: Point[], length: number): [angle: number, at: number][] => {
    if (length < (tall ? 260 : 150)) return [];
    const face = faces.get(k);
    const box = face && bounds(face);
    const corners: Point[] = box ? [[box.x0, box.y0], [box.x1, box.y0], [box.x0, box.y1], [box.x1, box.y1]] : [];
    const [along] = reach(poly);
    const cuts: [number, number][] = [];
    for (const [turn, share] of [[along + 0.16, 0.34], [along - 0.12, 0.68], [along + Math.PI / 2 - 0.2, 0.5], [along + Math.PI / 2 + 0.3, 0.24], [along + 0.5, 0.86]]) {
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const reaches = poly.map(([x, y]) => x * c + y * s);
      const [near, far] = [Math.min(...reaches), Math.max(...reaches)];
      const at = near + (far - near) * share;
      const off = corners.map(([x, y]) => x * c + y * s - at);
      if (far - near > 30 && (!off.length || Math.min(...off) > 5 || Math.max(...off) < -5)) cuts.push([turn, at]);
      if (cuts.length === (length > (tall ? 700 : 380) ? 3 : 2)) break;
    }
    return cuts;
  };
  const glaze = (k: Mark) => {
    const d = toPath(k.pts, true);
    const length = perimeter(k.pts, true);
    const color = pane(k.fill);
    const v = light(color);
    if (length < 34) return el(d, { fill: mix(color, '#ffffff', 0.12) });
    const poly = flatten(k.pts, true, 5);
    const cuts = cutsOf(k, poly, length);
    let pieces = [poly];
    for (const [turn, at] of cuts) pieces = pieces.flatMap((p) => [beyond(p, turn, at), beyond(p, turn + Math.PI, -at)].filter((q) => q.length > 2));
    let out = el(d, { fill: color });
    // no two pieces come from the same sheet
    pieces.forEach((p, i) => {
      const shift = [0.16, -0.12, 0.05, 0.24, -0.2, 0.1, -0.06, 0.2][(i + Math.floor(rand() * 8)) % 8];
      if (cuts.length) out += el(facets(p), { fill: shift > 0 ? '#ffffff' : '#10123a', 'fill-opacity': Math.abs(shift) });
    });
    // streaks in the sheet, then the edge, which is thicker and so darker
    let streaks = '';
    if (length > 60) for (const row of scan(poly, -0.95 + rand() * 0.5, tall ? 17 : 10)) for (const [a, b, len] of row) {
      if (len < 14) continue;
      const [p, q] = [part(a, b, 0.08 + rand() * 0.2), part(a, b, 0.7 + rand() * 0.22)];
      const bow = (rand() - 0.5) * 9;
      streaks += `M${at(p)}Q${n1((p[0] + q[0]) / 2 + bow)} ${n1((p[1] + q[1]) / 2 - bow)} ${at(q)}`;
    }
    if (streaks) out += el(streaks, { ...stroke('#ffffff', tall ? 6 : 3.6), 'stroke-opacity': v > 0.9 ? 0.75 : 0.2 });
    out += el(d, { ...stroke(mix(color, '#120a2c', 0.5), k.kind === 'shape' ? 13 : 7), 'stroke-opacity': 0.24 });
    const worm = tall && length < 160 ? [] : gleam(k, k.kind === 'shape' ? 8 : 5, -2.2);
    if (worm.length > 5) out += el(toPath(worm.slice(1, Math.ceil(worm.length * 0.6)).filter((_, i, all) => i % 3 === 0 || i === all.length - 1), false), { ...stroke('#ffffff', Math.min(3, 1.2 + length / 160)), 'stroke-opacity': 0.72 });
    const came = cuts.map(([turn, at]) => {
      // the part of the cut that is inside: turn the outline until the cut is level
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      return crossings(poly.map(([x, y]): Point => [y * c - x * s, x * c + y * s]), at).map(([u0, u1]) => hop([at * c - u0 * s, at * s + u0 * c], [at * c - u1 * s, at * s + u1 * c])).join('');
    }).join('');
    return out + (came && lead(came, 3.6 * weight));
  };
  const color = together(marks.filter((k) => k.kind === 'shape'));
  const fallen = sew(color, (run) => run.marks.map((k) => el(toPath(k.pts, true), { fill: mix(pane(k.fill), '#ffffff', 0.2) })).join(''));
  return `<g opacity=".3" transform="translate(${tall ? '12 14' : '9 12'})">${fallen}</g>${backing(marks, [stroke(LEAD, 10 * weight)])}` + sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'shape') return glaze(k) + lead(d, 5.6 * weight);
    if (k.kind === 'patch') return glaze(k) + (perimeter(k.pts, true) > 40 ? lead(d, 2.8 * weight) : '');
    if (k.kind === 'line') return light(k.fill) < 0.3 ? el(d, stroke(LEAD, 4 * weight * k.w)) : lead(d, 4 * weight * k.w + 4) + el(d, stroke(pane(k.fill), 4 * weight * k.w));
    if (k.kind === 'blush') return el(d, { fill: k.fill, 'fill-opacity': 0.7 });
    return el(d, { fill: k.kind === 'glint' ? '#ffffff' : LEAD });
  });
}

/** Counted cross-stitch on cream cloth. A single drawing is still in its hoop. */
export function stitch(marks: Mark[], { ink, size, tall, cut }: StyleContext): string {
  const { layers, GRID, ROWS } = gridOf(marks, { ink, size, tall });
  const cells = `scale(${+CELL.toFixed(4)})`;
  const IN = 0.17; // how far a stitch stays inside its cell
  const legs = { 'stroke-dasharray': `${+(Math.SQRT2 * (1 - IN * 2)).toFixed(3)} ${+(Math.SQRT2 * IN * 2).toFixed(3)}` };
  const work = sew(layers, ({ grid }) => {
    // stitches that follow each other down a diagonal are one stroke, and the dash takes them apart again
    const threads = new Map<string, [down: string, up: string]>();
    const follow = (x: number, y: number, dx: 1 | -1) => {
      const c = grid[y * GRID + x]!;
      const same = (n: number) => x + dx * n >= 0 && x + dx * n < GRID && y + n >= 0 && y + n < ROWS && grid[(y + n) * GRID + x + dx * n] === c;
      if (same(-1)) return;
      let n = 1;
      while (same(n)) n++;
      const pair = threads.get(c) ?? ['', ''];
      const long = String(+(n - IN * 2).toFixed(2)).replace(/^0/, '');
      pair[dx > 0 ? 0 : 1] += `M${dx > 0 ? x : x + 1} ${y}l${dx > 0 ? `${long} ` : `-${long} `}${long}`;
      threads.set(c, pair);
    };
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < GRID; x++) if (grid[y * GRID + x]) (follow(x, y, 1), follow(x, y, -1));
    const ground = tiles(grid.map((c) => c && mix(c, light(c) > 0.8 ? '#7a6444' : '#120a1e', light(c) > 0.8 ? 0.42 : 0.46)), GRID, ROWS).replaceAll('/>', ` transform="${cells}"/>`);
    return ground + [...threads].map(([c, [down, up]]) => {
      const over = light(c) < 0.3 ? mix(c, '#ffffff', 0.2) : mix(c, '#ffffff', 0.12);
      return el(down, { ...stroke(mix(c, '#120a1e', 0.1), 1), 'stroke-width': 0.32, ...legs, transform: `${cells} translate(${IN} ${IN})` }) + el(up, { ...stroke(over, 1), 'stroke-width': 0.32, ...legs, transform: `${cells} translate(-${IN} ${IN})` });
    }).join('');
  });
  if (cut) return work;
  const CLOTH = '#f4ecd9';
  const holes = { ...stroke('#ab966c', 1), 'stroke-width': 0.24, 'stroke-dasharray': '0 1', transform: cells };
  if (tall) return `<g>${el(`M0 0h${size}v${tall}h${-size}z`, { fill: CLOTH })}${el(Array.from({ length: ROWS + 1 }, (_, i) => `M0 ${i}h${GRID}`).join(''), holes)}</g>${work}`;
  const c = size / 2;
  const wood = size / 200;
  const R = c - 10 * wood;
  const ring = (radius: number) => `M${n1(c - radius)} ${n1(c + wood)}a${n1(radius)} ${n1(radius)} 0 1 0 ${n1(radius * 2)} 0a${n1(radius)} ${n1(radius)} 0 1 0 ${n1(-radius * 2)} 0z`;
  const place = centred(marks, size, (pts, x, y) => Math.min(0.92, (R - 13 * wood) / Math.max(...pts.map((p) => Math.hypot(p[0] - x, p[1] - y)))));
  // holes all the way out to the ring, on the grid the stitches sit on
  const [tx, ty, by] = place.match(/-?[\d.]+/g)!.map(Number);
  const rows: string[] = [];
  const [mx, my, r] = [(c - tx) / by / CELL, (c + wood - ty) / by / CELL, (R - 3 * wood) / by / CELL];
  for (let y = Math.ceil(my - r); y <= my + r; y++) {
    const w = Math.sqrt(Math.max(0, r * r - (y - my) ** 2));
    rows.push(`M${Math.ceil(mx - w)} ${y}h${Math.max(0, Math.floor(mx + w) - Math.ceil(mx - w))}`);
  }
  const hoop = el(ring(R), { ...stroke('#3d210c', 11 * wood), 'stroke-opacity': 0.18, transform: 'translate(1.5 4)' }) + el(ring(R), stroke('#8d5a2b', 11 * wood)) + el(ring(R), stroke('#c98f55', 9.4 * wood)) + el(ring(R + 1.8 * wood), stroke('#e7bd86', 3 * wood)) +
    el(ring(R + 3 * wood), { ...stroke('#a9713a', 0.7), 'stroke-dasharray': '46 9 80 14 30 6' }) + el(ring(R - wood), { ...stroke('#a9713a', 0.7), 'stroke-dasharray': '70 12 34 8' }) + el(ring(R - 2.6 * wood), { ...stroke('#7c4c20', 0.9), 'stroke-opacity': 0.75 });
  const screw = `<g transform="translate(${c} ${n1(c - R)}) scale(${wood})">${el('M-9-6h18v13h-18z', { fill: '#c99a3c', stroke: '#7d5a1a', 'stroke-width': 1.2 })}${el('M-15 .4h30', stroke('#8d6a24', 3.4))}${el('M-15-.4h30', stroke('#f0cf83', 1.1))}${el('M12.4-3.6v8M15.8-3.6v8', stroke('#a67c2c', 2.2))}</g>`;
  return `<g>${el(ring(R), { fill: CLOTH })}<g transform="${place}">${el(rows.join(''), holes)}</g>${el(ring(R - 7 * wood), { ...stroke('#6b5433', 5 * wood), 'stroke-opacity': 0.13 })}${hoop}${screw}</g><g transform="${place}">${work}</g>`;
}
