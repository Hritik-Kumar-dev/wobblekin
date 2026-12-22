import './heroes.js';
import './edges.js';
import './blocks.js';
import { build as make, sections } from './kit.js';

export { FONTS, contrast, sections } from './kit.js';
export const kinds = [...new Set(sections.map((s) => s.kind))];

export function build(id, options) {
  const out = make(id, options);
  const after = sections.find((s) => s.id === id).after;
  if (after) out.css += `\n${after}`;
  return out;
}

const fontLink = (fonts) => `https://fonts.googleapis.com/css2?${fonts.map((f) => `family=${f.google}`).join('&')}&display=swap`;

export const toHtml = ({ html, css, fonts }) => `<link rel="stylesheet" href="${fontLink(fonts)}">\n<style>\n${css}\n</style>\n\n${html}\n`;

const VOID = /<(input|link|br|img|hr)([^>]*?)\/?>/g;
const RENAME = { class: 'className', for: 'htmlFor', autocomplete: 'autoComplete', 'mix-blend-mode': 'mixBlendMode' };
/** Our own markup only: enough of a converter for the attributes the sections use. */
export function toJsx(html) {
  return html
    .replace(VOID, '<$1$2 />')
    .replace(/ style="([^"]*)"/g, (_, css) => ` style={{ ${css.split(';').filter(Boolean).map((r) => { const i = r.indexOf(':'); return `'${r.slice(0, i).trim()}': '${r.slice(i + 1).trim()}'`; }).join(', ')} }}`)
    .replace(/<details([^>]*?) open>/g, '<details$1 open>')
    .replace(/ ([a-z]+(?:-[a-z]+)*)=(?=["{])/g, (m, k) => {
      if (RENAME[k]) return ` ${RENAME[k]}=`;
      if (k.startsWith('aria-') || k.startsWith('data-') || !k.includes('-')) return m;
      return ` ${k.replace(/-(.)/g, (_, c) => c.toUpperCase())}=`;
    });
}
export const componentOf = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
export const toReact = ({ id, html, css, fonts }) => `const css = \`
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
