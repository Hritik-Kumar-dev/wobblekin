import { light, mix } from '../../lib/color.ts';
import { rng } from '../../lib/geometry.ts';
import { contrast } from '../kit.ts';
import type { Palette } from '../kit.ts';

// A mountain landscape made of numbers: a sky, a sun or moon, ridges that fade with distance, and a line of firs.
// Everything takes its colour from four values, so one palette change moves the whole scene to another hour.

export interface Land {
  id: string;
  /** Top of the sky, the middle, and the light at the horizon. */
  sky: string; mid: string; glow: string;
  /** What the nearest ground fades to. */
  dark: string;
  /** Any word: the same one always gives the same mountains. */
  seed?: string;
  /** Where the horizon sits, 0 top to 1 bottom. */
  horizon?: number;
  /** The disc: across, down, radius. */
  disc?: [x: number, y: number, r: number] | null;
  stars?: number;
  firs?: boolean;
  /** Something set behind the nearer ridges, such as a large word. */
  behind?: string;
  ridges?: number;
}
/** A dark palette gives dusk or night, a light one gives a clear day. */
export const hour = (p: Palette, night: string, deep = 0.6): Pick<Land, 'sky' | 'mid' | 'glow' | 'dark'> => (light(p.bg) < 0.5
  ? { sky: p.bg, mid: p.soft, glow: p.accent, dark: mix(p.bg, night, deep) }
  : { sky: mix(p.bg, p.accent, 0.3), mid: mix(p.bg, p.accent, 0.12), glow: mix(p.bg, '#ffffff', 0.6), dark: mix(p.accent, p.ink, 0.72) });
/** Dark enough for white words. */
export const under = (hex: string): string => (contrast(hex, '#ffffff') < 4 ? under(mix(hex, '#04100f', 0.08)) : hex);
const [W, H] = [1600, 900];
const n = (v: number) => String(Math.round(v));

/** Jagged far away, rounder close by: midpoints pushed about by less and less. */
function ridge(random: () => number, y: number, height: number, rough: number) {
  let line = [0, 1, 2, 3, 4].map(() => (random() - 0.5) * 2);
  let push = 0.62;
  for (let k = 0; k < 6; k++) {
    line = line.flatMap((v, i) => (i === line.length - 1 ? [v] : [v, (v + line[i + 1]) / 2 + (random() - 0.5) * push]));
    push *= rough;
  }
  return line.map((v, i) => [(i / (line.length - 1)) * W, y - v * height] as const);
}
/** A fir as a few drooping tiers, narrower towards the tip. */
function fir(random: () => number, x: number, y: number, h: number) {
  const w = h * (0.2 + random() * 0.07);
  let d = `M${n(x)} ${n(y - h)}`;
  const tiers = 4;
  for (const side of [1, -1]) {
    const steps = side === 1 ? [1, 2, 3, 4] : [4, 3, 2, 1];
    for (const t of steps) {
      const out = x + side * w * (t / tiers) * (0.9 + random() * 0.25);
      const at = y - h + (h * t) / tiers;
      d += side === 1 ? `L${n(out)} ${n(at + 2)}L${n(x + side * w * (t / tiers) * 0.42)} ${n(at - 3)}` : `L${n(x + side * w * (t / tiers) * 0.42)} ${n(at - 3)}L${n(out)} ${n(at + 2)}`;
    }
  }
  return `${d}z`;
}

