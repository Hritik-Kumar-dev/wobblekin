import { flatten, inset, part, perimeter, scan, toPath, wobble } from './geometry.ts';
import type { Mark, Point, Style, StyleContext } from './types.ts';
import { beneath, el, gleam, gloss, hop, n1, pass, sew, slashes, stroke, together } from './brush.ts';
import { CELL, gridOf, tiles } from './grid.ts';
import { deepen, light, mix } from './color.ts';
import { biscuit, glass, neon, patch, pin, riso, stitch, tile } from './crafts.ts';

function doodle(marks: Mark[], { ink, weight, rand }: StyleContext): string {
  return sew(marks, (k) => {
    const w = 3.6 * weight;
    if (k.kind === 'shape') {
      const fill = el(toPath(wobble(flatten(k.pts, true, 14), true, 0.9, rand), true), { fill: k.fill });
      const second = perimeter(k.pts, true) > 150 ? el(pass(k, 2.1, rand), stroke(ink, w * 0.42)) : '';
      return fill + el(pass(k, 1.3, rand), stroke(ink, w)) + second;
    }
    if (k.kind === 'line') return el(pass(k, 0.9, rand), stroke(k.fill, w * k.w));
    return el(toPath(wobble(k.pts, true, 0.7, rand), true), { fill: k.fill });
  });
}

/** Wax on rough paper: pressed harder down the far side, and skipping over the tooth of the sheet. */
function crayon(marks: Mark[], { ink, weight, rand, size, tall }: StyleContext): string {
  const broad = tall ? 1.7 : 1; // bigger strokes on wide artboards
  const scribble = (k: Mark, gap: number, width: number, color: string, from = 0) => {
    let d = '';
    let last: Point | null = null;
    let flip = false;
    for (const row of scan(flatten(k.pts, true, 5), -0.75 + (rand() - 0.5) * 0.3, gap)) {
      for (const [a, b, len] of row) {
        if (len < (from ? 12 : 2)) continue;
        const pull = Math.min(len * 0.2, 1 + rand() * 3) / len;
        let [p, q] = [part(a, b, from ? Math.max(pull, from + (rand() - 0.5) * 0.24) : pull), part(b, a, pull)];
        if (flip) [p, q] = [q, p];
        flip = !flip;
        const near = last && row.length === 1 && Math.hypot(last[0] - p[0], last[1] - p[1]) < gap * 3.2;
        d += (near ? hop(last!, p).replace(/^M\S+ [\d.-]+?(?=l)/, '') : `M${n1(p[0])} ${n1(p[1])}`) + hop(p, q).replace(/^M\S+ [\d.-]+?(?=l)/, '');
        last = [n1(q[0]), n1(q[1])];
      }
    }
    return d ? el(d, stroke(color, width)) : '';
  };
  /** Specks of paper the wax never touched. */
  const tooth = (d: string, width: number) => el(d, { ...stroke('#ffffff', width), 'stroke-opacity': 0.55, 'stroke-dasharray': [0.1, 2.6, 0.5, 4.2, 0.1, 1.7, 0.2, 6.3, 0.9, 3.4].map((v, i) => n1(v * (i % 2 ? 0.6 + rand() * 1.1 : 1))).join(' '), 'stroke-dashoffset': n1(rand() * 20) });
  const specks = (k: Mark) => {
    const rows = ['', '', '', ''];
    scan(flatten(k.pts, true, 6), 0.5, 2.4 * broad).forEach((row) => row.forEach(([a, b, len]) => len > 6 && (rows[Math.floor(rand() * 4)] += hop(part(a, b, rand() * 0.12), b))));
    return rows.map((d) => d && tooth(d, 0.8 * broad)).join('');
  };
  return sew(marks, (k) => {
    const length = perimeter(k.pts, k.closed);
    const small = length < (tall ? 118 : size > 260 ? 116 : 60);
    const rough = length > (tall ? 560 : size > 260 ? 170 : 90);
    const line = (amount: number, color: string, w: number) => {
      const d = pass(k, amount, rand);
      return el(d, stroke(color, w)) + (w > 3 && rough && !tall ? tooth(d, 1.1) : '');
    };
    if (k.kind === 'line') return line(1.2, k.fill === ink ? mix(ink, '#ffffff', 0.12) : k.fill, 4.4 * weight * k.w);
    if (k.kind === 'dot' || k.kind === 'glint') return el(toPath(wobble(k.pts, true, 1, rand), true), { fill: k.fill });
    // white and cream wax would vanish on paper, so they are shaded instead
    const wax = light(k.fill) > 0.97 ? '#dfe4f1' : light(k.fill) > 0.93 ? mix(k.fill, '#e6b984', 0.4) : k.fill;
    if (k.kind === 'blush') return scribble(k, 4, 2.6, wax);
    const edge = deepen(light(k.fill) > 0.97 ? k.fill : wax, 0.55);
    // a small shape is one stroke round one dab of wax
    if (small) return el(pass(k, k.kind === 'shape' ? 1.4 : 1, rand), { ...(k.kind === 'shape' ? stroke(edge, 4 * weight) : {}), fill: mix(k.fill, '#ffffff', 0.1) });
    const base = el(toPath(wobble(flatten(k.pts, true, 14), true, 1, rand), true), { fill: mix(k.fill, '#ffffff', 0.4) });
    const pressed = light(k.fill) > 0.97 ? mix(wax, '#a8a2c8', 0.34) : light(k.fill) > 0.93 ? mix(wax, '#c47f4a', 0.26) : deepen(wax, light(wax) < 0.3 ? 0.1 : 0.2);
    const fill = scribble(k, 5.2 * broad, 4.4 * broad, wax) + (length > (tall ? 320 : 110) ? scribble(k, 5.8 * broad, 3.2 * broad, pressed, 0.64) : '') + (rough ? specks(k) : '');
    if (k.kind === 'patch') return base + fill;
    return base + fill + line(1.8, edge, 4 * weight) + (tall && length < 220 ? '' : line(2.6, edge, 1.8 * weight));
  });
}

