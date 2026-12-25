import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BEASTS } from '../src/lib/beasts/index.ts';
import { TYPES, characters } from '../src/lib/index.ts';
import { FONTS, sections } from '../src/sections/index.ts';
import { APPS, ORIGIN, appHead, fillPage, fillPreview, makeSite, sizes } from '../scripts/pages/site.ts';
import { CATEGORIES, CREATURES, DRAWINGS, SECTIONS } from '../scripts/pages/words.ts';

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const site = await makeSite(async (id) => `var Wobblekin = '${id}';`);
const [page, preview] = [read('src/site/page.html'), read('src/site/preview.html')];
const made = new Map(site.pages.map((p) => [p.path, fillPage(page, p)]));
for (const [file, app] of Object.entries(APPS)) made.set(app.path, appHead(file, read(file)));
const heads = [...made].map(([path, html]) => ({ path, html, title: html.match(/<title>(.*?)<\/title>/)?.[1] ?? '', description: html.match(/<meta name="description" content="(.*?)"/)?.[1] ?? '' }));

test('every section, type and creature has its words, and nothing else has', () => {
  const same = (a: string[], b: string[]) => assert.deepEqual([...a].sort(), [...b].sort());
  same(Object.keys(SECTIONS), sections.map((s) => s.id));
  same(CATEGORIES.flatMap((c) => c.ids), sections.map((s) => s.id));
  same(Object.keys(DRAWINGS), TYPES);
  same(Object.keys(CREATURES), BEASTS.map((b) => b.id));
});

test('addresses, titles and descriptions are unique, and fit a search result', () => {
  assert.equal(new Set(site.pages.map((p) => p.path)).size, site.pages.length);
  for (const key of ['title', 'description'] as const) assert.equal(new Set(heads.map((h) => h[key])).size, heads.length, `two pages share a ${key}`);
  for (const h of heads) {
    assert.ok(h.title.length >= 20 && h.title.length <= 68, `${h.path}: title of ${h.title.length}`);
    assert.ok(h.description.length >= 70 && h.description.length <= 180, `${h.path}: description of ${h.description.length}`);
    assert.match(h.path, /^\/(?:[a-z0-9-]+\/)*(?:[a-z]+\.html)?$/);
  }
});

test('each page has one headline, its own address and valid data', () => {
  for (const { path, html } of heads) {
    // the creature editor writes the name of the creature on show into its own
    if (path !== '/creatures.html') assert.equal(html.match(/<h1/g)?.length, 1, `${path}: one h1`);
    assert.ok(html.includes(`<link rel="canonical" href="${ORIGIN}${path}" />`), path);
    assert.ok(!html.includes('<!--') || path.endsWith('.html') || path === '/', `${path}: a slot was not filled`);
    assert.ok(!/undefined|\[object|NaN/.test(html.replace(/<pre[\s\S]*?<\/pre>/g, '')), path);
    for (const [, data] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) assert.ok(JSON.parse(data)['@graph'].length);
    for (const [img] of html.matchAll(/<img [^>]*>/g)) assert.match(img, / alt="/, path);
  }
});

test('every link and picture on the pages leads somewhere', () => {
  const ids = new Map([...made].map(([path, html]) => [path, new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))]));
  const known = (path: string) => made.has(path) || site.previews.has(path) || site.files.has(path) || existsSync(new URL(`../public${path}`, import.meta.url));
  for (const [path, html] of made) {
    for (const [, to] of html.replace(/<pre[\s\S]*?<\/pre>/g, '').matchAll(/ (?:href|src|data-file|data-live)="(\/[^"]*|#[^"]*)"/g)) {
      if (to.startsWith('/src/')) continue;
      const [file, id] = to.split('#');
      const at = file.split('?')[0] || path;
      assert.ok(known(at), `${path} links to ${to}`);
      if (id && !APPS[at.slice(1)]) assert.ok(ids.get(at)?.has(id), `${path} links to ${to}, and there is no such place on the page`);
    }
    const image = html.match(/og:image" content="(.*?)"/)![1].replace(ORIGIN, '');
    assert.ok(known(image), `${path}: ${image}`);
  }
});

test('the editors know the sections, drawings and creatures that the pages send people to', () => {
  const [ids, beasts, drawn] = [new Set(sections.map((s) => s.id)), new Set(BEASTS.map((b) => b.id)), new Set(characters.map((c) => c.id))];
  for (const html of made.values()) {
    for (const [, id] of html.matchAll(/"\/sections\.html#([^"]+)"/g)) assert.ok(ids.has(id), id);
    for (const [, id] of html.matchAll(/"\/creatures\.html#([^"]+)"/g)) assert.ok(beasts.has(id), id);
    for (const [, id] of html.matchAll(/"\/art\.html\?style=[a-z]+#([^"]+)"/g)) assert.ok(drawn.has(id), id);
  }
});

test('the site map lists every page once, and no preview', () => {
  const listed = [...site.files.get('/sitemap.xml')!.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(ORIGIN, ''));
  assert.deepEqual([...listed].sort(), [...made.keys()].sort());
  assert.match(site.files.get('/robots.txt')!, /Sitemap: https:\/\/.*\/sitemap\.xml/);
  for (const [path, p] of site.previews) assert.match(fillPreview(preview, p), /<meta name="robots" content="noindex" \/>/, path);
});

test('every picture was taken, and the window it was taken in is known', () => {
  const known = sizes();
  for (const id of [...sections.map((s) => s.id), ...BEASTS.map((b) => `creature-${b.id}`)]) {
    assert.ok(known[id], `run: node scripts/shots.ts ${id}`);
    assert.ok(Math.abs(known[id][0] / known[id][1] - 1200 / 630) < 0.01, id);
  }
});

test('counts on the home page are right, and the previews have every font', () => {
  const home = read('index.html');
  for (const n of [`${sections.length} page sections`, `${characters.length} animated SVG drawings`, `${BEASTS.length} live 3D creatures`]) assert.ok(home.includes(n), n);
  assert.ok(read('sections.html').includes(`${sections.length} page sections`));
  assert.ok(read('art.html').includes(`${characters.length} drawings`));
  const [css, frames] = [read('src/site/faces.css'), read('src/site/fonts.ts')];
  for (const { family } of Object.values(FONTS)) assert.ok(css.includes(`'${family}'`) && frames.includes(`'${family}'`), family);
});
