import './fine/engrave.ts';
import './fine/water.ts';
import './fine/watch.ts';
import './fine/riso.ts';
import './fine/wallet.ts';
import './fine/rails.ts';
import './fine/heroes.ts';
import './fine/apart.ts';
import './fine/tape.ts';
import './fine/patch.ts';
import './fine/control.ts';
import './fine/post.ts';
import './fine/board.ts';
import './fine/cabinet.ts';
import './fine/ball.ts';
import './fine/noon.ts';
import './fine/clock.ts';
import './fine/awning.ts';
import './toys/carousel.ts';
import './toys/door.ts';
import './toys/stickers.ts';
import './toys/ghost.ts';
import './toys/fortune.ts';
import './toys/scales.ts';
import './toys/neon.ts';
import './toys/deep.ts';
import './toys/claw.ts';
import './toys/jungle.ts';
import './toys/latte.ts';
import './toys/poster.ts';
import './toys/jigsaw.ts';
import './toys/carrot.ts';
import './toys/badges.ts';
import './toys/box.ts';
import './toys/globe.ts';
import './toys/tabs.ts';
import './toys/pond.ts';
import './toys/board.ts';
import './toys/pompoms.ts';
import './toys/springs.ts';
import './toys/monster.ts';
import './toys/ride.ts';
import './toys/sloth.ts';
import './toys/chick.ts';
import './toys/pigeon.ts';
import './toys/greenhouse.ts';
import './toys/concertina.ts';
import './toys/lanterns.ts';
import './toys/book.ts';
import './toys/tin.ts';
import './toys/toaster.ts';
import './toys/cabin.ts';
import './toys/theatre.ts';
import './toys/bubbles.ts';
import './toys/coloring.ts';
import './toys/biscuit.ts';
import { build as make, sections } from './kit.ts';
import type { BuildOptions, Built, Font, SectionKind } from './kit.ts';

export { FONTS, contrast, isWide, sections } from './kit.ts';
export type { BuildOptions, Built, BuiltCreature, Palette, Section, SectionKind } from './kit.ts';
/** In the order they stand on a page. */
export const kinds: SectionKind[] = ['Heroes', 'Headers', 'Features', 'Customers', 'Pricing and questions', 'Calls to action', 'Footers', 'App screens', 'Page moments'];

export function build(id: string, options?: BuildOptions): Built {
  const out = make(id, options);
  const after = sections.find((s) => s.id === id)?.after;
  if (after) out.css += `\n${after}`;
  return out;
}

const fontLink = (fonts: Font[]) => `https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${f.google}`).join('&')}&display=swap`;

/** What a section with a live creature runs. `engine` is the text made by scripts/engine.ts. */
export const liveCode = ({ id, creature }: Built, engine: string) => `(() => {
${engine.trim().replaceAll('</script', '<\\/script')}
const canvas = document.querySelector('.wk-${id} canvas');
return Wobblekin.show(canvas, ${creature!.options})${creature!.still ? '?.hold(true)' : ''};
})();`;
const script = (parts: Built[], engine: string) => parts.filter((p) => p.creature && engine).map((p) => `\n<script>\n${liveCode(p, engine)}\n</script>\n`).join('');

export const toHtml = (out: Built, engine = '') => `<link rel="stylesheet" href="${fontLink(out.fonts)}">\n<style>\n${out.css}\n</style>\n\n${out.html}\n${script([out], engine)}`;

/** Several sections as one page. The hero gives up its own menu when a header is used. */
export interface BuiltPage { parts: Built[]; fonts: Font[]; css: string; html: string }
export function buildPage(ids: string[], options: BuildOptions = {}): BuiltPage {
  const parts = ids.map((id) => build(id, options));
  if (ids.some((id) => id.startsWith('header-'))) {
    for (const p of parts) if (p.id.startsWith('hero-')) p.html = p.html.replace(/\s*<header class="wk-nav">[\s\S]*?<\/header>/, '');
  }
  const fonts = [...new Set(parts.flatMap((p) => p.fonts))];
  return { parts, fonts, css: parts.map((p) => p.css).join('\n\n'), html: parts.map((p) => p.html).join('\n\n') };
}
export const pageToHtml = ({ parts, fonts, css, html }: BuiltPage, engine = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My page</title>
<link rel="stylesheet" href="${fontLink(fonts)}">
<style>
body { margin: 0; }

${css}
</style>
</head>
<body>

${html}
${script(parts, engine)}
</body>
</html>
`;