function line(marks: Mark[], { ink, weight, rand }: StyleContext): string {
  const w = 3.4 * weight;
  return sew(marks, (k, i) => {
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
  });
}

function lino(marks: Mark[], { ink, weight, rand }: StyleContext): string {
  const PAPER = '#ffffff';
  const tone = (hex: string) => (light(hex) > 0.8 ? PAPER : ink);
  const other = (c: string) => (c === ink ? PAPER : ink);
  const w = 3.2 * weight;
  let lastDot = ink;
  return sew(marks, (k, i) => {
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
          const p = (t: number) => `${n1(a[0] + (b[0] - a[0]) * t)} ${n1(a[1] + (b[1] - a[1]) * t)}`;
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
  });
}

/** Die-cut vinyl: a white edge, a little height off the page, one reflection across all of it. */
function sticker(marks: Mark[], { ink, weight, tall }: StyleContext): string {
  const w = 5 * weight;
  const runs = together(marks.filter((k) => k.kind === 'shape' || k.kind === 'line')).map((run) => ({ parts: run.parts, d: run.marks.map((k) => toPath(k.pts, k.closed)).join('') }));
  const edge = (attrs: Record<string, string | number>) => sew(runs, (run) => el(run.d, attrs));
  return edge({ ...stroke('#1a1030', w + 16), 'stroke-opacity': 0.13, transform: 'translate(1 4)' }) + edge({ ...stroke('#c9ccd9', w + 16), transform: 'translate(0 .7)' }) + edge(stroke('#ffffff', w + 15)) + sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'line') return el(d, stroke(k.fill, w * 0.85 * k.w));
    if (k.kind !== 'shape' && k.kind !== 'patch') return el(d, { fill: k.fill });
    const v = light(k.fill);
    const shine = perimeter(k.pts, true) > 40 ? gloss(k, tall) : '';
    return el(d, { fill: k.fill }) + (shine && v < 0.94 ? el(shine, { fill: '#ffffff', 'fill-opacity': v < 0.3 ? 0.13 : v > 0.8 ? 0.42 : 0.24 }) : '') + (k.kind === 'shape' ? el(d, stroke(ink, w)) : '');
  });
}

