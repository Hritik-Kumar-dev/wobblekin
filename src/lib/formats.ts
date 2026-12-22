// Turn a finished SVG string into code for wherever it is going.

interface Format {
  label: string;
  make(svg: string, id: string): string;
}
export type FormatId = 'svg' | 'react' | 'vue' | 'css';

export const componentName = (id: string) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

const camel = (svg: string) => svg.replace(/ ([a-z]+)-([a-z]+)=/g, (m, a: string, b: string) => (a === 'aria' ? m : ` ${a}${b[0].toUpperCase()}${b.slice(1)}=`));
const lines = (svg: string) => svg.replace(/></g, '>\n<');
const ratio = (svg: string) => {
  const [w, h] = svg.match(/viewBox="\S+ \S+ (\S+) (\S+)"/)!.slice(1).map(Number);
  return w === h ? '1' : `${w} / ${h}`;
};
const indent = (text: string, by: number) => text.replace(/^/gm, ' '.repeat(by));

export const FORMATS: Record<FormatId, Format> = {
  svg: { label: 'SVG', make: (svg) => lines(svg) },
  react: {
    label: 'React',
    make: (svg, id) =>
      `import type { SVGProps } from 'react';\n\nexport function ${componentName(id)}(props: SVGProps<SVGSVGElement>) {\n  return (\n${indent(lines(camel(svg)).replace('>', ' {...props}>'), 4)}\n  );\n}\n`,
  },
  vue: { label: 'Vue', make: (svg) => `<template>\n${indent(lines(svg), 2)}\n</template>\n` },
  css: {
    label: 'CSS',
    make: (svg, id) =>
      `.${id} {\n  width: ${ratio(svg) === '1' ? '200px' : '100%'};\n  aspect-ratio: ${ratio(svg)};\n  background: url("${dataUri(svg)}") center / contain no-repeat;\n}\n`,
  },
};

export const dataUri = (svg: string) =>
  'data:image/svg+xml,' + svg.replace(/"/g, "'").replace(/[%#<>&]/g, (c) => encodeURIComponent(c));
