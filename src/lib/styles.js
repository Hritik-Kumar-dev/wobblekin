import { bounds, flatten, inside, perimeter, scan, toPath, wobble } from './geometry.js';
import { deepen, light, mix } from './color.js';

const el = (d, attrs) =>
  `<path d="${d}"${Object.entries(attrs).map(([k, v]) => ` ${k}="${v}"`).join('')}/>`;
const n1 = (n) => +n.toFixed(1);
const stroke = (color, width) => ({ fill: 'none', stroke: color, 'stroke-width': n1(width) });
const middle = (k) => {
  if (!k.closed) return k.pts[k.pts.length >> 1];
  const b = bounds(k.pts);
  return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2];
};
/** The fill directly underneath a mark, so eyes stay visible on dark fur. */
const beneath = (marks, i) => {
  const [x, y] = middle(marks[i]);
  for (let j = i - 1; j >= 0; j--) {
    const k = marks[j];
    if ((k.kind === 'shape' || k.kind === 'patch' || k.kind === 'dot') && inside(flatten(k.pts, true, 6), x, y)) return k.fill;
  }
  return '#ffffff';
};

/**
 * One pass of the pen. Long outlines are drawn in a few strokes with small lifts between
 * them (lifts = true), or in one go that runs slightly past its own start.
 */
function pass(k, amount, rand, lifts = false) {
  const pts = flatten(k.pts, k.closed, lifts ? 6 : 11);
  const moved = wobble(pts, k.closed, amount, rand);
  if (!k.closed || pts.length < 12) return toPath(moved, k.closed);
  const from = Math.floor(rand() * moved.length);
  const run = [...moved.slice(from), ...moved.slice(0, from)];
  if (lifts && run.length > 26) {
    const strokes = run.length > 60 ? 3 : 2;
    const cuts = Array.from({ length: strokes }, (_, i) => Math.round(((i + (i ? (rand() - 0.5) * 0.5 : 0)) / strokes) * run.length));
    return cuts.map((c, i) => {
      const part = run.slice(c, (cuts[i + 1] ?? run.length) - 1);
      return toPath(part.filter((p, j) => p[2] || j % 2 === 0 || j === part.length - 1), false);
    }).join('');
  }
  const [a, b] = run;
  const slip = amount * 1.2;
  const near = (p, r) => [p[0] + r * (rand() - 0.5), p[1] + r * (rand() - 0.5), p[2]];
  return toPath([...run, near(a, slip), near(b, slip * 2)], false);
}

const slashes = (k, color, w) => {
  const [x, y] = middle(k);
  const h = (bounds(k.pts).y1 - bounds(k.pts).y0) * 0.45;
  return el([-1, 0, 1].map((i) => `M${n1(x + i * h * 1.1 + h * 0.35)} ${n1(y - h)}l${n1(-h * 0.7)} ${n1(h * 2)}`).join(''), stroke(color, w));
};

function doodle(marks, { ink, weight, rand }) {
  return marks.map((k) => {
    const w = 3.6 * weight;
    if (k.kind === 'shape') {
      const fill = el(toPath(wobble(flatten(k.pts, true, 14), true, 0.9, rand), true), { fill: k.fill });
      const second = perimeter(k.pts, true) > 150 ? el(pass(k, 2.1, rand), stroke(ink, w * 0.42)) : '';
      return fill + el(pass(k, 1.3, rand), stroke(ink, w)) + second;
    }
    if (k.kind === 'line') return el(pass(k, 0.9, rand), stroke(k.fill, w * k.w));
    return el(toPath(wobble(k.pts, true, 0.7, rand), true), { fill: k.fill });
  }).join('');
}

