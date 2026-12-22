import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STYLES, characters, colorsOf, draw } from '../src/lib/index.js';
import { FORMATS, componentName, dataUri } from '../src/lib/formats.js';

const styles = Object.keys(STYLES);

test('ids are unique and usable as file, class and component names', () => {
  assert.equal(new Set(characters.map((c) => c.id)).size, characters.length);
  for (const c of characters) assert.match(c.id, /^[a-z]+(-[a-z]+)*$/);
});

for (const style of styles) {
  test(`${style}: every character draws clean, self-contained SVG`, () => {
    for (const { id } of characters) {
      const svg = draw(id, { style });
      assert.match(svg, /^<svg .*<\/svg>$/s, id);
      assert.doesNotMatch(svg, /NaN|undefined|null|Infinity/, id);
      assert.doesNotMatch(svg, / id=|url\(/, `${id} would clash when pasted twice`);
      assert.ok(svg.length < 24000, `${id} is ${svg.length} characters`);
    }
  });
}

test('a seed always gives the same drawing, a new seed a new one', () => {
  assert.equal(draw('fox', { seed: 3 }), draw('fox', { seed: 3 }));
  assert.notEqual(draw('fox', { seed: 3 }), draw('fox', { seed: 4 }));
});

test('colours and ink can be replaced', () => {
  for (const { id } of characters) {
    const [first] = colorsOf(id);
    const svg = draw(id, { style: 'sticker', colors: { [first]: '#123456' }, ink: '#654321' });
    assert.ok(svg.includes('#123456'), id);
    assert.ok(svg.includes('#654321'), id);
  }
});

test('wiggle adds frames only where a hand drew the line', () => {
  for (const style of styles) {
    assert.equal(draw('cat', { style, wiggle: true }).includes('<animate'), !!STYLES[style].live, style);
  }
});

test('unknown names say what was wrong', () => {
  assert.throws(() => draw('unicat'), /unicat/);
  assert.throws(() => draw('cat', { style: 'oil' }), /oil/);
});

test('formats', () => {
  const svg = draw('sleepy-cat', { wiggle: true });
  assert.equal(componentName('sleepy-cat'), 'SleepyCat');
  const jsx = FORMATS.react.make(svg, 'sleepy-cat');
  assert.match(jsx, /export function SleepyCat\(props\)/);
  assert.match(jsx, /aria-label="Sleepy cat" \{\.\.\.props\}>/);
  assert.doesNotMatch(jsx, /stroke-|shape-rendering/);
  assert.equal(decodeURIComponent(dataUri(svg).split(',').slice(1).join(',')), svg.replace(/"/g, "'"));
});
