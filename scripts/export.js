// Writes every character in every style to svg/<style>/<id>.svg
import { mkdirSync, writeFileSync } from 'node:fs';
import { STYLES, characters, draw } from '../src/lib/index.js';

const root = new URL('../svg/', import.meta.url);
let count = 0;
for (const style of Object.keys(STYLES)) {
  mkdirSync(new URL(`${style}/`, root), { recursive: true });
  for (const { id } of characters) {
    writeFileSync(new URL(`${style}/${id}.svg`, root), draw(id, { style }));
    count++;
  }
}
console.log(`Wrote ${count} files to svg/`);