function crayon(marks, { ink, weight, rand }) {
  const scribble = (k, gap, width, color) => {
    let d = '';
    let last = null;
    let flip = false;
    for (const row of scan(flatten(k.pts, true, 5), -0.75 + (rand() - 0.5) * 0.3, gap)) {
      for (const [a, b, len] of row) {
        if (len < 2) continue;
        const pull = Math.min(len * 0.2, 1 + rand() * 3) / len;
        let [p, q] = [
          [a[0] + (b[0] - a[0]) * pull, a[1] + (b[1] - a[1]) * pull],
          [b[0] + (a[0] - b[0]) * pull, b[1] + (a[1] - b[1]) * pull],
        ];
        if (flip) [p, q] = [q, p];
        flip = !flip;
        const near = last && row.length === 1 && Math.hypot(last[0] - p[0], last[1] - p[1]) < gap * 3.2;
        d += `${near ? 'L' : 'M'}${n1(p[0])} ${n1(p[1])}L${n1(q[0])} ${n1(q[1])}`;
        last = q;
      }
    }
    return d ? el(d, stroke(color, width)) : '';
  };
  return marks.map((k) => {
    const small = perimeter(k.pts, k.closed) < 60;
    if (k.kind === 'line') return el(pass(k, 1.2, rand), stroke(k.fill === ink ? mix(ink, '#ffffff', 0.12) : k.fill, 4.4 * weight * k.w));
    if (k.kind === 'dot' || k.kind === 'glint') return el(toPath(wobble(k.pts, true, 1, rand), true), { fill: k.fill });
    // white and cream wax would vanish on paper, so they are shaded instead
    const wax = light(k.fill) > 0.97 ? '#dfe4f1' : light(k.fill) > 0.93 ? mix(k.fill, '#e6b984', 0.4) : k.fill;
    if (k.kind === 'blush') return scribble(k, 4, 2.6, wax);
    const base = el(toPath(wobble(flatten(k.pts, true, 14), true, 1, rand), true), { fill: mix(k.fill, '#ffffff', small ? 0.1 : 0.58) });
    const wax2 = small ? '' : scribble(k, 6, 3.9, wax);
    if (k.kind === 'patch') return base + wax2;
    const edge = deepen(light(k.fill) > 0.97 ? k.fill : wax, 0.5);
    return base + wax2 + el(pass(k, 1.8, rand), stroke(edge, 3.6 * weight)) + (small ? '' : el(pass(k, 2.6, rand), stroke(edge, 1.7 * weight)));
  }).join('');
}

function line(marks, { ink, weight, rand }) {
  const w = 3.4 * weight;
  return marks.map((k, i) => {
    if (k.kind === 'shape' || k.kind === 'patch') {
      const dark = light(k.fill) < 0.28;
      if (k.kind === 'patch' && dark) return el(toPath(k.pts, true), { fill: ink });
      const edge = dark && light(beneath(marks, i)) < 0.28 ? '#ffffff' : ink;
      return el(toPath(k.pts, true), { fill: dark ? ink : '#ffffff' }) +
        el(pass(k, 0.7, rand, !dark && k.kind === 'shape'), stroke(edge, k.kind === 'patch' ? w * 0.5 : w));
    }
    const onDark = light(beneath(marks, i)) < 0.28;
    if (k.kind === 'blush') return slashes(k, onDark ? '#ffffff' : ink, w * 0.5);
    if (k.kind === 'line') return el(pass(k, 0.7, rand), stroke(onDark ? '#ffffff' : ink, w * k.w));
    if (k.kind === 'glint') return el(toPath(k.pts, true), { fill: '#ffffff' });
    return el(toPath(k.pts, true), { fill: onDark ? '#ffffff' : ink });
  }).join('');
}

function lino(marks, { ink, weight, rand }) {
  const PAPER = '#ffffff';
  const tone = (hex) => (light(hex) > 0.8 ? PAPER : ink);
  const other = (c) => (c === ink ? PAPER : ink);
  const w = 3.2 * weight;
  let lastDot = ink;
  return marks.map((k, i) => {
    const under = tone(beneath(marks, i));
    const d = () => toPath(wobble(flatten(k.pts, k.closed, 18), k.closed, 0.7, rand), k.closed);
    if (k.kind === 'shape') {
      const face = tone(k.fill);
      let out = el(d(), { fill: face, stroke: other(face), 'stroke-width': n1(w) });
      if (face === ink && perimeter(k.pts, true) > 170) {
        // gouge marks where the light would leave
        let cut = '';
        for (const row of scan(flatten(k.pts, true, 6), 0.32, 7.5)) {
          const span = row[row.length - 1];
          if (!span || span[2] < 26) continue;
          const [a, b, len] = span;
          const [from, to] = [1 - (5 + rand() * 2) / len, 1 - (12 + rand() * Math.min(12, len * 0.16)) / len];
          const p = (t) => `${n1(a[0] + (b[0] - a[0]) * t)} ${n1(a[1] + (b[1] - a[1]) * t)}`;
          cut += `M${p(from)}L${p(to)}`;
        }
        if (cut) out += el(cut, stroke(PAPER, w * 0.62));
      }
      return out;
    }
    if (k.kind === 'patch') return tone(k.fill) === under ? el(d(), stroke(other(under), w * 0.6)) : el(d(), { fill: tone(k.fill) });
    if (k.kind === 'blush') return slashes(k, other(under), w * 0.6);
    if (k.kind === 'line') return el(d(), stroke(other(under), w * 1.1 * k.w));
    if (k.kind === 'glint') return el(toPath(k.pts, true), { fill: other(lastDot) });
    lastDot = other(under);
    return el(toPath(k.pts, true), { fill: lastDot });
  }).join('');
}

