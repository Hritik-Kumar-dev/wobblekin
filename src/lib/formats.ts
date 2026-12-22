// Turn a finished SVG string into code for wherever it is going.

interface Format {
  label: string;
  make(svg: string, id: string): string;
}
export type FormatId = 'svg' | 'react' | 'vue' | 'css';

export const componentName = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

const camel = (svg: string) => svg.replace(/ ([a-z]+)-([a-z]+)=/g, (m, a: string, b: string) => (a === 'aria' ? m : ` ${a}${b[0].toUpperCase()}${b.slice(1)}=`));
const lines = (svg: string) => svg.replace(/></g, '>\n<');
/** The motion rules, one per line, wherever they are going. */
const rules = (css: string) => css.replace(/\}(?=[.@])/g, '}\n');
const spread = (svg: string, wrap: (css: string) => string) => lines(svg).replace(/<style>(.*?)<\/style>/, (_, css: string) => `<style>${wrap(rules(css))}</style>`);
/** style="a:b" becomes style={{ a: 'b' }}. Custom properties are not in React's types, hence the cast. */
const styleObjects = (svg: string) => svg.replace(/ style="([^"]*)"/g, (_, css: string) => {
  const pairs = css.split(';').map((rule) => rule.split(':')).map(([k, v]) => `${k.startsWith('--') ? `'${k}'` : k.replace(/-(.)/g, (_m, c: string) => c.toUpperCase())}: '${v}'`);
  return ` style={{ ${pairs.join(', ')} }${css.includes('--') ? ' as CSSProperties' : ''}}`;
}).replaceAll('<g class=', '<g className=');
const ratio = (svg: string) => {
  const [w, h] = svg.match(/viewBox="\S+ \S+ (\S+) (\S+)"/)!.slice(1).map(Number);
  return w === h ? '1' : `${w} / ${h}`;
};
const indent = (text: string, by: number) => text.replace(/^/gm, ' '.repeat(by));

export const FORMATS: Record<FormatId, Format> = {
  svg: { label: 'SVG', make: (svg) => spread(svg, (css) => css) },
  react: {
    label: 'React',
    make: (svg, id) =>
      `import type { ${svg.includes('--m:') ? 'CSSProperties, ' : ''}SVGProps } from 'react';\n\nexport function ${componentName(id)}(props: SVGProps<SVGSVGElement>) {\n  return (\n${indent(spread(styleObjects(camel(svg)), (css) => `{\`${css}\`}`).replace('>', ' {...props}>'), 4)}\n  );\n}\n`,
  },
  vue: {
    label: 'Vue',
    // Vue drops style tags inside a template, so the rules move to a block of their own
    make: (svg) => {
      const css = svg.match(/<style>(.*?)<\/style>/)?.[1];
      return `<template>\n${indent(lines(svg.replace(/<style>.*?<\/style>/, '')), 2)}\n</template>\n${css ? `\n<style>\n${rules(css)}\n</style>\n` : ''}`;
    },
  },
  css: {
    label: 'CSS',
    make: (svg, id) =>
      `.${id} {\n  width: ${ratio(svg) === '1' ? '200px' : '100%'};\n  aspect-ratio: ${ratio(svg)};\n  background: url("${dataUri(svg)}") center / contain no-repeat;\n}\n`,
  },
};

export const dataUri = (svg: string) =>
  'data:image/svg+xml,' + svg.replace(/"/g, "'").replace(/[%#<>&]/g, (c) => encodeURIComponent(c));
