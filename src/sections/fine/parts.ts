import { contrast, on } from '../kit.ts';
import type { Palette } from '../kit.ts';
import { mix } from '../../lib/color.ts';

// What the premium sections share: one type scale, one button, hairlines made from the text colour, a set of thin icons.

/** Fades of the text colour, so that a new palette carries them along. */
export const base = (p: Palette, serif = false) => `
    --line: color-mix(in oklab, var(--ink) 12%, transparent);
    --quiet: color-mix(in oklab, var(--ink) 66%, var(--bg));
    --wash: color-mix(in oklab, var(--ink) 5%, transparent);
    --side: max(clamp(1.25rem, 5.5vw, 5rem), calc((100% - 78rem) / 2));
    --out: cubic-bezier(0.22, 1, 0.36, 1);
    font-size: 1rem; line-height: 1.5; letter-spacing: -0.008em; font-feature-settings: 'ss01', 'cv11';
    h1, h2 { font-weight: ${serif ? 400 : 500}; letter-spacing: ${serif ? '-0.03em' : '-0.045em'}; line-height: 1; ${serif ? "font-family: Newsreader, Georgia, serif; font-optical-sizing: auto;" : ''} }
    h3 { font-size: 1.0625rem; font-weight: 550; letter-spacing: -0.015em; line-height: 1.3; }
    button, input { font: inherit; letter-spacing: inherit; color: inherit; }
    :focus-visible { outline: 2px solid ${contrast(p.bg, p.accent) >= 3 ? 'var(--accent)' : 'currentColor'}; outline-offset: 3px; border-radius: 6px; }
    .wk-seen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation: none !important; transition: none !important; } }`;

/** One button in two weights. It steps on hover and gives under the finger. */
export const button = (fill = 'var(--ink)', words = 'var(--bg)') => `
    .wk-btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 2.875rem; padding: 0 1.15rem; border: 0; border-radius: 11px; background: ${fill}; color: ${words}; font-size: 0.9375rem; font-weight: 550; white-space: nowrap; cursor: pointer; box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.16), 0 1px 2px rgb(0 0 0 / 0.18); transition: transform 200ms var(--out), filter 200ms; }
    .wk-btn svg { width: 1rem; transition: transform 260ms var(--out); }
    .wk-btn.wk-soft { background: color-mix(in oklab, currentColor 10%, transparent); color: inherit; box-shadow: none; }
    .wk-btn:active { transform: scale(0.975); }
    @media (hover: hover) { .wk-btn:hover { filter: brightness(1.08); } .wk-btn:hover svg { transform: translateX(3px); } .wk-btn.wk-soft:hover { background: color-mix(in oklab, currentColor 16%, transparent); filter: none; } }`;

export const bar = `
    .wk-nav { position: relative; z-index: 4; display: flex; align-items: center; gap: 2rem; height: 4.75rem; padding: 0 var(--side); font-size: 0.9375rem; white-space: nowrap; }
    .wk-nav nav { display: flex; flex: 1; gap: 1.75rem; }
    .wk-nav nav a, .wk-nav-cta { opacity: 0.82; transition: opacity 160ms; }
    .wk-nav a:hover { opacity: 1; }
    .wk-brand { display: flex; align-items: center; gap: 0.55rem; font-size: 1.0625rem; font-weight: 600; letter-spacing: -0.025em; }
    .wk-brand svg { width: 1.375rem; }
    @media (max-width: 48rem) { .wk-nav { justify-content: space-between; gap: 1rem; } .wk-nav nav { display: none; } .wk-brand { margin-right: auto; } }
    @media (max-width: 23rem) { .wk-nav-cta:has(+ .wk-btn) { display: none; } }`;

