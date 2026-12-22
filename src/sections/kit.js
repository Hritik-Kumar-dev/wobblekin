import { draw } from '../lib/index.js';
import { C } from '../lib/characters.js';
import { crowd } from '../lib/crowd.js';
import { light, mix } from '../lib/color.js';

export { C, crowd, mix };

export const FONTS = {
  onest: { family: 'Onest', google: 'Onest:wght@400..800' },
  familjen: { family: 'Familjen Grotesk', google: 'Familjen+Grotesk:wght@400..700' },
  rozha: { family: 'Rozha One', google: 'Rozha+One' },
  bagel: { family: 'Bagel Fat One', google: 'Bagel+Fat+One' },
  capra: { family: 'Caprasimo', google: 'Caprasimo' },
  pixel: { family: 'Pixelify Sans', google: 'Pixelify+Sans:wght@400..700' },
};

export const sections = [];
/**
 * kind, id, name, tags: how it is found.   fonts: keys of FONTS.
 * palette: bg, ink, accent, soft.          cast: default characters, one per slot.
 * style: drawing style of the cast.        height: preview height at 1440 wide.
 */
export const add = (def) => sections.push({ tags: '', cast: [], fonts: ['onest'], ...def });

const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** Whichever of the two reads better on this colour. */
export const on = (hex, dark = '#17131f', pale = '#ffffff') => (contrast(hex, dark) >= contrast(hex, pale) ? dark : pale);

const tidy = (text) => text.replace(/^\n+|\s+$/g, '').replace(/^ {4}/gm, '');

export function build(id, { palette = {}, style, cast = [] } = {}) {
  const s = sections.find((k) => k.id === id);
  if (!s) throw new Error(`No section called "${id}"`);
  const p = { ...s.palette, ...palette };
  const look = style ?? s.style;
  const names = s.cast.map((who, i) => cast[i] ?? who);
  const art = (who, { map = {}, ...rest } = {}) =>
    draw(typeof who === 'number' ? names[who] : who, { style: look, crop: true, decorative: true, colors: map, ...rest });
  const ctx = { p, art, cast: names, on, style: look, dark: light(p.bg) < 0.45 };
  const root = `.wk-${id}`;
  const css = `${root} {
  --bg: ${p.bg};
  --ink: ${p.ink};
  --accent: ${p.accent};
  --soft: ${p.soft};
  position: relative;
  overflow: ${s.spill ? 'visible' : 'hidden'};
  background: var(--bg);
  color: var(--ink);
  font: 400 1.125rem/1.55 '${FONTS[s.body ?? 'onest'].family}', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;

  *, *::before, *::after { box-sizing: border-box; margin: 0; }
  svg { display: block; width: 100%; height: auto; }
  a { color: inherit; text-decoration: none; }
  ul { padding: 0; list-style: none; }
  h1, h2, h3 { text-wrap: balance; }
  :focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
${tidy(s.css(ctx)).replace(/^/gm, '  ')}
}`.replace(/[ \t]+$/gm, '');
  const used = new Set([s.body ?? 'onest', ...s.fonts]);
  return { id, name: s.name, css, html: tidy(s.html(ctx)), fonts: [...used].map((k) => FONTS[k]) };
}

// Pieces shared by several sections
export const nav = (brand, links, cta) => `<header class="wk-nav">
        <a class="wk-brand" href="#">${brand}</a>
        <nav aria-label="Main">${links.map((l) => `<a href="#">${l}</a>`).join('')}</nav>
        ${cta ? `<a class="wk-nav-cta" href="#">${cta}</a>` : ''}
      </header>`;
export const navCss = `
    .wk-nav { position: relative; z-index: 3; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; padding: 1.5rem clamp(1.25rem, 6vw, 5.5rem); }
    .wk-nav nav { display: flex; gap: clamp(1rem, 2.4vw, 2.25rem); font-size: 1rem; }
    .wk-nav nav a { padding: 0.65rem 0; text-decoration: underline transparent 2px; text-underline-offset: 6px; transition: text-decoration-color 160ms; }
    .wk-nav nav a:hover { text-decoration-color: currentColor; }
    .wk-nav-cta { padding: 0.65rem 0; font-weight: 700; }
    .wk-brand { font-size: 1.5rem; font-weight: 700; letter-spacing: -0.02em; }
    @media (max-width: 48rem) { .wk-nav nav { display: none; } }`;
export const btnCss = (radius = '999px') => `
    .wk-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 3.5rem; padding: 0 1.75rem; border: 2px solid var(--ink); border-radius: ${radius}; font: inherit; font-weight: 700; white-space: nowrap; cursor: pointer; transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1), background-color 160ms; }
    .wk-btn:active { transform: scale(0.97); }`;
export const actions = (main, other) => `<div class="wk-actions"><a class="wk-btn wk-main" href="#">${main}</a>${other ? `<a class="wk-btn" href="#">${other}</a>` : ''}</div>`;
