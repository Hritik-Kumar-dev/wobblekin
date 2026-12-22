import { STYLES, characters, draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { button } from './ui.ts';

/** Every style as [id, label]. */
export const styleList = (Object.keys(STYLES) as StyleId[]).map((s) => [s, STYLES[s].label] as const);

/** One drawing in every style, as buttons. A wide scene is too small to read here, so the cat stands in. */
export const looks = (id: string, current: StyleId, pick: (style: StyleId, index: number) => void) => styleList.map(([s, name], i) =>
  button(`${draw(characters.find((c) => c.id === id)?.tall ? 'cat' : id, { style: s, decorative: true })}<span>${name}</span>`, () => pick(s, i), { 'aria-pressed': s === current }));
