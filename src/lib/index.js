import { CHARACTERS } from './characters.js';
import { bounds, flatten, rng } from './geometry.js';
import { INK, record } from './pen.js';
import { CELL, STYLES } from './styles.js';
import './people.js';
import './objects.js';

export { STYLES, INK };

const cache = new Map();
const find = (id) => {
  const c = CHARACTERS.find((k) => k.id === id);
  if (!c) throw new Error(`No character called "${id}"`);
  return c;
};
const marksOf = (id) => {
  if (!cache.has(id)) cache.set(id, record(find(id).draw, find(id).size));
  return cache.get(id);
};

/** Every character: { id, name, group, tags, size } */
export const characters = CHARACTERS.map(({ draw, ...info }) => info);

/** The colours a character uses, most used first. */
export function colorsOf(id) {
  const count = new Map();
  for (const k of marksOf(id)) {
    if (k.kind === 'shape' || k.kind === 'patch') count.set(k.fill, (count.get(k.fill) ?? 0) + 1);
  }
  return [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

/**
 * Draw a character as a standalone SVG string.
 * @param {string} id
 * @param {{style?: string, seed?: number, ink?: string, colors?: Record<string,string>,
 *          weight?: number, wiggle?: boolean, size?: number, crop?: boolean,
 *          className?: string, accent?: string, decorative?: boolean}} [options]
 */
export function draw(id, { style = 'doodle', seed = 1, ink, colors = {}, weight = 1, wiggle = false, size, crop = false, className, accent, decorative = false } = {}) {
  const look = STYLES[style];
  if (!look) throw new Error(`No style called "${style}"`);
  ink ??= look.ink ?? INK;
  const board = find(id).size;
  const marks = marksOf(id).map((k) => ({ ...k, fill: k.fill === INK ? ink : colors[k.fill] ?? k.fill }));
  const frame = (n) => look.draw(marks, { ink, weight, accent, size: board, rand: rng(`${id}/${seed}/${n}`) });

  let body = frame(0);
  if (wiggle && look.live) {
    // three drawings of the same thing, flipped through like a flick book
    body = [0, 1, 2].map((n) => {
      const values = [0, 1, 2].map((i) => (i === n ? 'inline' : 'none')).join(';');
      return `<g${n ? ' display="none"' : ''}>${frame(n)}<animate attributeName="display" values="${values}" dur=".45s" calcMode="discrete" repeatCount="indefinite"/></g>`;
    }).join('');
  }
  const cell = look.view ? CELL : 1;
  let [x, y, w, h] = [0, 0, Math.ceil(board / cell), Math.ceil(board / cell)];
  if (crop) {
    // trim to the drawing, so it can stand on an edge
    const b = bounds(marks.flatMap((k) => flatten(k.pts, k.closed, 6)));
    const pad = look.view ? 1 : style === 'sticker' ? 12 : 4;
    x = Math.floor(b.x0 / cell) - pad;
    y = Math.floor(b.y0 / cell) - pad;
    w = Math.ceil(b.x1 / cell) + pad - x;
    h = Math.ceil(b.y1 / cell) + pad - y;
  }
  const extra = look.view ? ' shape-rendering="crispEdges"' : ' stroke-linecap="round" stroke-linejoin="round"';
  const dims = size ? ` width="${size}" height="${Math.round((size * h) / w)}"` : '';
  const says = decorative ? ' aria-hidden="true"' : ` role="img" aria-label="${find(id).name}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}"${dims}${className ? ` class="${className}"` : ''} fill="none"${extra}${says}>${body}</svg>`;
}
