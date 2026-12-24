import { flatten, perimeter, scan, toPath, wobble } from './geometry.ts';
import type { Span } from './geometry.ts';
import type { Mark, Point, Style, StyleContext } from './types.ts';
import { beneath, el, n1, pass, sew, slashes, stroke, together } from './brush.ts';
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

function crayon(marks: Mark[], { ink, weight, rand, tall }: StyleContext): string {
  const broad = tall ? 1.7 : 1; // bigger strokes on wide artboards
  const scribble = (k: Mark, gap: number, width: number, color: string) => {
    let d = '';
    let last: Point | null = null;
    let flip = false;
    for (const row of scan(flatten(k.pts, true, 5), -0.75 + (rand() - 0.5) * 0.3, gap)) {
      for (const [a, b, len] of row) {
        if (len < 2) continue;
        const pull = Math.min(len * 0.2, 1 + rand() * 3) / len;
        let [p, q]: [Point, Point] = [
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
  return sew(marks, (k) => {
    const small = perimeter(k.pts, k.closed) < 60;
    if (k.kind === 'line') return el(pass(k, 1.2, rand), stroke(k.fill === ink ? mix(ink, '#ffffff', 0.12) : k.fill, 4.4 * weight * k.w));
    if (k.kind === 'dot' || k.kind === 'glint') return el(toPath(wobble(k.pts, true, 1, rand), true), { fill: k.fill });
    // white and cream wax would vanish on paper, so they are shaded instead
    const wax = light(k.fill) > 0.97 ? '#dfe4f1' : light(k.fill) > 0.93 ? mix(k.fill, '#e6b984', 0.4) : k.fill;
    if (k.kind === 'blush') return scribble(k, 4, 2.6, wax);
    const base = el(toPath(wobble(flatten(k.pts, true, 14), true, 1, rand), true), { fill: mix(k.fill, '#ffffff', small ? 0.1 : 0.58) });
    const wax2 = small ? '' : scribble(k, 6 * broad, 3.9 * broad, wax);
    if (k.kind === 'patch') return base + wax2;
    const edge = deepen(light(k.fill) > 0.97 ? k.fill : wax, 0.5);
    return base + wax2 + el(pass(k, 1.8, rand), stroke(edge, 3.6 * weight)) + (small ? '' : el(pass(k, 2.6, rand), stroke(edge, 1.7 * weight)));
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

function sticker(marks: Mark[], { ink, weight }: StyleContext): string {
  const w = 5 * weight;
  const rim = marks.filter((k) => k.kind === 'shape' || k.kind === 'line');
  const runs = together(rim);
  const edge = (color: string, width: number) => sew(runs, (run) => el(run.marks.map((k) => toPath(k.pts, k.closed)).join(''), stroke(color, width)));
  return edge('#cfd3e2', w + 17) + edge('#ffffff', w + 13.5) + sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'shape') return el(d, { fill: k.fill, stroke: ink, 'stroke-width': n1(w) });
    if (k.kind === 'line') return el(d, stroke(k.fill, w * 0.85 * k.w));
    return el(d, { fill: k.fill });
  });
}

function candy(marks: Mark[], { ink, weight }: StyleContext): string {
  const soft = mix(ink, '#7a3f78', 0.45);
  return sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    const milk = mix(k.fill, '#ffffff', light(k.fill) < 0.3 ? 0.22 : 0.34);
    if (k.kind === 'shape') return el(d, { fill: milk, stroke: deepen(milk, 0.3), 'stroke-width': n1(5.4 * weight) });
    if (k.kind === 'line') return el(d, stroke(k.fill === ink ? soft : milk, 4.6 * weight * k.w));
    if (k.kind === 'dot') return el(d, { fill: soft });
    return el(d, { fill: k.kind === 'glint' ? '#ffffff' : milk });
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

/** Poster flat: no outlines, a deeper band of the same hue on the side away from the light. */
function flat(marks: Mark[]): string {
  return sew(marks, (k) => {
    const d = toPath(k.pts, k.closed);
    if (k.kind === 'line') return el(d, stroke(k.fill, 3.6 * k.w));
    if (k.kind !== 'shape') return el(d, { fill: k.fill });
    const paper = light(k.fill) > 0.97 ? '#f3f0fb' : k.fill;
    let out = el(d, { fill: paper });
    // follow the far edge only while it is one continuous side
    let rows: Span[] = [];
    let run: Span[] = [];
    for (const row of scan(flatten(k.pts, true, 4), 0.2, 5)) {
      const span = row[row.length - 1];
      const last = run[run.length - 1];
      if (!span || (last && Math.hypot(last[1][0] - span[1][0], last[1][1] - span[1][1]) > 14)) run = [];
      if (span) run.push(span);
      if (run.length > rows.length) rows = run;
    }
    if (rows.length > 4) {
      const outer = rows.map(([, b]) => b);
      const inner = rows.map(([a, b, len], i): Point => {
        const swell = Math.sin(((i + 0.5) / rows.length) * Math.PI);
        const t = Math.min(0.3, 20 / len) * swell;
        return [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t];
      });
      const thin = (list: Point[]) => list.filter((_, i) => i % 3 === 0 || i === list.length - 1);
      const shade = light(k.fill) < 0.3 ? mix(k.fill, '#ffffff', 0.12) : mix(k.fill, light(k.fill) > 0.9 ? '#8f86b8' : '#7a1f4e', light(k.fill) > 0.9 ? 0.26 : 0.2);
      out += el(toPath([...thin(outer), ...thin(inner).reverse()], true), { fill: shade });
    }
    return out;
  });
}

const bitmap = (marks: Mark[], o: StyleContext) => pixel(marks, { ...o, bits: true });

export type StyleId = 'doodle' | 'crayon' | 'line' | 'lino' | 'sticker' | 'candy' | 'flat' | 'pencil' | 'pixel' | 'bitmap' | 'patch' | 'pin' | 'biscuit' | 'tile' | 'neon' | 'riso' | 'glass' | 'stitch';
export const STYLES: Record<StyleId, Style> = {
  doodle: { label: 'Doodle', draw: doodle, live: true },
  crayon: { label: 'Crayon', draw: crayon, live: true },
  line: { label: 'Line', draw: line, live: true, mono: true, ink: '#5b2a14' },
  lino: { label: 'Linocut', draw: lino, live: true, mono: true },
  sticker: { label: 'Sticker', draw: sticker, pad: 12 },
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
