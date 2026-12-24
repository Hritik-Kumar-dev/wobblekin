import { STYLES, characters, draw, motionCss } from '../lib/index.ts';
import type { DrawOptions, StyleId } from '../lib/index.ts';
import { C } from '../lib/characters.ts';
import { crowd } from '../lib/crowd.ts';
import { light, mix } from '../lib/color.ts';

export { C, crowd, mix };

export interface Font {
  family: string;
  /** How Google Fonts spells it, with its weights. */
  google: string;
}
export interface Palette { bg: string; ink: string; accent: string; soft: string }
/** Draws a member of the cast by slot number, or any drawing by id. `map` swaps fills. */
export type Art = (who: number | string, options?: DrawOptions & { map?: Record<string, string> }) => string;
export interface SectionContext {
  p: Palette;
  art: Art;
  cast: string[];
  style: StyleId;
  /** Whether the background is dark. */
  dark: boolean;
}
/** Whether a drawing is one of the wide scenes. */
export const isWide = (id: string) => !!characters.find((c) => c.id === id)?.tall;

export type SectionKind = 'Heroes' | 'Headers' | 'Footers' | 'Calls to action' | 'Features' | 'Pricing and questions' | 'Customers' | 'App screens' | 'Page moments';
export interface Section {
  id: string;
  kind: SectionKind;
  name: string;
  tags: string;
  palette: Palette;
  /** Default drawings, one per slot, and the style they are drawn in. */
  cast: string[];
  style: StyleId;
  fonts: FontId[];
  body?: FontId;
  /** Preview height at 1440 wide. */
  height: number;
  /** Premium sections are calm: no figures that grow under the pointer, and their own way to arrive. */
  fine?: boolean;
  /** A live creature stands in this section's canvas. */
  creature?: Creature;
  /** Something hangs outside the section, so it must not clip. */
  spill?: boolean;
  /** Top-level CSS that cannot be nested: keyframes. */
  after?: string;
  css(context: SectionContext): string;
  html(context: SectionContext): string;
}
/** Which creature, and the options its stage gets, as code. */
export interface Creature { id: string; options: string }
export interface BuiltCreature extends Creature { still: boolean }
export interface BuildOptions {
  palette?: Partial<Palette>;
  style?: StyleId;
  cast?: string[];
  /** Changes to every drawing: colours, ink, line weight, seed. */
  art?: DrawOptions;
  /** Pass false for a section that stands still. */
  motion?: boolean;
}
export interface Built { id: string; name: string; css: string; html: string; fonts: Font[]; creature?: BuiltCreature }

export type FontId = 'geist' | 'news' | 'bodoni' | 'jost' | 'dela' | 'onest' | 'familjen' | 'rozha' | 'bagel' | 'capra' | 'pixel';
export const FONTS: Record<FontId, Font> = {
  geist: { family: 'Geist', google: 'Geist:wght@400..700' },
  news: { family: 'Newsreader', google: 'Newsreader:opsz,wght@6..72,300..600' },
  bodoni: { family: 'Bodoni Moda', google: 'Bodoni+Moda:opsz,wght@6..96,400..800' },
  jost: { family: 'Jost', google: 'Jost:wght@300..600' },
  dela: { family: 'Dela Gothic One', google: 'Dela+Gothic+One' },
  onest: { family: 'Onest', google: 'Onest:wght@400..800' },
  familjen: { family: 'Familjen Grotesk', google: 'Familjen+Grotesk:wght@400..700' },
  rozha: { family: 'Rozha One', google: 'Rozha+One' },
  bagel: { family: 'Bagel Fat One', google: 'Bagel+Fat+One' },
  capra: { family: 'Caprasimo', google: 'Caprasimo' },
  pixel: { family: 'Pixelify Sans', google: 'Pixelify+Sans:wght@400..700' },
};

export const sections: Section[] = [];
const STAND_IN = '#010203';

type Optional = 'tags' | 'cast' | 'fonts' | 'style';
export const add = (def: Omit<Section, Optional> & Partial<Pick<Section, Optional>>) => sections.push({ tags: '', cast: [], fonts: ['onest'], style: 'doodle', ...def });

