import type { Mark, MarkKind, Part, Point } from '../types.ts';
import type { Art } from './model.ts';

const KINDS: MarkKind[] = ['shape', 'patch', 'line', 'dot', 'glint', 'blush'];
/** A drawing as short text for code that is copied. Marks that share a moving part still share it afterwards. */
export interface Packed {
  size: number;
  tall?: number;
  body?: Part;
  parts: Part[];
  fills: string[];
  /** kind, chain of parts, fill, weight, closed, then "x,y x,y!" where ! is a hard corner. */
  marks: [kind: number, chain: number[], fill: number, w: number, closed: 0 | 1, pts: string][];
}
const short = (n: number) => String(Math.round(n * 100) / 100);
const spot = <T>(list: T[], item: T) => {
  const i = list.indexOf(item);
  return i < 0 ? list.push(item) - 1 : i;
};
export function pack({ size, tall, body, marks }: Art): Packed {
  const parts: Part[] = [];
  const fills: string[] = [];
  return {
    size, ...(tall ? { tall } : {}), ...(body ? { body } : {}), parts, fills,
    marks: marks.map((k) => [KINDS.indexOf(k.kind), k.parts.map((p) => spot(parts, p)), spot(fills, k.fill), Number(short(k.w)), k.closed ? 1 : 0, k.pts.map(([x, y, hard]) => `${short(x)},${short(y)}${hard ? '!' : ''}`).join(' ')]),
  };
}
export const unpack = ({ size, tall, body, parts, fills, marks }: Packed): Art => ({
  size, tall, body,
  marks: marks.map(([kind, chain, fill, w, closed, pts]): Mark => ({
    kind: KINDS[kind], parts: chain.map((i) => parts[i]), fill: fills[fill], w, closed: !!closed,
    pts: pts.split(' ').filter(Boolean).map((p): Point => {
      const [x, y] = p.split(',').map(parseFloat);
      return p.endsWith('!') ? [x, y, true] : [x, y];
    }),
  })),
});
