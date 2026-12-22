import { rng } from './geometry.ts';
import type { Rand } from './geometry.ts';

// A crowd of fluffy little heads, packed like the page of a sketchbook.

interface FaceColors { ink: string; eye: string; accent: string }
type Part = (c: FaceColors) => string;

const n = (v: number) => +v.toFixed(1);
const line = (d: string, w = 4) => `<path d="${d}" stroke-width="${w}"/>`;

const eyes = {
  big: (c) => [-24, 24].map((x) => `<g class="wm-blink"><ellipse cx="${x}" cy="0" rx="15" ry="19" fill="${c.ink}" stroke="none"/><path d="M${x - 11} 5a11 11 0 0 0 22 0z" fill="${c.eye}" stroke="none"/><circle cx="${x + 5}" cy="-7" r="5.5" fill="#fff" stroke="none"/><circle cx="${x - 5}" cy="6" r="2.6" fill="#fff" stroke="none"/></g>`).join(''),
  dots: (c) => [-20, 20].map((x) => `<g class="wm-blink"><ellipse cx="${x}" cy="0" rx="7.5" ry="10" fill="${c.ink}" stroke="none"/><circle cx="${x + 2.4}" cy="-3.6" r="2.8" fill="#fff" stroke="none"/></g>`).join(''),
  wide: (c) => [-23, 23].map((x) => `<circle cx="${x}" cy="0" r="17" fill="#fff"/><g class="wm-blink"><circle cx="${x}" cy="1" r="8" fill="${c.ink}" stroke="none"/><circle cx="${x + 2.6}" cy="-2" r="2.6" fill="#fff" stroke="none"/></g>`).join(''),
  happy: () => line('M-36 4q12-16 24 0M12 4q12-16 24 0', 5),
  asleep: () => line('M-36-2q12 12 24 0M12-2q12 12 24 0'),
  wink: (c) => `<g class="wm-blink"><ellipse cx="-24" cy="0" rx="14" ry="18" fill="${c.ink}" stroke="none"/><path d="M-34 5a10 10 0 0 0 20 0z" fill="${c.eye}" stroke="none"/><circle cx="-19" cy="-7" r="5" fill="#fff" stroke="none"/></g>${line('M14-6l20 7-20 8', 5)}`,
  squeeze: () => line('M-36-8l20 8-20 8M36-8l-20 8 20 8', 5),
  hearts: (c) => [-25, 25].map((x) => `<path d="M${x} 16c-24-14-20-32-8-32 5 0 8 5 8 5s3-5 8-5c12 0 16 18-8 32z" fill="${c.accent}"/>`).join(''),
  shades: (c) => `<path d="M-46-12h92v8c0 14-8 20-20 20S6 8 4-2h-8c-2 10-10 18-22 18s-20-6-20-20z" fill="${c.ink}"/><path d="M-36-5l12 12M14-5l12 12" stroke="#fff" stroke-width="3.5"/>`,
  cross: (c) => `${line('M-42-22l28 10M42-22l-28 10', 6)}<g class="wm-blink"><circle cx="-23" cy="2" r="8" fill="${c.ink}" stroke="none"/><circle cx="23" cy="2" r="8" fill="${c.ink}" stroke="none"/></g>`,
  bored: (c) => `<g class="wm-blink"><path d="M-38-2h28a14 14 0 0 1-28 0zM10-2h28a14 14 0 0 1-28 0z" fill="${c.ink}" stroke="none"/></g>${line('M-42-3h34M8-3h34', 4.5)}`,
} satisfies Record<string, Part>;
const mouths = {
  smile: () => line('M-12 24q12 13 24 0'),
  laugh: (c) => `<path d="M-19 23q19 4 38 0q-2 27-19 27t-19-27z" fill="${c.ink}"/><path d="M-10 41q10-9 20 0q-4 9-10 9t-10-9z" fill="${c.accent}" stroke="none"/>`,
  tongue: (c) => `<path d="M-2 28q10 0 18-4q6 22-5 25t-13-21z" fill="${c.accent}"/>${line('M-20 24q19 10 40 0')}`,
  flat: () => line('M-10 28h20'),
  wave: () => line('M-20 28q7-8 13 0t13 0 13 0'),
  oh: (c) => `<ellipse cx="0" cy="32" rx="7" ry="9" fill="${c.accent}"/>`,
  frown: () => line('M-13 33q13-13 26 0'),
  smirk: () => line('M-8 28q14 4 22-7'),
  teeth: () => `<path d="M-22 22h44q0 20-22 20t-22-20z" fill="#fff"/>${line('M-20 31h40M-8 22v18M8 22v18', 3)}`,
  cat: () => line('M-12 24q6 9 12 0q6 9 12 0'),
} satisfies Record<string, Part>;
const MOODS: [eyes: keyof typeof eyes, mouth: keyof typeof mouths][] = [
  ['big', 'laugh'], ['happy', 'smile'], ['dots', 'cat'], ['squeeze', 'laugh'], ['big', 'smile'], ['hearts', 'laugh'], ['wide', 'oh'], ['wink', 'tongue'],
  ['asleep', 'smile'], ['big', 'tongue'], ['shades', 'smirk'], ['cross', 'frown'], ['dots', 'laugh'], ['bored', 'flat'], ['happy', 'laugh'], ['wide', 'wave'],
  ['big', 'cat'], ['shades', 'teeth'], ['squeeze', 'wave'], ['dots', 'tongue'],
];
const blushing = new Set<keyof typeof eyes>(['happy', 'dots', 'big', 'squeeze', 'hearts', 'asleep', 'wink']);

