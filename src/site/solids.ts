import { STYLES } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { MOVING, moving } from '../lib/moving.ts';
import type { MovingFormat } from '../lib/moving.ts';
import { SOLIDS, hold, mount, pack, solidArt } from '../lib/solid/index.ts';
import type { Solid, SolidId, SolidOptions } from '../lib/solid/index.ts';
import type { MotionId } from '../lib/types.ts';
import { nameOf, onStill } from './life.ts';
import { styleList } from './looks.ts';
import { copy } from './ui.ts';

// The 3D styles on this site: a canvas where a flat style has an SVG.

export type AnyStyle = StyleId | SolidId;
export const isSolid = (s: string): s is SolidId => s in SOLIDS;
export const solidList = (Object.keys(SOLIDS) as SolidId[]).map((s) => [s, SOLIDS[s].label] as const);
export const labelOf = (s: AnyStyle) => (isSolid(s) ? `${SOLIDS[s].label} 3D` : STYLES[s].label);
/** Both kinds of style, for a select. */
export const styleOptions = [['Drawn', styleList], ['3D', solidList]].map(([label, list]) => `<optgroup label="${label}">${(list as typeof solidList).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</optgroup>`).join('');
onStill(hold);

/** What can be changed about a drawing in 3D. `move` is how all of it moves. */
export type SolidChoice = Partial<Omit<SolidOptions, 'art' | 'look'>> & { move?: MotionId };
/** Put a drawing in 3D into an element, in place of what was there. */
export function solid(host: Element, id: string, look: SolidId, options: SolidChoice = {}): Solid {
  const { move, ...rest } = options;
  const canvas = document.createElement('canvas');
  canvas.className = 'solid';
  canvas.setAttribute('aria-hidden', 'true');
  const art = solidArt(id, move);
  canvas.style.aspectRatio = `${art.size} / ${art.tall ?? art.size}`;
  host.replaceChildren(canvas);
  return mount(canvas, { art, look, ...rest });
}

let engine: Promise<string> | null = null;
/** Fetched when someone shows interest, so that the click itself can copy. */
export const solidEngine = () => (engine ??= import('virtual:engine/solid').then((m) => m.default));
export async function solidCode(format: MovingFormat, id: string, look: SolidId, { move, ...options }: SolidChoice = {}, short = false) {
  const art = solidArt(id, move);
  const text = await solidEngine();
  const list = Object.entries({ look, ...options }).map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
  return moving(format, {
    id: `${id}-${look}`, name: nameOf(id), ratio: (art.tall ?? art.size) / art.size, width: art.tall ? '100%' : '24rem',
    engine: short ? `/* the 3D engine, ${Math.round(text.length / 1024)} KB, is in the copy */` : text,
    options: `{ ${[...list, `art: ${short ? '{ /* the drawing */ }' : JSON.stringify(pack(art))}`].join(', ')} }`,
  });
}
export const copySolid = async (id: string, look: SolidId, format: MovingFormat = 'html', options: SolidChoice = {}) =>
  copy(await solidCode(format, id, look, options), `Copied ${nameOf(id)} in ${labelOf(look)} as ${MOVING[format]}`);
