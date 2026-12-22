// Writes every character in every style to svg/<style>/<id>.svg, and every section to sections/<id>.html and .jsx
import { mkdirSync, writeFileSync } from 'node:fs';
import { STYLES, characters, draw } from '../src/lib/index.js';
import { build, sections, toHtml, toReact } from '../src/sections/index.js';

const root = new URL('../svg/', import.meta.url);
let count = 0;
for (const style of Object.keys(STYLES)) {
  mkdirSync(new URL(`${style}/`, root), { recursive: true });
  for (const { id } of characters) {
    writeFileSync(new URL(`${style}/${id}.svg`, root), draw(id, { style }));
    count++;
  }
}
const pages = new URL('../sections/', import.meta.url);
mkdirSync(pages, { recursive: true });
for (const { id } of sections) {
  writeFileSync(new URL(`${id}.html`, pages), toHtml(build(id)));
  writeFileSync(new URL(`${id}.jsx`, pages), toReact(build(id)));
}
console.log(`Wrote ${count} drawings to svg/ and ${sections.length} sections to sections/`);