const mood = (i: number, c: FaceColors) => {
  const [e, m] = MOODS[((i % MOODS.length) + MOODS.length) % MOODS.length];
  const blush = blushing.has(e) ? `<path d="M-50 22l5-9M-42 24l5-9M37 24l5-9M45 24l5-9" stroke="${c.accent}" stroke-width="3.5"/>` : '';
  return eyes[e](c) + mouths[m](c) + blush;
};

function fluff(r: number, rand: Rand) {
  const bumps = 12 + Math.floor(rand() * 4);
  const turn = rand();
  const pts = Array.from({ length: bumps }, (_, i) => {
    const a = ((i + turn + (rand() - 0.5) * 0.3) / bumps) * Math.PI * 2;
    const k = r * (0.86 + rand() * 0.07);
    return [Math.cos(a) * k * 1.04, Math.sin(a) * k * 0.95];
  });
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % bumps];
    const rad = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.55;
    d += `A${n(rad)} ${n(rad)} 0 0 1 ${n(q[0])} ${n(q[1])}`;
  });
  return `${d}z`;
}

/** A single head, for logos and avatars. */
export function head({ face = 4, seed = 3, ink = '#17131f', fill = '#ffffff', eye = '#2456e6', accent = '#ff3d8b' } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-90 -86 180 172" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${fluff(84, rng(`head/${seed}`))}" fill="${fill}"/><g transform="translate(0 -8) scale(1.12)">${mood(face, { ink, eye, accent })}</g></svg>`;
}

export interface CrowdOptions {
  width?: number;
  height?: number;
  /** Size of a head. */
  r?: number;
  seed?: number;
  ink?: string;
  fill?: string;
  eye?: string;
  accent?: string;
  /** Lifts the skyline: 0 is flat, 1 is one head higher. x runs 0 to 1. */
  rise?: (x: number) => number;
}
export function crowd({ width = 1440, height = 420, r = 82, seed = 1, ink = '#17131f', fill = '#ffffff', eye = '#2456e6', accent = '#ff3d8b', rise = () => 0 }: CrowdOptions = {}) {
  const rand = rng(`crowd/${seed}`);
  const c = { ink, eye, accent };
  const gapX = r * 1.62;
  const gapY = r * 1.2;
  const heads: [x: number, y: number, r: number, mood: number][] = [];
  const rows = Math.ceil(height / gapY) + 1;
  let count = Math.floor(rand() * 20);
  for (let row = 0; row < rows; row++) {
    const y0 = height - (rows - 1 - row) * gapY - r * 0.12;
    for (let x = row % 2 ? -gapX / 2 : 0; x < width + gapX; x += gapX) {
      const y = y0 + (rand() - 0.5) * r * 0.3;
      // the skyline: skip heads that would stand above it
      if (y - r < 6 + height * 0.42 * (1 - Math.max(0, Math.min(1, rise(x / width) + (rand() - 0.5) * 0.24)))) continue;
      heads.push([x + (rand() - 0.5) * r * 0.24, y, r * (0.92 + rand() * 0.16), count]);
      count += 7;
    }
  }
  const body = heads.map(([x, y, size, m]) => {
    const tilt = (rand() - 0.5) * 16;
    const hatch = Array.from({ length: 7 }, (_, i) => {
      const a = 0.25 + i * 0.16;
      return `M${n(Math.cos(a) * size * 0.8)} ${n(Math.sin(a) * size * 0.74)}l${n(-size * 0.13)} ${n(-size * 0.1)}`;
    }).join('');
    const s = n(size / 78);
    // each head is drawn around its own middle, so that is what it moves around
    const pace = `animation-delay:${-Math.round(((x * 3 + y) % 24) + 24) / 10}s`;
    return `<g transform="translate(${n(x)} ${n(y)})"><g class="wm-float" style="${pace};--m:${n(size * 0.05)}px"><path d="${fluff(size, rand)}" fill="${fill}" stroke-width="3.6"/><path d="${hatch}" stroke-width="1.6" opacity=".45"/><g transform="rotate(${n(tilt)}) translate(0 ${n(-size * 0.1)}) scale(${s})">${mood(m, c)}</g></g></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMax slice" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}