const VOID = /<(input|link|br|img|hr)([^>]*?)\/?>/g;
const RENAME: Record<string, string> = { class: 'className', for: 'htmlFor', autocomplete: 'autoComplete', tabindex: 'tabIndex', autocapitalize: 'autoCapitalize', spellcheck: 'spellCheck', minlength: 'minLength', 'mix-blend-mode': 'mixBlendMode' };
const quoted = (value: string) => (value.includes("'") ? `"${value}"` : `'${value}'`);
/** Our own markup only: enough of a converter for the attributes the sections use. */
export function toJsx(html: string): string {
  return html
    .replace(VOID, '<$1$2 />')
    .replace(/ style="([^"]*)"/g, (_, css: string) => ` style={{ ${css.split(';').filter(Boolean).map((r) => { const i = r.indexOf(':'); const k = r.slice(0, i).trim(); return `${k.startsWith('--') ? `'${k}'` : k.replace(/-(.)/g, (_m, c: string) => c.toUpperCase())}: ${quoted(r.slice(i + 1).trim())}`; }).join(', ')} }${css.includes('--') ? ' as CSSProperties' : ''}}`)
    .replace(/(<input[^>]*?) checked/g, '$1 defaultChecked')
    // a slider with a fixed value could not be moved; on a radio button the value is only its name
    .replace(/(<input type="range"[^>]*?) value=/g, '$1 defaultValue=')
    .replace(/ ([a-z]+(?:-[a-z]+)*)=(?=["{])/g, (m, k: string) => {
      if (RENAME[k]) return ` ${RENAME[k]}=`;
      if (k.startsWith('aria-') || k.startsWith('data-') || !k.includes('-')) return m;
      return ` ${k.replace(/-(.)/g, (_, c: string) => c.toUpperCase())}=`;
    })
    // TypeScript wants these as numbers
    .replace(/ (tabIndex|minLength|maxLength|rows|cols|colSpan|rowSpan)="(-?\d+)"/g, ' $1={$2}');
}
export const componentOf = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
/** Custom properties in a style attribute need a cast in TSX. */
const reactImport = (html: string) => (/ style="[^"]*--/.test(html) ? "import type { CSSProperties } from 'react';\n\n" : '');
/** The top of a component that shows a creature, and what goes inside it. */
const liveTop = (engine: string) => `// @ts-nocheck
'use client';
import { useEffect, useRef } from 'react';

const engine = () => {
${engine.trim()}
return Wobblekin;
};
let ready;

`;
const component = ({ id, html, creature }: Built, engine: string, head = '') => {
  const live = creature && engine;
  const jsx = `${head}${toJsx(html).replace(/^/gm, '      ')}`;
  return `function ${componentOf(id)}() {
${live ? `  const ref = useRef(null);
  useEffect(() => {
    ready ??= engine();
    const canvas = ref.current;
    const it = ready.show(canvas, ${creature.options});${creature.still ? '\n    it?.hold(true);' : ''}
    return () => it?.stop();
  }, []);
` : ''}  return (
    <>
${live ? jsx.replace('<canvas', '<canvas ref={ref}') : jsx}
    </>
  );
}`;
};
const styles = (fonts: Font[]) => `      <link rel="stylesheet" href="${fontLink(fonts)}" precedence="default" />
      <style>{css}</style>
`;
export const toReact = (out: Built, engine = '') => `${out.creature && engine ? liveTop(engine) : ''}${reactImport(out.html)}const css = \`
${out.css}
\`;

export ${component(out, engine, styles(out.fonts))}
`;

export const pageToReact = ({ parts, fonts, css, html }: BuiltPage, engine = '') => `${engine && parts.some((p) => p.creature) ? liveTop(engine) : ''}${reactImport(html)}const css = \`
${css}
\`;

${parts.map((p) => component(p, engine)).join('\n\n')}

export function Page() {
  return (
    <>
${styles(fonts)}${parts.map(({ id }) => `      <${componentOf(id)} />`).join('\n')}
    </>
  );
}
`;
