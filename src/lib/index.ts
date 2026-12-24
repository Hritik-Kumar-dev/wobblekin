import { CHARACTERS } from './characters.ts';
import { BODY_MOTIONS, bodyMotion, bodyPart, motionCss } from './motion.ts';
import { bounds, flatten, rng } from './geometry.ts';
import { INK, record } from './pen.ts';
import { CELL } from './grid.ts';
import { STYLES } from './styles.ts';
import type { StyleId } from './styles.ts';
import type { Character, Mark, MotionId, Part } from './types.ts';
import './art/animals.ts';
import './art/nature.ts';
import './art/food.ts';
import './art/cast.ts';
import './art/people.ts';
import './art/world.ts';
import './art/objects.ts';
import './art/bits.ts';
import './art/scenes.ts';
import './art/heroes.ts';
import './art/bands.ts';
import './art/footers.ts';

export { STYLES, INK, BODY_MOTIONS, bodyMotion, motionCss };
export type { StyleId, MotionId };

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

/** The marks a drawing is made of, as they were drawn. */
export const artOf = (id: string): readonly Mark[] => marksOf(id);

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
  /** Redraw the line three times a second or so, in the styles drawn by hand. */
  wiggle?: boolean;
  /**
   * How it moves. On its own each drawing blinks, wags or flaps the way it should; name a motion to
   * change how the whole body moves, or pass false for a still picture. It is plain CSS, and it stops
   * for people who ask their device for less motion.
   */
  motion?: boolean | MotionId;
  /** Leave out the motion rules, when the page already has them: see motionCss. */
  bare?: boolean;
  /** Mark every figure in a scene with data-who="its id", so a page can tell them apart. */
  names?: boolean;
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
/** The part of its artboard that a cropped drawing fills, so that it can stand on an edge. */
export function cropOf(id: string, style: StyleId = 'doodle'): [x: number, y: number, w: number, h: number] {
  const look = STYLES[style];
  const cell = look.view ? CELL : 1;
  const { size, tall } = find(id);
  if (tall) return [0, 0, Math.floor(size / cell), Math.floor(tall / cell)];
  const b = bounds(marksOf(id).flatMap((k) => flatten(k.pts, k.closed, 6)));
  const pad = look.pad ?? (look.view ? 1 : 4);
  const [x, y] = [Math.floor(b.x0 / cell) - pad, Math.floor(b.y0 / cell) - pad];
  return [x, y, Math.ceil(b.x1 / cell) + pad - x, Math.ceil(b.y1 / cell) + pad - y];
}
const NONE: readonly Part[] = [];
const plain = new WeakMap<Part, Part>();
/** The same part every time, because marks that share a part are drawn as one group. */
const nameless = (p: Part) => {
  if (!p.who) return p;
  if (!plain.has(p)) plain.set(p, { ...p, who: undefined });
  return plain.get(p)!;
};
/** Draw a character as a standalone SVG string. */
export function draw(id: string, { style = 'doodle', seed = 1, ink, colors = {}, weight = 1, wiggle = false, motion = true, bare = false, names = false, size, crop = false, className, accent, decorative = false }: DrawOptions = {}): string {
  const look = STYLES[style];
  if (!look) throw new Error(`No style called "${style}"`);
  ink ??= look.ink ?? INK;
  const { size: board, tall } = find(id);
  const cell = look.view ? CELL : 1;
  const still = marksOf(id);
  const own = motion === true ? bodyMotion(find(id)) : motion || null;
  const parts = new Map<Mark['parts'], readonly Part[]>();
  // everything hangs off one part that carries the whole body; a wide scene has no body
  const body0 = own && !tall ? [bodyPart(own, bounds(still.flatMap((k) => k.pts)), id, -(rng(`${id}/${seed}`)() * 4))] : [];
  const partsOf = (k: Mark) => {
    if (motion === false) return NONE;
    if (!parts.has(k.parts)) parts.set(k.parts, [...body0, ...(names ? k.parts : k.parts.map(nameless))]);
    return parts.get(k.parts)!;
  };
  const marks: Mark[] = still.map((k) => ({ ...k, parts: partsOf(k), fill: k.fill === INK ? ink : colors[k.fill] ?? k.fill }));
  const frame = (n: number) => look.draw(marks, { ink, weight, accent, size: board, tall, cut: crop, rand: rng(`${id}/${seed}/${n}`) });

  let body = frame(0);
  if (wiggle && look.live) {
    // three drawings of the same thing, flipped through like a flick book
    body = [0, 1, 2].map((n) => {
      // hidden, not removed: a removed frame would start its motion again every time it came back
      const values = [0, 1, 2].map((i) => (i === n ? 'visible' : 'hidden')).join(';');
      return `<g${n ? ' visibility="hidden"' : ''}>${frame(n)}<animate attributeName="visibility" values="${values}" dur=".45s" calcMode="discrete" repeatCount="indefinite"/></g>`;
    }).join('');
  }
  let [x, y, w, h] = [0, 0, tall ? Math.floor(board / cell) : Math.ceil(board / cell), tall ? Math.floor(tall / cell) : Math.ceil(board / cell)];
  if (crop && !tall) [x, y, w, h] = cropOf(id, style);
  else if (!tall && (look.pad ?? 0) > 8 && look.craft) {
    // a border needs room of its own
    const room = look.pad! - 8;
    [x, y, w, h] = [x - room, y - room, w + room * 2, h + room * 2];
  }
  const css = bare ? '' : motionCss(body);
  // moving parts may lean past the artboard; wide scenes are cut off at theirs on purpose
  const room = motion !== false && !tall ? ' overflow="visible"' : '';
  const extra = look.view ? ' shape-rendering="crispEdges"' : ' stroke-linecap="round" stroke-linejoin="round"';
  const dims = size ? ` width="${size}" height="${Math.round((size * h) / w)}"` : '';
  const says = decorative ? ' aria-hidden="true"' : ` role="img" aria-label="${find(id).name}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}"${dims}${className ? ` class="${className}"` : ''} fill="none"${extra}${room}${says}>${css && `<style>${css}</style>`}${body}</svg>`;
}
