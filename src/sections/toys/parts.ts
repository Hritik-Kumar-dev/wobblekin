// What several toys are made of
import { btnCss, mix, on } from '../kit.ts';
import type { Palette } from '../kit.ts';

/** Bricks laid half over each other: joints in shadow, with a thin lit edge below. */
export const bricks = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='116' height='92' fill='none'%3E%3Cpath stroke='%23fff' stroke-opacity='.09'%20stroke-width='2' d='M0 4h116M0 50h116M32 2v44M90 48v44'/%3E%3Cpath stroke='%23000' stroke-opacity='.3'%20stroke-width='4' d='M0 1h116M0 47h116M29 0v46M87 46v46'/%3E%3C/svg%3E") 50% 0`;
export const gold = 'linear-gradient(100deg, #8a5a12, #ffe08a 28%, #fff6cf 42%, #d9961f 70%, #7a4c0c)';
export const steel = 'linear-gradient(#f3f6f7, #b9c3c8 28%, #8a969d 52%, #c5ced2 78%, #7f8b92)';

/** A needle that swings past and settles, as an easing. */
export const spring = (damp = 5, swings = 2.6, stops = 32) => `linear(${Array.from({ length: stops + 1 }, (_, i) => {
  const t = i / stops;
  return i === stops ? 1 : +(1 - Math.exp(-damp * t) * Math.cos(swings * 2 * Math.PI * t)).toFixed(3);
}).join(', ')})`;

/** Columns of links at the foot of a page. */
export const cols = (list: string[][]) => list.map(([title, ...items]) => `<div><h3>${title}</h3><ul>${items.map((l) => `<li><a href="#">${l}</a></li>`).join('')}</ul></div>`).join('\n          ');
export const colsCss = `
    .wk-cols { display: flex; flex-wrap: wrap; gap: 2rem clamp(2.5rem, 6vw, 6rem); }
    .wk-cols h3 { margin-bottom: 0.5rem; font-size: 1.05rem; font-weight: 700; }
    .wk-cols a { display: inline-block; padding: 0.35rem 0; text-decoration: underline transparent; text-underline-offset: 5px; transition: text-decoration-color 160ms; }
    .wk-cols a:hover { text-decoration-color: currentColor; }`;

/** The two buttons under a headline. */
export const pairCss = (p: Palette, radius?: string) => `${btnCss(radius)}
    .wk-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; }
    .wk-main { background: var(--accent); border-color: var(--accent); color: ${on(p.accent)}; }
    @media (hover: hover) { .wk-main:hover { background: ${mix(p.accent, '#000000', 0.1)}; } .wk-btn:not(.wk-main):hover { background: var(--ink); color: var(--bg); } }`;

/** How far a colour is from grey, 0 to 1. */
export const vivid = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (Math.max(...c) - Math.min(...c)) / 255;
};

/** A drawing put somewhere inside another one. */
export const placed = (svg: string, x: number, y: number, w: number, h: number) => {
  const n = (v: number) => +v.toFixed(1);
  return svg.replace(/^<svg[^>]*>/, (tag) => `<svg x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${tag.slice(4).replace(/ (?:x|y|width|height|style|class)="[^"]*"/g, '')}`);
};
