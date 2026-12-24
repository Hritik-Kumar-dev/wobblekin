import type { Rand } from './geometry.ts';

/** x, y, and whether the outline turns a hard corner here. */
export type Point = [x: number, y: number, sharp?: boolean];

/**
 * shape  outlined, filled form          patch  fill with no outline (bellies, spots)
 * line   open ink stroke                dot    solid ink (eyes, noses)
 * glint  highlight inside a dot         blush  cheek colour
 */
export type MarkKind = 'shape' | 'patch' | 'line' | 'dot' | 'glint' | 'blush';
/** The ways a drawing or a part of one can move. See motion.ts. */
export type MotionId =
  | 'breathe' | 'hop' | 'waddle' | 'sway' | 'tilt' | 'float' | 'swim' | 'rumble' | 'pulse' | 'squish' | 'spin'
  | 'blink' | 'wag' | 'swing' | 'wave' | 'flap' | 'beat' | 'roll' | 'flicker' | 'fall' | 'rise' | 'drift' | 'look' | 'twinkle' | 'glow';
/** Marks that move together, around a pivot. */
export interface Part {
  motion: MotionId;
  x: number;
  y: number;
  /** How far it travels, for motions that go somewhere. */
  m: number;
  /** Seconds. Negative starts part-way through. */
  delay: number;
  /** Swings the other way first: the mirrored half of a pair. */
  back?: boolean;
  /** The drawing this part is, when it is a figure standing in a scene. */
  who?: string;
}
export interface Mark {
  kind: MarkKind;
  /** The moving parts this mark belongs to, outermost first. */
  parts: readonly Part[];
  pts: Point[];
  closed: boolean;
  fill: string;
  /** Stroke weight of a line, relative to the style's own. */
  w: number;
}

/** What a drawing function draws with. Paths are text: "10,20 30,40!", where ! is a hard corner. */
export interface Pen {
  /** Outlined oval and outlined path. */
  o(x: number, y: number, rx: number, ry: number, fill: string, rot?: number): void;
  b(path: string, fill: string): void;
  /** Oval and path with no outline. */
  po(x: number, y: number, rx: number, ry: number, fill: string, rot?: number): void;
  pb(path: string, fill: string): void;
  /** Ink: a stroke, a dot, a solid path, a highlight. */
  l(path: string, weight?: number, color?: string): void;
  dot(x: number, y: number, r: number, ry?: number, rot?: number): void;
  bd(path: string): void;
  glint(x: number, y: number, r: number): void;
  /** Draw twice, mirrored left to right, or draw moved, turned and scaled. */
  mir(draw: () => unknown): void;
  at(x: number, y: number, rot: number, scale: number, draw: () => unknown): void;
  /** Draw something that moves: around x, y, travelling `m` where the motion goes somewhere. */
  move(motion: MotionId, x: number, y: number, draw: () => unknown, options?: { m?: number; delay?: number; who?: string }): void;
  /** A sausage along a path: arms, legs, tails, tubes. `end` tapers the far end. */
  limb(path: string, width: number, fill: string, end?: number): void;
  ring(x: number, y: number, rx: number, ry?: number, weight?: number, color?: string): void;
  /** Four hard corners: signs, screens, boxes. */
  box(x: number, y: number, w: number, h: number, fill: string, patch?: boolean): void;
  /** Puffy outline: clouds, wool, bushes. */
  puff(x: number, y: number, rx: number, ry: number, lobes: number, fill: string): void;
  /** Pointed star or burst. */
  star(x: number, y: number, outer: number, inner: number, points: number, fill: string, rot?: number, patch?: boolean): void;
  // little faces
  eye(x: number, y: number, r?: number): void;
  eyes(x: number, y: number, gap: number, r?: number): void;
  shut(x: number, y: number, w?: number, up?: number): void;
  smile(x: number, y: number, w?: number, h?: number): void;
  snout(x: number, y: number, w?: number): void;
  laugh(x: number, y: number, w?: number, h?: number): void;
  blush(x: number, y: number, gap: number, r?: number, fill?: string): void;
}
export type Drawing = (pen: Pen) => unknown;

export interface Character {
  id: string;
  name: string;
  group: string;
  tags: string[];
  /** Side of the square artboard, or the width of a wide one. */
  size: number;
  /** Height of a wide artboard. Its drawing runs off the edges on purpose. */
  tall?: number;
  draw: Drawing;
}

export interface StyleContext {
  ink: string;
  weight: number;
  size: number;
  /** Set on wide artboards. */
  tall?: number;
  rand: Rand;
  /** The one fill the pencil style keeps in colour. */
  accent?: string;
  /** Only the drawing, without the tile or the cloth it was made on. */
  cut?: boolean;
}
export interface Style {
  label: string;
  draw(marks: Mark[], context: StyleContext): string;
  /** Drawn by hand, so it can be redrawn and wiggled. */
  live?: boolean;
  /** One ink colour; fills are ignored. */
  mono?: boolean;
  /** Drawn on a grid of cells instead of the artboard. */
  view?: boolean;
  /** Default ink, when it is not the house ink. */
  ink?: string;
  /** Made of a material, not drawn with a pen. */
  craft?: boolean;
  /** How far it reaches past its outline, in artboard units. */
  pad?: number;
  /** It comes on a ground of its own, which `crop` takes away. */
  full?: boolean;
}