function sticker(marks, { ink, weight }) {
  const w = 5 * weight;
  const rim = marks.filter((k) => k.kind === 'shape' || k.kind === 'line').map((k) => toPath(k.pts, k.closed)).join('');
  const edge = (color, width) => el(rim, { fill: 'none', stroke: color, 'stroke-width': n1(width) });
  return edge('#cfd3e2', w + 17) + edge('#ffffff', w + 13.5) + marks.map((k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'shape') return el(d, { fill: k.fill, stroke: ink, 'stroke-width': n1(w) });
    if (k.kind === 'line') return el(d, stroke(k.fill, w * 0.85 * k.w));
    return el(d, { fill: k.fill });
  }).join('');
}

function candy(marks, { ink, weight }) {
  const soft = mix(ink, '#7a3f78', 0.45);
  return marks.map((k) => {
    const d = toPath(k.pts, k.closed);
    const milk = mix(k.fill, '#ffffff', light(k.fill) < 0.3 ? 0.22 : 0.34);
    if (k.kind === 'shape') return el(d, { fill: milk, stroke: deepen(milk, 0.3), 'stroke-width': n1(5.4 * weight) });
    if (k.kind === 'line') return el(d, stroke(k.fill === ink ? soft : milk, 4.6 * weight * k.w));
    if (k.kind === 'dot') return el(d, { fill: soft });
    return el(d, { fill: k.kind === 'glint' ? '#ffffff' : milk });
  }).join('');
}

const GRID = 48;
function pixel(marks, { ink }) {
  const cell = 200 / GRID;
  const grid = Array(GRID * GRID).fill(null);
  const rims = new Set();
  const put = (x, y, c) => x >= 0 && y >= 0 && x < GRID && y < GRID && (grid[y * GRID + x] = c);
  for (const k of marks) {
    if (k.kind === 'glint') {
      const b = bounds(k.pts);
      if (b.x1 - b.x0 > 3.4) put(Math.floor(middle(k)[0] / cell), Math.floor(middle(k)[1] / cell), k.fill);
      continue;
    }
    if (k.kind === 'line') {
      for (const [x, y] of flatten(k.pts, false, 1.5)) put(Math.floor(x / cell), Math.floor(y / cell), k.fill);
      continue;
    }
    const poly = flatten(k.pts, true, 3);
    const hit = new Set();
    const box = bounds(poly);
    const [left, right] = [Math.max(0, Math.floor(box.x0 / cell)), Math.min(GRID - 1, Math.floor(box.x1 / cell))];
    const [top, bottom] = [Math.max(0, Math.floor(box.y0 / cell)), Math.min(GRID - 1, Math.floor(box.y1 / cell))];
    for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
      if (inside(poly, (x + 0.5) * cell, (y + 0.5) * cell)) hit.add(y * GRID + x);
    }
    if (!hit.size) {
      const [x, y] = middle(k);
      hit.add(Math.floor(y / cell) * GRID + Math.floor(x / cell));
    }
    const rim = k.kind === 'shape' && hit.size > 8 ? (light(k.fill) < 0.28 ? mix(ink, '#000000', 0.4) : ink) : null;
    for (const i of hit) {
      const x = i % GRID;
      if (k.kind !== 'shape' && k.kind !== 'dot' && rims.has(i)) continue;
      const edge = rim && (x === 0 || x === GRID - 1 || ![i - 1, i + 1, i - GRID, i + GRID].every((j) => hit.has(j)));
      grid[i] = edge ? rim : k.fill;
      if (k.kind === 'shape') edge ? rims.add(i) : rims.delete(i);
    }
  }
  // merge runs, then stack identical runs, one path per colour
  const paths = new Map();
  const open = new Map();
  const flush = ([x, y, w, h, c]) => paths.set(c, `${paths.get(c) ?? ''}M${x} ${y}h${w}v${h}h-${w}z`);
  for (let y = 0; y <= GRID; y++) {
    const row = new Map();
    for (let x = 0; y < GRID && x < GRID; ) {
      const c = grid[y * GRID + x];
      let w = 1;
      while (x + w < GRID && grid[y * GRID + x + w] === c) w++;
      if (c) row.set(`${x},${w},${c}`, [x, y, w, 1, c]);
      x += w;
    }
    for (const [key, run] of open) {
      if (row.has(key)) run[3]++, row.set(key, run);
      else flush(run);
    }
    open.clear();
    for (const [key, run] of row) open.set(key, run);
  }
  return [...paths].map(([fill, d]) => el(d, { fill })).join('');
}

export const STYLES = {
  doodle: { label: 'Doodle', draw: doodle, live: true },
  crayon: { label: 'Crayon', draw: crayon, live: true },
  line: { label: 'Line', draw: line, live: true, mono: true, ink: '#5b2a14' },
  lino: { label: 'Linocut', draw: lino, live: true, mono: true },
  sticker: { label: 'Sticker', draw: sticker },
  candy: { label: 'Candy', draw: candy },
  pixel: { label: 'Pixel', draw: pixel, view: GRID },
};
