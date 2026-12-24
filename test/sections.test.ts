import assert from 'node:assert/strict';
import { test } from 'node:test';
import { transformWithOxc } from 'vite';
import { build, buildPage, contrast, isWide, pageToHtml, pageToReact, sections, toHtml, toReact } from '../src/sections/index.ts';

/** The markup of one element with everything in it. */
function partOf(html: string, id: string) {
  const open = html.match(new RegExp(`<([a-zA-Z]+)[^>]*\\sid="${id}"[^>]*>`));
  assert.ok(open, `#${id} is drawn again, but it is not there`);
  if (open[0].endsWith('/>')) return open[0];
  let depth = 0;
  for (const tag of html.slice(open.index).matchAll(new RegExp(`<(/?)${open[1]}\\b[^>]*?(/?)>`, 'g'))) {
    if (tag[1]) depth--;
    else if (!tag[2]) depth++;
    if (!depth) return html.slice(open.index, open.index! + tag.index + tag[0].length);
  }
  return '';
}
/** Attributes that React writes in camel case, as HTML writes them. */
const CAMEL = new Set('accesskey autocapitalize autocomplete autocorrect autofocus autoplay colspan contenteditable crossorigin datetime enctype enterkeyhint formaction hreflang inputmode maxlength minlength novalidate playsinline popovertarget readonly referrerpolicy rowspan spellcheck srcset tabindex usemap'.split(' '));
const LOOK = /(?:^|[;{\s])(?:fill|stroke|color|opacity|display|visibility|transform|translate|rotate|scale)\s*:/;

test('ids are unique', () => assert.equal(new Set(sections.map((s) => s.id)).size, sections.length));

for (const s of sections) {
  test(`${s.id}: standalone, scoped and light enough to paste`, () => {
    const out = build(s.id);
    assert.ok(out.html.includes(`class="wk-${s.id}"`));
    assert.ok(out.css.startsWith(`.wk-${s.id} {`));
    assert.equal(out.css.split('{').length, out.css.split('}').length, 'balanced css');
    const page = toHtml(out);
    assert.doesNotMatch(page, /undefined|NaN|\[object|<script/);
    assert.ok(page.length < (s.cast.some(isWide) ? 320000 : 100000), `${page.length} characters`);
    // every animation switches off on request
    if (/animation:/.test(out.css)) assert.match(out.css, /prefers-reduced-motion/);
  });
  test(`${s.id}: every brace in the CSS is closed`, () => {
    // one too many silently takes the next rule with it
    let depth = 0;
    for (const [brace] of build(s.id).css.replace(/"[^"]*"|'[^']*'/g, '').matchAll(/[{}]/g)) { depth += brace === '{' ? 1 : -1; assert.ok(depth >= 0, 'a brace too many'); }
    assert.equal(depth, 0);
  });
  test(`${s.id}: what is drawn twice brings its own colours`, () => {
    // a rule that names something around the drawing does not reach the copy that <use> makes
    const { html, css } = build(s.id);
    for (const id of new Set([...html.matchAll(/<use[^>]*href="#([^"]+)"/g)].map((m) => m[1])))
      for (const name of new Set([...partOf(html, id).matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/))))
        for (const [, where, rule] of css.matchAll(new RegExp(`([^{};]*\\.${name}(?![\\w-])[^{};]*)\\{([^{}]*)`, 'g')))
          assert.doesNotMatch(rule, LOOK, `#${id} is drawn again, and "${where.trim()}" is lost in the copy`);
  });
  test(`${s.id}: React output compiles`, async () => {
    const code = toReact(build(s.id));
    assert.doesNotMatch(code, / class=| for=| stroke-width=| style="/);
    for (const [tag] of code.slice(code.indexOf('  return (')).matchAll(/<[a-z][^>]*>/g)) for (const [, name] of tag.replace(/"[^"]*"/g, '').matchAll(/ ([a-z]+)(?=[=\s/>])/g)) assert.ok(!CAMEL.has(name), `React does not know "${name}"`);
    await transformWithOxc(code, `${s.id}.tsx`);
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

test('a section with a creature carries its engine, and lets go of it in React', async () => {
  const engine = 'var Wobblekin = { show() {} };';
  const out = build('hero-dragon');
  assert.equal(toHtml(out, engine).match(/<script>/g)?.length, 1);
  assert.match(toHtml(build('hero-dragon', { motion: false }), engine), /hold\(true\)/);
  const code = toReact(out, engine);
  assert.match(code, /<canvas ref=\{ref\}/);
  assert.match(code, /it\?\.stop\(\)/);
  await transformWithOxc(code, 'hero.tsx');
  const page = buildPage(['hero-dragon', 'cta-typeball']);
  assert.equal(pageToHtml(page, engine).match(/<script>/g)?.length, 1);
  await transformWithOxc(pageToReact(page, engine), 'page.tsx');
  // a section without one never gets a script
  assert.doesNotMatch(toHtml(build('hero-rails'), engine), /<script/);
});

test('a slider can be moved in React', () => {
  const code = toReact(build('hero-rails'));
  assert.match(code, /type="range"[^>]* defaultValue="7"/);
  assert.doesNotMatch(code, /type="range"[^>]* value=/);
});

test('switches keep working in React: set at the start, then left alone', () => {
  const code = toReact(build('pricing-switch'));
  assert.match(code, / defaultChecked/);
  assert.doesNotMatch(code, / checked/);
});

test('a whole page has one menu, one stylesheet and compiles', async () => {
  const page = buildPage(['header-pill', 'hero-garden', 'features-bento', 'cta-parade', 'footer-crowd']);
  const html = pageToHtml(page);
  assert.equal(html.match(/<header/g)?.length, 1);
  assert.equal(html.match(/<style>/g)?.length, 1);
  assert.match(html, /class="wk-hero-garden"/);
  await transformWithOxc(pageToReact(page), 'page.tsx');
  // without a header, the hero keeps its own
  assert.match(pageToHtml(buildPage(['hero-garden', 'footer-sea'])), /<header class="wk-nav">/);
});

test('line art on a dark palette is drawn in light lines, not as a white blob', () => {
  const { html } = build('hero-ride', { style: 'line', art: { ink: '#ffffff' }, palette: { bg: '#17123a', ink: '#ffffff' } });
  const art = html.slice(html.indexOf('class="wk-dog"')).split('</div>')[0];
  assert.match(art, /fill="#17123a"/);
  assert.doesNotMatch(art, /fill="#ffffff"[^>]*stroke="#ffffff"/);
});

test('the gears of the watch mesh at the speeds they turn at', () => {
  const { css } = build('hero-watch');
  const seconds = (part: string) => Number(css.match(new RegExp(`\\.wk-${part} \\{ animation: wk-turn (\\d+)s`))![1]);
  assert.equal(seconds('centre') / seconds('third'), 64 / 8);
  assert.equal(seconds('third') / seconds('fourth'), 60 / 8);
  assert.equal(seconds('fourth') / seconds('escape'), 70 / 7);
});

test('engraved and two-ink creatures take their inks from the palette', () => {
  for (const [id, print] of [['hero-engraved', 'lines'], ['hero-riso', 'dots']]) {
    const out = build(id, { palette: { ink: '#123456' } });
    assert.match(out.creature!.options, new RegExp(`print: '${print}'`));
    assert.match(out.css, /--ink: #123456/);
    assert.match(out.css, /canvas \{[^}]*color: var\(--ink\)/);
  }
});
