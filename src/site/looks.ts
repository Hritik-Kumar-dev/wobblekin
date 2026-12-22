import { STYLES, draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { button } from './ui.ts';

/** Every style as [id, label]. */
export const styleList = (Object.keys(STYLES) as StyleId[]).map((s) => [s, STYLES[s].label] as const);

/** One drawing in every style, as buttons. */
export const looks = (id: string, current: StyleId, pick: (style: StyleId, index: number) => void) => styleList.map(([s, name], i) =>
  button(`${draw(id, { style: s, decorative: true })}<span>${name}</span>`, () => pick(s, i), { 'aria-pressed': s === current }));
