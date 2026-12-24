import { STYLES, characters } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { art } from './life.ts';
import { button } from './ui.ts';

/** Every style as [id, label]. */
export const styleList = (Object.keys(STYLES) as StyleId[]).map((s) => [s, STYLES[s].label] as const);
/** Styles made with a pen, and styles made of a material. */
export type FlatKind = 'drawn' | 'craft';
export const kindOf = (s: StyleId): FlatKind => (STYLES[s].craft ? 'craft' : 'drawn');
export const stylesOf = (kind: FlatKind) => styleList.filter(([s]) => kindOf(s) === kind);

/** One drawing in every style, as buttons. A wide scene is too small to read here, so the cat stands in. */
export const looks = (id: string, current: StyleId, pick: (style: StyleId, index: number) => void, list = styleList) => list.map(([s, name], i) =>
  button(`${art(characters.find((c) => c.id === id)?.tall ? 'cat' : id, { style: s })}<span>${name}</span>`, () => pick(s, i), { 'aria-pressed': s === current }));