const MARKS = {
  noon: '<path d="M10.25 11.5h3.5V22h-3.5z"/><circle cx="12" cy="5.75" r="3.75"/>',
  coin: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 4.5a5.5 5.5 0 0 1 5.5 5.5H12z"/>',
  bolt: '<path d="M3 3h8v8H3zM13 13h8v8h-8zM13 3h8L13 11zM3 21l8-8v8z"/>',
  ring: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10"/>',
};
export const mark = (name: keyof typeof MARKS) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${MARKS[name]}</svg>`;

export const menu = (logo: keyof typeof MARKS, brand: string, links: string[], quiet: string, cta?: string) => `<header class="wk-nav">
        <a class="wk-brand" href="#">${mark(logo)}${brand}</a>
        <nav aria-label="Main">${links.map((l) => `<a href="#">${l}</a>`).join('')}</nav>
        <a class="wk-nav-cta" href="#">${quiet}</a>${cta ? `
        <a class="wk-btn wk-soft" href="#">${cta}</a>` : ''}
      </header>`;

const ICONS = {
  arrow: 'M4 10h12M11 5l5 5-5 5', check: 'M4.5 10.5l3.5 3.5 7.5-8', plus: 'M10 4v12M4 10h12', down: 'M6 8l4 4 4-4', search: 'M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11M13 13l4 4',
  inbox: 'M3 11l2.5-7h9l2.5 7v5H3zM3 11h4l1 2h4l1-2h4', time: 'M3 6h8M7 10h9M5 14h7', chart: 'M4 16V9M10 16V4M16 16v-5', user: 'M10 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6M4 17c.6-3 3-4.5 6-4.5s5.4 1.5 6 4.5',
  mail: 'M3 5h14v10H3zM3 6l7 5 7-5', cal: 'M3 5h14v12H3zM3 9h14M7 3v4M13 3v4', file: 'M5 3h7l3 3v11H5zM12 3v3h3', chat: 'M3 4h14v10H9l-4 3v-3H3z', code: 'M7 6l-4 4 4 4M13 6l4 4-4 4', data: 'M4 5c0-1 2.7-2 6-2s6 1 6 2-2.7 2-6 2-6-1-6-2M4 5v10c0 1 2.7 2 6 2s6-1 6-2V5M4 10c0 1 2.7 2 6 2s6-1 6-2',
  lock: 'M5 9h10v8H5zM7 9V6.5a3 3 0 0 1 6 0V9', key: 'M7 13a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M10.5 9.5H17v3M14 9.5v2', card: 'M2.5 5h15v10h-15zM2.5 8.5h15', bell: 'M5 13V9a5 5 0 0 1 10 0v4l1.5 2h-13zM8.5 17h3', flag: 'M5 17V3.5h10l-2 3.5 2 3.5H5', grid: 'M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z',
};
export type IconName = keyof typeof ICONS;
export const icon = (name: IconName, extra = '') => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}><path d="${ICONS[name]}"/></svg>`;

/** A picture made of filters or shapes, for a background. */
export const image = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Brush marks: light hairs that run along the metal. */
export const hairs = (w: number, h: number, grain: string, strength: number) => image(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><filter id='h' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='${grain}' numOctaves='2' seed='5' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${+(strength * 4).toFixed(2)} 0 0 0 ${+(strength * -1.7).toFixed(2)}'/></filter><rect width='100%' height='100%' filter='url(#h)'/></svg>`);

/** Fine film grain: a small tile that repeats, so it costs almost nothing to paint. */
export const grain = (strength = 0.5) => `background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1.4 -.35'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E"); opacity: ${strength}; mix-blend-mode: overlay; pointer-events: none;`;

/** A colour as printing ink: darkened until it shows on white paper. */
export const inked = (hex: string) => [0, 0.2, 0.35, 0.5].map((t) => mix(hex, '#14141c', t)).find((c) => contrast(c, '#ffffff') >= 3) ?? '#14141c';

/** The same drawing more than once: written out the first time, then pointed at. */
export const twice = (svg: string, id: string) => {
  const [, open, inside] = svg.match(/^(<svg[^>]*>)([\s\S]*)<\/svg>$/)!;
  return [`${open}<g id="${id}">${inside}</g></svg>`, `${open}<use href="#${id}"/></svg>`];
};

export { mix, on };
