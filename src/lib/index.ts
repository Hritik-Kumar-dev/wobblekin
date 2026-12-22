import { CHARACTERS } from './characters.ts';
import { bounds, flatten, rng } from './geometry.ts';
import { INK, record } from './pen.ts';
import { CELL, STYLES } from './styles.ts';
import type { StyleId } from './styles.ts';
import type { Character, Mark } from './types.ts';
import './art/animals.ts';
import './art/nature.ts';
import './art/food.ts';
import './art/cast.ts';
import './art/people.ts';
import './art/world.ts';
import './art/objects.ts';
import './art/bits.ts';
import './art/scenes.ts';
import './art/wide.ts';

export { STYLES, INK };
export type { StyleId };

/** The types, in shelf order. */
export const TYPES = ['Hero scenes', 'Section scenes', 'Footer scenes', 'Animals', 'Birds', 'Bugs', 'Sea life', 'Plants', 'Food', 'Characters', 'Monsters', 'People', 'Faces', 'Hands', 'Places', 'Vehicles', 'Weather and sky', 'Objects', 'Scenes', 'Marks'];
const RENAMED: Record<string, string> = { 'Funny faces': 'Faces', 'Cartoon characters': 'Characters', 'Food and things': 'Food' };
const MOVED: Record<string, string> = {
  ghost: 'Monsters', monster: 'Monsters', alien: 'Monsters', cyclops: 'Monsters', cloud: 'Weather and sky', star: 'Weather and sky', moon: 'Weather and sky', planet: 'Weather and sky',
  rocket: 'Vehicles', cactus: 'Plants', mushroom: 'Plants', flower: 'Plants', plant: 'Plants', 'runner-dog': 'Animals', coffee: 'Food', 'quote-marks': 'Marks',
};
for (const c of CHARACTERS) c.group = MOVED[c.id] ?? RENAMED[c.group] ?? c.group;
CHARACTERS.sort((a, b) => TYPES.indexOf(a.group) - TYPES.indexOf(b.group));

const byId = new Map(CHARACTERS.map((c) => [c.id, c]));
const cache = new Map<string, Mark[]>();
const find = (id: string) => {
  const c = byId.get(id);
  if (!c) throw new Error(`No character called "${id}"`);
  return c;
};
const marksOf = (id: string) => {
  let marks = cache.get(id);
  if (!marks) cache.set(id, (marks = record(find(id).draw, find(id).size, !!find(id).tall)));
  return marks;
};

/** Every character: { id, name, group, tags, size } */
export type CharacterInfo = Omit<Character, 'draw'>;
export const characters: CharacterInfo[] = CHARACTERS.map(({ id, name, group, tags, size, tall }) => ({ id, name, group, tags, size, tall }));

/** The colours a character uses, most used first. */
export function colorsOf(id: string): string[] {
  const count = new Map<string, number>();
  for (const k of marksOf(id)) {
    if (k.kind === 'shape' || k.kind === 'patch') count.set(k.fill, (count.get(k.fill) ?? 0) + 1);
  }
  return [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c);
}

export interface DrawOptions {
  style?: StyleId;
  /** The same seed always gives the same wobble. */
  seed?: number;
  ink?: string;
  /** Swap fills: { '#ff9a45': '#22aa66' }. See colorsOf. */
  colors?: Record<string, string>;
  /** Line weight, 1 is normal. */
  weight?: number;
  /** Animate the line, in the styles drawn by hand. */
  wiggle?: boolean;
  /** Width in pixels. Left out, the SVG fills its container. */
  size?: number;
  /** Trim the artboard to the drawing, so it can stand on an edge. */
  crop?: boolean;
  className?: string;
  /** The one fill the pencil style keeps in colour. */
  accent?: string;
  /** Hide it from screen readers. */
  decorative?: boolean;
}
/** Draw a character as a standalone SVG string. */
export function draw(id: string, { style = 'doodle', seed = 1, ink, colors = {}, weight = 1, wiggle = false, size, crop = false, className, accent, decorative = false }: DrawOptions = {}): string {
  const look = STYLES[style];
  if (!look) throw new Error(`No style called "${style}"`);
  ink ??= look.ink ?? INK;
  const { size: board, tall } = find(id);
  const marks = marksOf(id).map((k) => ({ ...k, fill: k.fill === INK ? ink : colors[k.fill] ?? k.fill }));
  const frame = (n: number) => look.draw(marks, { ink, weight, accent, size: board, tall, rand: rng(`${id}/${seed}/${n}`) });

  let body = frame(0);
  if (wiggle && look.live) {
    // three drawings of the same thing, flipped through like a flick book
    body = [0, 1, 2].map((n) => {
      const values = [0, 1, 2].map((i) => (i === n ? 'inline' : 'none')).join(';');
      return `<g${n ? ' display="none"' : ''}>${frame(n)}<animate attributeName="display" values="${values}" dur=".45s" calcMode="discrete" repeatCount="indefinite"/></g>`;
    }).join('');
  }
  const cell = look.view ? CELL : 1;
  let [x, y, w, h] = [0, 0, tall ? Math.floor(board / cell) : Math.ceil(board / cell), tall ? Math.floor(tall / cell) : Math.ceil(board / cell)];
  if (crop && !tall) {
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