/** Jelly: the colour goes deeper at the edge, light pools at the bottom, and the top is wet. */
function candy(marks: Mark[], { ink, weight, tall }: StyleContext): string {
  const soft = mix(ink, '#7a3f78', 0.45);
  const thin = (pts: Point[], from: number, to: number) => pts.slice(Math.floor(pts.length * from), Math.ceil(pts.length * to)).filter((_, i, all) => i % 3 === 0 || i === all.length - 1);
  return sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    const v = light(k.fill);
    const milk = mix(k.fill, '#ffffff', v < 0.3 ? 0.2 : 0.2);
    if (k.kind === 'line') return el(d, stroke(k.fill === ink ? soft : milk, 4.6 * weight * k.w));
    if (k.kind === 'dot') return el(d, { fill: soft });
    if (k.kind === 'glint' || k.kind === 'blush') return el(d, { fill: k.kind === 'glint' ? '#ffffff' : milk });
    const size = perimeter(k.pts, true);
    const rim = deepen(milk, v > 0.9 ? 0.4 : 0.34);
    let out = el(d, { fill: milk });
    if (size > (tall ? 110 : 60)) {
      const shape = k.kind === 'shape';
      out += el(toPath(inset(flatten(k.pts, true, 7), shape ? 4.6 : 2), true), { ...stroke(mix(milk, rim, 0.5), shape ? 5.4 : 4), 'stroke-opacity': 0.4 });
      const pool = gleam(k, k.kind === 'shape' ? 10 : 6, 1.05, 0.6);
      if (pool.length > 6) out += el(toPath(thin(pool, 0.08, 0.92), false), { ...stroke(mix(milk, '#ffffff', 0.66), Math.min(7, 2 + size / 70)), 'stroke-opacity': v < 0.3 ? 0.34 : 0.62 });
      const wet = gleam(k, k.kind === 'shape' ? 8.5 : 5.5, -2.2, 0.66);
      if (wet.length > 5) out += el(`${toPath(thin(wet, 0.06, 0.7), false)}M${wet[Math.floor(wet.length * 0.9)].slice(0, 2).map((n) => n1(n as number)).join(' ')}h.1`, { ...stroke('#ffffff', Math.min(5, 1.8 + size / 110)), 'stroke-opacity': 0.92 });
    }
    return out + (k.kind === 'shape' ? el(d, stroke(rim, 5 * weight)) : '');
  });
}

function pixel(marks: Mark[], { ink, size, tall, bits = false }: StyleContext & { bits?: boolean }): string {
  const { layers, GRID, ROWS } = gridOf(marks, { ink, size, tall });
  return sew(layers, ({ grid: cells }) => {
    if (bits) {
      // one-bit screen: ink, paper, and a checker for everything in between
      cells.forEach((c, i) => {
        if (!c || c === ink) return;
        const v = light(c);
        const checker = ((i % GRID) + Math.floor(i / GRID)) % 2;
        cells[i] = v > 0.64 || (v > 0.36 && checker) ? '#ffffff' : ink;
      });
    }
    return tiles(cells, GRID, ROWS);
  }, CELL);
}

/** Graphite: white paper forms, a heavy searching outline, shading down the far side. */
function pencil(marks: Mark[], { ink, weight, rand, accent, tall }: StyleContext): string {
  const broad = tall ? 1.8 : 1;
  const w = 3.3 * weight;
  return sew(marks, (k, i) => {
    const onDark = light(beneath(marks, i)) < 0.28;
    if (k.kind === 'shape' || k.kind === 'patch') {
      const v = light(k.fill);
      const length = perimeter(k.pts, true);
      const face = k.fill === accent ? accent : '#ffffff';
      let out = el(toPath(wobble(flatten(k.pts, true, 16), true, 0.9, rand), true), { fill: face });
      if (v < 0.4 || length > 120) {
        const full = v < 0.4;
        const gap = (full ? 2.7 : 4.2) * broad;
        let d = '';
        for (const row of scan(flatten(k.pts, true, 6), full ? -0.9 : -0.62, gap)) {
          for (const [a, b, len] of row) {
            if (len < 5) continue;
            const from = full ? 0.02 : 1 - Math.min(0.42, 26 / len) * (0.55 + rand() * 0.6);
            const at = (t: number) => `${n1(a[0] + (b[0] - a[0]) * t)} ${n1(a[1] + (b[1] - a[1]) * t)}`;
            d += `M${at(from)}L${at(1 - (1 + rand()) / len)}`;
          }
        }
        if (d) out += el(d, { ...stroke(ink, (full ? 2.5 : 0.9) * broad), ...(full ? {} : { opacity: 0.62 }) });
      }
      if (k.kind === 'patch') return out + el(pass(k, 1, rand), stroke(ink, w * 0.4));
      return out + el(pass(k, 1.5, rand), stroke(ink, w)) + (length > 120 ? el(pass(k, 2.4, rand), stroke(ink, w * 0.4)) : '');
    }
    if (k.kind === 'blush') return slashes(k, ink, w * 0.4);
    if (k.kind === 'line') return el(pass(k, 1, rand), stroke(onDark ? '#ffffff' : ink, w * k.w));
    return el(toPath(wobble(k.pts, true, 0.6, rand), true), { fill: k.kind === 'glint' || onDark ? '#ffffff' : ink });
  });
}

