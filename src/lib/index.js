import { CHARACTERS } from './characters.js';
import { rng } from './geometry.js';
import { INK, record } from './pen.js';
import { STYLES } from './styles.js';

export { STYLES, INK };

const cache = new Map();
const find = (id) => {
  const c = CHARACTERS.find((k) => k.id === id);
  if (!c) throw new Error(`No character called "${id}"`);
  return c;
};
const marksOf = (id) => {
  if (!cache.has(id)) cache.set(id, record(find(id).draw));
  return cache.get(id);
};

/** Every character: { id, name, group, tags } */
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
 *          weight?: number, wiggle?: boolean, size?: number}} [options]
 */
export function draw(id, { style = 'doodle', seed = 1, ink, colors = {}, weight = 1, wiggle = false, size } = {}) {
  const look = STYLES[style];
  if (!look) throw new Error(`No style called "${style}"`);
  ink ??= look.ink ?? INK;
  const marks = marksOf(id).map((k) => ({ ...k, fill: k.fill === INK ? ink : colors[k.fill] ?? k.fill }));
  const frame = (n) => look.draw(marks, { ink, weight, rand: rng(`${id}/${seed}/${n}`) });

  let body = frame(0);
  if (wiggle && look.live) {
    // three drawings of the same thing, flipped through like a flick book
    body = [0, 1, 2].map((n) => {
      const values = [0, 1, 2].map((i) => (i === n ? 'inline' : 'none')).join(';');
      return `<g${n ? ' display="none"' : ''}>${frame(n)}<animate attributeName="display" values="${values}" dur=".45s" calcMode="discrete" repeatCount="indefinite"/></g>`;
    }).join('');
  }
  const view = look.view ?? 200;
  const extra = look.view ? ' shape-rendering="crispEdges"' : ' stroke-linecap="round" stroke-linejoin="round"';
  const dims = size ? ` width="${size}" height="${size}"` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${view} ${view}"${dims} fill="none"${extra} role="img" aria-label="${find(id).name}">${body}</svg>`;
}
