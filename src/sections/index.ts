import './heroes.ts';
import './edges.ts';
import './blocks.ts';
import './spots.ts';
import { build as make, sections } from './kit.ts';
import type { BuildOptions, Built, Font } from './kit.ts';

export { FONTS, contrast, isWide, sections } from './kit.ts';
export type { BuildOptions, Built, Palette, Section, SectionKind } from './kit.ts';
export const kinds = [...new Set(sections.map((s) => s.kind))];

export function build(id: string, options?: BuildOptions): Built {
  const out = make(id, options);
  const after = sections.find((s) => s.id === id)?.after;
  if (after) out.css += `\n${after}`;
  return out;
}

const fontLink = (fonts: Font[]) => `https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${f.google}`).join('&')}&display=swap`;

export const toHtml = ({ html, css, fonts }: Built) => `<link rel="stylesheet" href="${fontLink(fonts)}">\n<style>\n${css}\n</style>\n\n${html}\n`;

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
export const pageToHtml = ({ fonts, css, html }: BuiltPage) => `<!doctype html>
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

</body>
</html>
`;

const VOID = /<(input|link|br|img|hr)([^>]*?)\/?>/g;
const RENAME: Record<string, string> = { class: 'className', for: 'htmlFor', autocomplete: 'autoComplete', 'mix-blend-mode': 'mixBlendMode' };
/** Our own markup only: enough of a converter for the attributes the sections use. */
export function toJsx(html: string): string {
  return html
    .replace(VOID, '<$1$2 />')
    .replace(/ style="([^"]*)"/g, (_, css: string) => ` style={{ ${css.split(';').filter(Boolean).map((r) => { const i = r.indexOf(':'); const k = r.slice(0, i).trim(); return `${k.startsWith('--') ? `'${k}'` : k.replace(/-(.)/g, (_m, c: string) => c.toUpperCase())}: '${r.slice(i + 1).trim()}'`; }).join(', ')} }${css.includes('--') ? ' as CSSProperties' : ''}}`)
    .replace(/<details([^>]*?) open>/g, '<details$1 open>')
    .replace(/ ([a-z]+(?:-[a-z]+)*)=(?=["{])/g, (m, k: string) => {
      if (RENAME[k]) return ` ${RENAME[k]}=`;
      if (k.startsWith('aria-') || k.startsWith('data-') || !k.includes('-')) return m;
      return ` ${k.replace(/-(.)/g, (_, c: string) => c.toUpperCase())}=`;
    });
}
export const componentOf = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
/** Custom properties in a style attribute need a cast in TSX. */
const reactImport = (html: string) => (/ style="[^"]*--/.test(html) ? "import type { CSSProperties } from 'react';\n\n" : '');
export const toReact = ({ id, html, css, fonts }: Built) => `${reactImport(html)}const css = \`
${css}
\`;

export function ${componentOf(id)}() {
  return (
    <>
      <link rel="stylesheet" href="${fontLink(fonts)}" precedence="default" />
      <style>{css}</style>
${toJsx(html).replace(/^/gm, '      ')}
    </>
  );
}
`;

export const pageToReact = ({ parts, fonts, css, html: all }: BuiltPage) => `${reactImport(all)}const css = \`
${css}
\`;

${parts.map(({ id, html }) => `function ${componentOf(id)}() {
  return (
    <>
${toJsx(html).replace(/^/gm, '      ')}
    </>
  );
}`).join('\n\n')}

export function Page() {
  return (
    <>
      <link rel="stylesheet" href="${fontLink(fonts)}" precedence="default" />
      <style>{css}</style>
${parts.map(({ id }) => `      <${componentOf(id)} />`).join('\n')}
    </>
  );
}
`;
