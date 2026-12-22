import assert from 'node:assert/strict';
import { test } from 'node:test';
import { transformWithOxc } from 'vite';
import { build, contrast, sections, toHtml, toReact } from '../src/sections/index.js';

test('ids are unique', () => assert.equal(new Set(sections.map((s) => s.id)).size, sections.length));

for (const s of sections) {
  test(`${s.id}: standalone, scoped and light enough to paste`, () => {
    const out = build(s.id);
    assert.ok(out.html.includes(`class="wk-${s.id}"`));
    assert.ok(out.css.startsWith(`.wk-${s.id} {`));
    assert.equal(out.css.split('{').length, out.css.split('}').length, 'balanced css');
    const page = toHtml(out);
    assert.doesNotMatch(page, /undefined|NaN|\[object|<script/);
    assert.ok(page.length < 100000, `${page.length} characters`);
    // every animation switches off on request
    if (/animation:/.test(out.css)) assert.match(out.css, /prefers-reduced-motion/);
  });
  test(`${s.id}: React output compiles`, async () => {
    const code = toReact(build(s.id));
    assert.doesNotMatch(code, / class=| for=| stroke-width=| style="/);
    await transformWithOxc(code, `${s.id}.jsx`);
  });
  test(`${s.id}: can be recast and recoloured`, () => {
    const out = toHtml(build(s.id, { palette: { bg: '#123456' }, cast: s.cast.map(() => 'fox'), style: 'line' }));
    assert.ok(out.includes('#123456'));
  });
  test(`${s.id}: text is readable`, () => {
    // this one sets its text on the surface colour
    const ground = s.id === 'footer-sea' ? s.palette.soft : s.palette.bg;
    assert.ok(contrast(ground, s.palette.ink) >= 4.5);
  });
}
