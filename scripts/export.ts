// Writes every character in every style to svg/<style>/<id>.svg, and every section to sections/<id>.html and .tsx
import { mkdirSync, writeFileSync } from 'node:fs';
import { STYLES, characters, draw } from '../src/lib/index.ts';
import type { StyleId } from '../src/lib/index.ts';
import { build, sections, toHtml, toReact } from '../src/sections/index.ts';
import { engine } from './engine.ts';

const root = new URL('../svg/', import.meta.url);
let count = 0;
for (const style of Object.keys(STYLES) as StyleId[]) {
  mkdirSync(new URL(`${style}/`, root), { recursive: true });
  for (const { id } of characters) {
    writeFileSync(new URL(`${style}/${id}.svg`, root), draw(id, { style }));
    count++;
  }
}
const pages = new URL('../sections/', import.meta.url);
mkdirSync(pages, { recursive: true });
for (const { id, creature } of sections) {
  const code = creature ? (await engine(creature.id)).code : '';
  writeFileSync(new URL(`${id}.html`, pages), toHtml(build(id), code));
  writeFileSync(new URL(`${id}.tsx`, pages), toReact(build(id), code));
}
console.log(`Wrote ${count} drawings to svg/ and ${sections.length} sections to sections/`);
