import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STYLES, characters, draw } from '../src/lib/index.ts';
import type { StyleId } from '../src/lib/index.ts';

const TAG = /^<(\/?[\w:-]+)((?: [\w:-]+="[^"<]*")*)\s*\/?>$/;
export const wellFormed = (svg: string, name: string) => {
  for (const [found] of svg.matchAll(/<(?!style)[^>]+>/g)) assert.match(found, TAG, name);
};

/** Every drawing in one style. Each style has a file of its own, so they are checked side by side. */
export function checkStyle(style: StyleId) {
  const all = characters.map((c) => ({ ...c, svg: draw(c.id, { style }) }));
  // thread and gold take more strokes than a pen does
  const [limit, wide] = STYLES[style].craft ? [240000, 560000] : [120000, 300000];

  test(`${style}: every drawing is clean, self-contained SVG`, () => {
    for (const { id, svg, tall } of all) {
      assert.match(svg, /^<svg .*<\/svg>$/s, id);
      assert.doesNotMatch(svg, /NaN|undefined|null|Infinity/, id);
      assert.doesNotMatch(svg, / id=|url\(/, `${id} would clash when pasted twice`);
      assert.ok(svg.length < (tall ? wide : limit), `${id} is ${svg.length} characters`);
    }
  });

  test(`${style}: every drawing moves, and stops for people who ask for less motion`, () => {
    for (const { id, svg } of all) {
      const used = new Set([...svg.matchAll(/class="wm-([a-z]+)"/g)].map((m) => m[1]));
      assert.ok(used.size, `${id} stands still`);
      for (const name of used) assert.ok(svg.includes(`@keyframes wm-${name}{`), `${id}: no rules for ${name}`);
      assert.match(svg, /@media\(prefers-reduced-motion:reduce\)\{\[class\^=wm-\]\{animation:none\}\}/);
      assert.equal(svg.split('<g').length, svg.split('</g>').length, `${id}: groups are not closed`);
    }
  });

  test(`${style}: drawings are well-formed XML, so they work as image files`, () => {
    for (const { id } of all) wellFormed(draw(id, { style, wiggle: true }), id);
  });
}