/** Poster flat: no outlines, and shade laid on in grain that thins out as it comes round to the light. */
function flat(marks: Mark[], { tall }: StyleContext): string {
  const PITCH = tall ? 3.6 : 2.5;
  return sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'line') return el(d, stroke(k.fill, 3.6 * k.w));
    if (k.kind !== 'shape' && k.kind !== 'patch') return el(d, { fill: k.fill });
    const v = light(k.fill);
    const paper = v > 0.97 ? '#f7f5fc' : k.fill;
    const size = perimeter(k.pts, true);
    if (size < (tall ? 110 : 64)) return el(d, { fill: paper });
    const shade = v < 0.3 ? mix(k.fill, '#ffffff', 0.18) : mix(k.fill, v > 0.9 ? '#7f74b4' : '#5a1250', v > 0.9 ? 0.34 : 0.34);
    // rows of grain start at the far edge; the closer to it, the bigger and the denser
    const rows = ['', '', ''];
    scan(inset(flatten(k.pts, true, 3), tall ? 1.7 : 1.25), 0.62, PITCH * 0.8).forEach((row, i) => {
      for (const [a, b, len] of row) {
        if (len < 7) continue;
        const reach = Math.min(len * 0.62, tall ? 34 : 30);
        const swing = 0.86 + 0.14 * Math.sin(i * 2.4);
        [1, 0.62, 0.3].forEach((share, n) => {
          const [from, to] = [(i % 2) * PITCH * 0.5, reach * share * swing];
          if (to > from) rows[n] += hop(part(b, a, from / len), part(b, a, to / len));
        });
      }
    });
    return el(d, { fill: paper }) + rows.map((r, n) => r && el(r, { ...stroke(shade, [0.75, 1.35, 2.5][n] * (tall ? 1.4 : 1)), 'stroke-dasharray': `0 ${n1(PITCH)}` })).join('');
  });
}

const bitmap = (marks: Mark[], o: StyleContext) => pixel(marks, { ...o, bits: true });

export type StyleId = 'doodle' | 'crayon' | 'line' | 'lino' | 'sticker' | 'candy' | 'flat' | 'pencil' | 'pixel' | 'bitmap' | 'patch' | 'pin' | 'biscuit' | 'tile' | 'neon' | 'riso' | 'glass' | 'stitch';
export const STYLES: Record<StyleId, Style> = {
  doodle: { label: 'Doodle', draw: doodle, live: true },
  crayon: { label: 'Crayon', draw: crayon, live: true },
  line: { label: 'Line', draw: line, live: true, mono: true, ink: '#5b2a14' },
  lino: { label: 'Linocut', draw: lino, live: true, mono: true },
  sticker: { label: 'Sticker', draw: sticker, pad: 13 },
  candy: { label: 'Candy', draw: candy },
  flat: { label: 'Flat', draw: flat },
  pencil: { label: 'Pencil', draw: pencil, live: true, mono: true, ink: '#1b1a1d' },
  pixel: { label: 'Pixel', draw: pixel, view: true },
  bitmap: { label: 'Bitmap', draw: bitmap, view: true, mono: true, ink: '#111111' },
  patch: { label: 'Patch', draw: patch, craft: true, pad: 16 },
  pin: { label: 'Pin', draw: pin, craft: true, pad: 9 },
  biscuit: { label: 'Biscuit', draw: biscuit, craft: true, pad: 16 },
  tile: { label: 'Tile', draw: tile, craft: true, full: true, live: true, mono: true, ink: '#2450a8' },
  neon: { label: 'Neon', draw: neon, craft: true, pad: 21 },
  riso: { label: 'Riso', draw: riso, craft: true, pad: 4 },
  glass: { label: 'Glass', draw: glass, craft: true, pad: 14 },
  stitch: { label: 'Stitch', draw: stitch, craft: true, full: true },
};
