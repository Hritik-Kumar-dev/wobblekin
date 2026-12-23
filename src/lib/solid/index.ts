import { bodyMotion, bodyPart } from '../motion.ts';
import { bounds } from '../geometry.ts';
import { artOf, characters } from '../index.ts';
import type { MotionId } from '../types.ts';
import type { Art } from './model.ts';

export { SOLIDS } from './looks.ts';
export type { SolidId } from './looks.ts';
export { hold, mount, pointAt } from './stage.ts';
export type { Solid, SolidOptions } from './stage.ts';
export type { Art };
export { pack, unpack } from './pack.ts';

/** The marks of a drawing, ready to be given a body. `motion` changes how all of it moves. */
export function solidArt(id: string, motion?: MotionId): Art {
  const marks = artOf(id);
  const c = characters.find((k) => k.id === id)!;
  const own = motion ?? bodyMotion(c);
  return { size: c.size, tall: c.tall, marks, body: own && !c.tall ? bodyPart(own, bounds(marks.flatMap((k) => k.pts)), id) : undefined };
}
