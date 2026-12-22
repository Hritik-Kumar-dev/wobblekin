// Turn a finished SVG string into code for wherever it is going.

export const componentName = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');

const camel = (svg) => svg.replace(/ ([a-z]+)-([a-z]+)=/g, (m, a, b) => (a === 'aria' ? m : ` ${a}${b[0].toUpperCase()}${b.slice(1)}=`));
const lines = (svg) => svg.replace(/></g, '>\n<');
const indent = (text, by) => text.replace(/^/gm, ' '.repeat(by));

export const FORMATS = {
  svg: { label: 'SVG', make: (svg) => lines(svg) },
  react: {
    label: 'React',
    make: (svg, id) =>
      `export function ${componentName(id)}(props) {\n  return (\n${indent(lines(camel(svg)).replace('>', ' {...props}>'), 4)}\n  );\n}\n`,
  },
  vue: { label: 'Vue', make: (svg) => `<template>\n${indent(lines(svg), 2)}\n</template>\n` },
  css: {
    label: 'CSS',
    make: (svg, id) =>
      `.${id} {\n  width: 200px;\n  aspect-ratio: 1;\n  background: url("${dataUri(svg)}") center / contain no-repeat;\n}\n`,
  },
};

export const dataUri = (svg) =>
  'data:image/svg+xml,' + svg.replace(/"/g, "'").replace(/[%#<>&]/g, (c) => encodeURIComponent(c));