export function land({ id, sky, mid, glow, dark, seed = 'north', horizon = 0.62, disc = [1130, 0.5, 46], stars = 0, firs = true, behind = '', ridges = 6 }: Land): string {
  const random = rng(seed);
  const hy = H * horizon;
  const haze = mix(mid, glow, 0.4);
  let out = '';
  for (let i = 0; i < ridges; i++) {
    const t = i / (ridges - 1);
    const y = hy + (H - hy) * (0.02 + 0.8 * t ** 1.25);
    const line = ridge(random, y, 78 - 34 * t, 0.56 - 0.12 * t);
    const top = mix(haze, dark, 0.14 + 0.86 * t ** 0.85);
    const low = i === ridges - 1 ? dark : mix(top, haze, 0.5 - 0.3 * t);
    let trees = '';
    if (firs && i >= ridges - 2) {
      const near = i === ridges - 1;
      for (let x = -10; x < W; x += (near ? 21 : 13) + random() * (near ? 34 : 17)) {
        // they gather at the sides, so the middle stays open
        const side = Math.abs(x / W - 0.5) * 2;
        if (random() > 0.18 + side * 0.95) continue;
        const at = line[Math.min(line.length - 1, Math.max(0, Math.round((x / W) * (line.length - 1))))][1];
        trees += fir(random, x, at + 7, (near ? 46 + 92 * side : 22 + 26 * side) * (0.65 + random() * 0.6));
      }
    }
    if (i === Math.ceil(ridges / 2) && behind) out += behind;
    out += `
          <g class="wk-ridge" style="--i:${i}"><path fill="url(#${id}-${i})" d="M${line.map(([x, v]) => `${n(x)} ${n(v)}`).join('L')}V${H + 60}H0z"/>${trees ? `<path fill="${top}" d="${trees}"/>` : ''}</g>`;
    out = `<linearGradient id="${id}-${i}" x1="0" y1="${n(y - 80)}" x2="0" y2="${n(Math.min(H, y + 230))}" gradientUnits="userSpaceOnUse"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient>${out}`;
  }
  const [dx, dy, r] = disc ?? [0, 0, 0];
  const pale = light(glow) > 0.5 ? mix(glow, '#ffffff', 0.55) : glow;
  const field = Array.from({ length: stars }, () => `M${n(random() * W)} ${n(random() ** 1.5 * hy * 0.9)}h.01`).join('');
  return `<svg class="wk-land" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="${(horizon * 0.62).toFixed(2)}" stop-color="${mix(sky, mid, 0.34)}"/><stop offset="${(horizon * 0.9).toFixed(2)}" stop-color="${mid}"/><stop offset="${(horizon * 1.1).toFixed(2)}" stop-color="${glow}"/></linearGradient>
          <radialGradient id="${id}-sun"><stop stop-color="${pale}" stop-opacity=".85"/>${[[0.09, 0.5], [0.16, 0.33], [0.25, 0.21], [0.36, 0.12], [0.5, 0.06], [0.68, 0.02], [1, 0]].map(([at, o]) => `<stop offset="${at}" stop-color="${glow}" stop-opacity="${o}"/>`).join('')}</radialGradient>
          <rect width="${W}" height="${H}" fill="url(#${id}-sky)"/>${field ? `
          <path class="wk-stars" d="${field}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>` : ''}${disc ? `
          <g class="wk-sun"><circle cx="${dx}" cy="${n(dy * H)}" r="${r * 11}" fill="url(#${id}-sun)"/><circle cx="${dx}" cy="${n(dy * H)}" r="${r}" fill="${pale}"/></g>` : ''}
          ${out}
        </svg>`;
}
/** The scene settles once: near ground first, then the distance, and the sun comes up behind it. */
export const landCss = `
    .wk-land { position: absolute; inset: 0; width: 100%; height: 100%; }
    .wk-ridge { animation: wk-settle calc(1500ms - var(--i) * 90ms) cubic-bezier(0.16, 1, 0.3, 1) backwards; --from: calc(40px + var(--i) * 22px); }
    .wk-sun { animation: wk-settle 2200ms cubic-bezier(0.16, 1, 0.3, 1) backwards; --from: 90px; }`;
/** Depth on scroll. A scene that leaves is slower the further away it is; one that arrives rises from the ground up, `also` last. */
export const landMoves = (way: 'leave' | 'arrive', also = '') => `
    view-timeline: --wk-land;
    @supports (animation-timeline: view()) { @media (prefers-reduced-motion: no-preference) {
      .wk-ridge, .wk-sun${also && `, ${also}`} { animation: ${way === 'leave' ? 'wk-settle 1500ms cubic-bezier(0.16, 1, 0.3, 1) backwards, wk-leave linear both' : 'wk-arrive linear both'}; animation-timeline: ${way === 'leave' ? 'auto, ' : ''}--wk-land; animation-range: ${way === 'leave' ? 'normal, exit 0% exit 100%' : 'entry-crossing 25% entry-crossing 96%'}; }
      .wk-ridge { --go: ${way === 'leave' ? 'calc(150px - var(--i) * 30px)' : 'calc(20px + var(--i) * 45px)'}; } .wk-sun { --go: ${way === 'leave' ? '230px' : '-60px'}; }${also && `
      ${also} { --go: 330px; animation-timing-function: cubic-bezier(0.35, 0.3, 0.45, 1); animation-range: entry-crossing 58% entry-crossing 100%; }`}
    } }`;
export const landAfter = '@keyframes wk-settle { from { transform: translateY(var(--from)); } }\n@keyframes wk-leave { to { translate: 0 var(--go); } }\n@keyframes wk-arrive { from { translate: 0 var(--go); } }';