const luminance = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** Whichever of the two reads better on this colour. */
export const on = (hex: string, dark = '#17131f', pale = '#ffffff') => (contrast(hex, dark) >= contrast(hex, pale) ? dark : pale);

const ENTER = '@keyframes wk-enter { from { opacity: 0; transform: translateY(1.5rem); } }';
/** Figures grow a little under the pointer, with everything they are glued to. The words of a hero arrive one after the other, once. */
const lively = (hero: boolean, craft: boolean) => `  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    svg > g { transition: scale 320ms cubic-bezier(0.34, 1.56, 0.64, 1); }
    svg[overflow]:has(> g:hover) > g { scale: 1.07; }
${craft ? '' : '    svg:not([overflow]) > g:not(.wm-drift, .wm-glow):hover { scale: 1.07; }\n'}  }
${hero ? `  @media (prefers-reduced-motion: no-preference) {
    h1, h1 ~ * { animation: wk-enter 800ms cubic-bezier(0.23, 1, 0.32, 1) backwards; }
    h1 + * { animation-delay: 90ms; }
    h1 + * + * { animation-delay: 180ms; }
  }
` : ''}`;

const STILL = '  *, *::before, *::after { animation: none !important; }\n';
const tidy = (text: string) => text.replace(/^\n+|\s+$/g, '').replace(/^ {4}/gm, '');

export function build(id: string, { palette = {}, style, cast = [], art: tweaks = {}, motion = true }: BuildOptions = {}): Built {
  const s = sections.find((k) => k.id === id);
  if (!s) throw new Error(`No section called "${id}"`);
  const p = { ...s.palette, ...palette };
  const look = style ?? s.style;
  const names = s.cast.map((who, i) => cast[i] ?? who);
  const art: Art = (who, { map = {}, ...rest } = {}) => {
    const id = typeof who === 'number' ? names[who] : who;
    const options = { style: look, crop: true, decorative: true, bare: true, motion, ...rest, ...tweaks, colors: { ...map, ...tweaks.colors } };
    // A material brings its own ink: glaze is blue and lead is grey, whatever the page around it says.
    if (STYLES[options.style].craft) return draw(id, { ...options, ink: tweaks.ink });
    // White shapes need a dark outline. A light ink on them would leave a blank silhouette.
    if (!options.ink || contrast(options.ink, '#ffffff') > 2) return draw(id, options);
    if (!STYLES[options.style].mono) return draw(id, { ...options, ink: undefined });
    // One-ink styles turn inside out: light lines around shapes filled with the background.
    return draw(id, { ...options, ink: STAND_IN }).replaceAll('#ffffff', p.bg).replaceAll(STAND_IN, options.ink);
  };
  const ctx: SectionContext = { p, art, cast: names, style: look, dark: light(p.bg) < 0.45 };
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
${s.fine ? (motion ? '' : STILL) : motion ? lively(s.kind === 'Heroes', !!STYLES[look].craft || look === 'sticker') : ''}${tidy(s.css(ctx)).replace(/^/gm, '  ')}
}`.replace(/[ \t]+$/gm, '');
  const html = tidy(s.html(ctx));
  // the rules every moving part shares come once, after the section's own
  const shared = [motion && !s.fine && s.kind === 'Heroes' ? ENTER : '', (motion ? motionCss(html) : '').replace(/\}(?=[.@])/g, '}\n')].filter(Boolean).map((r) => `\n${r}`).join('');
  const used = new Set([s.body ?? 'onest', ...s.fonts]);
  return { id, name: s.name, css: css + shared, html, fonts: [...used].map((k) => FONTS[k]), ...(s.creature ? { creature: { ...s.creature, still: !motion } } : {}) };
}

// Pieces shared by several sections
export const nav = (brand: string, links: string[], cta?: string) => `<header class="wk-nav">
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
export const actions = (main: string, other?: string) => `<div class="wk-actions"><a class="wk-btn wk-main" href="#">${main}</a>${other ? `<a class="wk-btn" href="#">${other}</a>` : ''}</div>`;
