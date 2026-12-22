import assert from 'node:assert/strict';
import { test } from 'node:test';
import { head } from '../src/lib/crowd.ts';
import { BODY_MOTIONS, STYLES, TYPES, characters, colorsOf, draw, motionCss } from '../src/lib/index.ts';
import type { StyleId } from '../src/lib/index.ts';
import { FORMATS, componentName, dataUri } from '../src/lib/formats.ts';
import { wellFormed } from './check-style.ts';

const styles = Object.keys(STYLES) as StyleId[];

test('ids are unique and usable as file, class and component names', () => {
  assert.equal(new Set(characters.map((c) => c.id)).size, characters.length);
  for (const c of characters) assert.match(c.id, /^[a-z]+(-[a-z]+)*$/);
});

test('every drawing belongs to a type, and no type is empty', () => {
  for (const c of characters) assert.ok(TYPES.includes(c.group), `${c.id}: ${c.group}`);
  for (const type of TYPES) assert.ok(characters.some((c) => c.group === type), type);
});

test('a seed always gives the same drawing, a new seed a new one', () => {
  assert.equal(draw('fox', { seed: 3 }), draw('fox', { seed: 3 }));
  assert.notEqual(draw('fox', { seed: 3 }), draw('fox', { seed: 4 }));
});

test('colours and ink can be replaced', () => {
  for (const { id } of characters) {
    const [first] = colorsOf(id);
    if (!first) continue; // marks can be ink only
    const svg = draw(id, { style: 'sticker', colors: { [first]: '#123456' }, ink: '#654321' });
    assert.ok(svg.includes('#123456'), id);
    if (id === 'fox') assert.ok(svg.includes('#654321'));
  }
});

test('wiggle adds frames only where a hand drew the line', () => {
  for (const style of styles) {
    assert.equal(draw('cat', { style, wiggle: true }).includes('<animate'), !!STYLES[style].live, style);
  }
});

test('motion can be changed, switched off, or left to the page', () => {
  for (const motion of BODY_MOTIONS) assert.match(draw('fox', { motion }), new RegExp(`class="wm-${motion}"`));
  assert.doesNotMatch(draw('fox', { motion: false }), /wm-|<style|<g/);
  const bare = draw('fox', { bare: true });
  assert.doesNotMatch(bare, /<style/);
  assert.equal(draw('fox').replace(/<style>.*?<\/style>/, ''), bare);
  assert.match(motionCss(bare), /@keyframes wm-wag/);
});

test('unknown names say what was wrong', () => {
  assert.throws(() => draw('unicat'), /unicat/);
  assert.throws(() => draw('cat', { style: 'oil' as StyleId }), /oil/);
});

test('formats', () => {
  const svg = draw('sleepy-cat', { wiggle: true });
  assert.equal(componentName('sleepy-cat'), 'SleepyCat');
  const jsx = FORMATS.react.make(svg, 'sleepy-cat');
  assert.match(jsx, /export function SleepyCat\(props: SVGProps<SVGSVGElement>\)/);
  assert.match(jsx, /aria-label="Sleepy cat" \{\.\.\.props\}>/);
  assert.doesNotMatch(jsx, /stroke-|shape-rendering| class=| style="/);
  assert.match(jsx, /<style>\{`@keyframes/);
  assert.match(FORMATS.vue.make(svg, 'sleepy-cat'), /<\/template>\n\n<style>\n@keyframes[\s\S]*<\/style>\n$/);
  assert.equal(FORMATS.vue.make(svg, 'sleepy-cat').match(/<style>/g)?.length, 1);
  assert.equal(decodeURIComponent(dataUri(svg).split(',').slice(1).join(',')), svg.replace(/"/g, "'"));
});

test('the logo is a well-formed image file', () => wellFormed(head(), 'logo'));
