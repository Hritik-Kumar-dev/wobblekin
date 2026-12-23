import type { Dust } from './dust.ts';
import type { Mesh, Rgb, Skeleton, Vec, Steps } from './sculpt.ts';
import type { Pose } from './pose.ts';

/** What a creature knows while it moves. */
export interface Mood {
  t: number;
  dt: number;
  /** Where the pointer is from here: -1 to 1 across and up. Eased, so heads have weight. */
  x: number;
  y: number;
  /** How fast that changes. */
  vx: number;
  vy: number;
  /** Seconds since it was last asked to act, or a large number. */
  since: number;
  /** Swells up and dies away while it acts. */
  act: number;
}
export interface Scene {
  high: Rgb; low: Rgb; glow: Rgb;
  /** The main light, the one behind, and their strengths. */
  key: Rgb; rim: Rgb;
  keyFrom?: Vec; rimFrom?: Vec;
  bright?: number;
  /** Height of the floor, if it stands on one. */
  floor?: number;
  water?: boolean;
  /** What it stands on. */
  ground?: { kind: 'earth' | 'snow' | 'rock'; color: Rgb };
  /** Points of light far behind it, 0 to 1. */
  lights?: number;
}
export interface View { at: Vec; far: number; turn: number; tip: number }
export interface Beast<P extends Record<string, Rgb> = Record<string, Rgb>> {
  id: string;
  name: string;
  about: string;
  /** What a click does, as a button. */
  act: string;
  /** Seconds that lasts. */
  lasts: number;
  view: View;
  /** Colourings. The first is its own. */
  coats: { name: string; colors: P; scene: Scene }[];
  /** Burning feathers, 0 to 1. */
  heat?: number;
  /** Fur: layers, length and how fine. */
  fur?: { layers: number; long: number; fine: number; /** Upright, 0 to 1. */ stand?: number };
  /** How much like metal its scales shine, 0 to 1. */
  gloss?: number;
  /** Plates of its hide in one unit of length. */
  pebble?: number;
  build(mesh: Mesh, bones: Skeleton, colors: P): Steps;
  pose(p: Pose, m: Mood): void;
  /** Dust, fire and the creature's own light. */
  effects(d: Dust, p: Pose, m: Mood, colors: P): { at: Vec; tone: Vec } | void;
  /** Joints that cast a shadow on the floor, and how wide. */
  feet?: [joint: string, wide: number][];
}
export const beast = <P extends Record<string, Rgb>>(b: Beast<P>) => b as unknown as Beast;
