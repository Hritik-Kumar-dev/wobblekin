import './fonts.ts';
import './visits.ts';
import './style.css';
import './home.css';
import './lair.css';
import { FORMATS } from '../lib/formats.ts';
import { BODY_MOTIONS, INK, STYLES, TYPES, bodyMotion, characters, colorsOf, draw } from '../lib/index.ts';
import type { DrawOptions, MotionId, StyleId } from '../lib/index.ts';
import { build, sections, toHtml, toReact } from '../sections/index.ts';
import { benchStyle, startBench } from './bench.ts';
import { mountTile } from './card.ts';
import { startFind } from './find.ts';
import { lair } from './lair.ts';
import { alive, art, nameOf, play, startLife } from './life.ts';
import { styleList } from './looks.ts';
import { copySolid, isSolid, solid, solidEngine, solidList, styleOptions } from './solids.ts';
import type { AnyStyle, SolidChoice } from './solids.ts';
import { PLACES, builtFor, mock } from './places.ts';
import type { Mock, PlaceId } from './places.ts';
import type { Solid } from '../lib/solid/index.ts';
import { SOLIDS } from '../lib/solid/index.ts';
import { tint } from './tints.ts';
import { $, button, choices, copy, well, whenNear } from './ui.ts';

const counts: Record<string, number> = { art: characters.length, sections: sections.length };
for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) el.textContent = String(counts[el.dataset.count!]);
const infoOf = (id: string) => characters.find((c) => c.id === id)!;
const copySvg = (id: string, style: StyleId) => copy(FORMATS.svg.make(draw(id, { style }), id), `Copied ${nameOf(id)} in ${STYLES[style].label} as SVG`);
const options = (list: readonly (readonly [value: string, label: string])[]) => list.map(([v, label]) => `<option value="${v}">${label}</option>`).join('');

startLife(benchStyle);
startFind();
startBench();
alive($('cast'));
alive($('bench-view'));

/* ── The wall: real sections, each laid out for a window that suits its tile ── */

const WALL: [id: string, size: string, width: number][] = [
  ['hero-ride', 'w8', 1440], ['signin-peek', 'w4', 760],
  ['pricing-sizes', 'w7', 1440], ['notice-spot', 'w5 short', 640], ['header-pill', 'w5 short', 900],
  ['lost-404', 'w5', 900], ['footer-sit', 'w7', 1240],
];
for (const [id, size, width] of WALL) {
  const def = sections.find((s) => s.id === id)!;
  const tile = document.createElement('article');
  tile.className = `tile ${size}`;
  const link = document.createElement('a');
  link.href = `sections.html#${id}`;
  link.className = 'tile-view';
  link.setAttribute('aria-label', `Open ${def.name}`);
  link.innerHTML = '<span class="tile-page" inert></span>';
  const row = document.createElement('div');
  row.className = 'tile-row';
  row.innerHTML = `<h3>${def.name}</h3><span>${def.kind}</span>`;
  for (const [label, make] of [['HTML', toHtml], ['React', toReact]] as const) {
    row.append(button(label, () => copy(make(build(id)), `Copied ${def.name} as ${label}`), { class: 'text-btn', 'aria-label': `Copy ${def.name} as ${label}` }));
  }
  tile.append(link, row);
  $('wall-tiles').append(tile);
  mountTile(link.firstElementChild as HTMLElement, def, width);
}

/* ── The creatures ── */

lair($('lair'), 'dragon');

/* ── One drawing in every 3D style ── */

const IN_3D = ['cat', 'robot', 'guitarist', 'dragon', 'burger', 'octopus', 'house', 'peacock'];
let shapes: Solid[] = [];
let shape = IN_3D[0];
const fillShapes = () => {
  $('solids').style.setProperty('--ground', tint(infoOf(shape).group));
  for (const s of shapes) s.stop();
  shapes = solidList.map(([look], i) => solid($('solids').children[i].firstElementChild!, shape, look));
};
$('solids').append(...solidList.map(([look, label]) => {
  const card = document.createElement('article');
  card.innerHTML = `<div></div><div class="piece-row"><h3>${label}</h3></div>`;
  card.lastElementChild!.append(
    button('HTML', () => copySolid(shape, look), { class: 'text-btn', 'aria-label': `Copy ${label} as HTML` }),
    button('React', () => copySolid(shape, look, 'react'), { class: 'text-btn', 'aria-label': `Copy ${label} as React` }),
  );
  return card;
}));
const pickShape = choices($('solid-picks'), IN_3D.map((k) => [k, nameOf(k)] as const), (k) => {
  shape = k;
  fillShapes();
});
pickShape(shape);
whenNear($('solids'), () => {
  fillShapes();
  void solidEngine();
});

/* ── The variant sheet ── */

const ROWS = ['cat', 'maker', 'monster', 'flamingo', 'burger', 'bus'];
whenNear($('matrix'), () => {
  $('matrix').innerHTML = `<thead><tr><td></td>${styleList.map(([, label]) => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${ROWS.map((id) =>
    `<tr><th scope="row">${nameOf(id)}</th>${styleList.map(([s, label]) => `<td><button type="button" data-id="${id}" data-style="${s}" aria-label="Copy ${nameOf(id)} in ${label}">${art(id, { style: s, crop: true })}</button></td>`).join('')}</tr>`).join('')}</tbody>`;
  alive($('matrix'));
});
$('matrix').addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button');
  if (b) copySvg(b.dataset.id!, b.dataset.style as StyleId);
});

/* ── The grid of drawings ── */

const grid = { type: 'Animals', style: 'flat' as AnyStyle };
let gridShapes: Solid[] = [];
const fillGrid = () => {
  for (const s of gridShapes) s.stop();
  gridShapes = [];
  const look = grid.style;
  $('grid').innerHTML = characters.filter((c) => c.group === grid.type).map((c) => `<button type="button" data-id="${c.id}" aria-label="Copy ${c.name} as ${isSolid(look) ? 'HTML' : 'SVG'}"${c.tall ? ' class="long"' : ''}>${isSolid(look) ? '<i></i>' : art(c.id, { style: look, crop: true })}<span>${c.name}</span></button>`).join('');
  if (isSolid(look)) gridShapes = [...$('grid').children].map((b) => solid(b.firstElementChild!, (b as HTMLElement).dataset.id!, look, { drag: false }));
  $<HTMLAnchorElement>('grid-all').href = `art.html?style=${grid.style}&type=${encodeURIComponent(grid.type)}`;
};
choices($('grid-types'), [...TYPES].sort((a, b) => Number(a.endsWith(' scenes')) - Number(b.endsWith(' scenes'))).map((t) => [t, `${t} <span>${characters.filter((c) => c.group === t).length}</span>`] as const), (t) => {
  grid.type = t;
  fillGrid();
})(grid.type);
const gridStyle = $<HTMLSelectElement>('grid-style');
gridStyle.innerHTML = styleOptions;
gridStyle.value = grid.style;
gridStyle.addEventListener('change', () => {
  grid.style = gridStyle.value as AnyStyle;
  if (isSolid(grid.style)) void solidEngine();
  fillGrid();
});
whenNear($('grid'), fillGrid);
alive($('grid'));
$('grid').addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLElement>('button');
  if (b) isSolid(grid.style) ? void copySolid(b.dataset.id!, grid.style) : copySvg(b.dataset.id!, grid.style);
});

/* ── One drawing, every option ── */

const PICKS = ['dog', 'guitarist', 'dragon', 'whale', 'sunflower', 'windmill', 'camera', 'hero-town'];
const fresh = () => ({ style: 'doodle' as AnyStyle, motion: 'own', colors: {} as Record<string, string>, ink: '', weight: 1, wiggle: false, place: '' as PlaceId | '' });
let id = PICKS[0];
let set = fresh();
let page: Mock | null = null;
const place = $<HTMLSelectElement>('try-place');
const style = $<HTMLSelectElement>('try-style');
const motion = $<HTMLSelectElement>('try-motion');
const weight = $<HTMLInputElement>('try-weight');
const wiggle = $<HTMLInputElement>('try-wiggle');
const chosen = (): DrawOptions => ({
  colors: set.colors, weight: set.weight, wiggle: set.wiggle, motion: set.motion === 'own' ? true : set.motion === 'still' ? false : (set.motion as MotionId), ...(set.ink ? { ink: set.ink } : {}),
});
/** The figure when a 3D style is chosen, and what it was made from. */
let trying: { it: Solid; key: string } | null = null;
const chosenSolid = (): SolidChoice => ({
  ...(Object.keys(set.colors).length ? { colors: set.colors } : {}), ...(set.ink ? { ink: set.ink } : {}), ...(set.weight === 1 ? {} : { weight: set.weight }),
  ...(set.motion === 'still' ? { motion: false } : set.motion === 'own' ? {} : { move: set.motion as MotionId }),
});
function showOne() {
  const host = $('try-art');
  const look = set.style;
  if (isSolid(look)) {
    host.style.background = tint(infoOf(id).group);
    delete host.dataset.look;
    host.classList.toggle('wide', !!infoOf(id).tall);
    page = null;
    const { move, ...rest } = chosenSolid();
    const all = { look, colors: {}, ink: undefined, weight: 1, motion: true, ...rest };
    const key = `${id} ${move}`;
    if (trying?.key === key) trying.it.set(all);
    else {
      trying?.it.stop();
      trying = { key, it: solid(host, id, look, { ...all, move }) };
    }
    return void ($('try-copy').textContent = 'Copy HTML');
  }
  trying?.it.stop();
  trying = null;
  host.style.background = tint(infoOf(id).group);
  host.dataset.look = look;
  host.classList.toggle('wide', !!infoOf(id).tall);
  if (set.place) {
    if (!page) host.replaceChildren((page = mock()).el);
    page.show(set.place, id, look, chosen());
  } else {
    page = null;
    host.innerHTML = art(id, { style: look, ...chosen(), names: true });
  }
  $('try-copy').textContent = set.place ? 'Copy HTML' : 'Copy SVG';
}
function controls() {
  const flat = isSolid(set.style) ? null : STYLES[set.style];
  const look = flat ?? SOLIDS[set.style as keyof typeof SOLIDS];
  // a drawing in 3D is shown on its own
  place.disabled = !flat;
  if (!flat) set.place = '';
  const own = bodyMotion(infoOf(id));
  place.value = set.place;
  style.value = set.style;
  motion.innerHTML = options([['own', 'Its own'], ['still', 'Still'], ...(own ? BODY_MOTIONS.filter((m) => m !== own).map((m) => [m, m[0].toUpperCase() + m.slice(1)] as const) : [])]);
  motion.value = set.motion;
  weight.value = String(set.weight);
  weight.disabled = !!flat && (!!flat.view || set.style === 'flat');
  wiggle.checked = set.wiggle;
  wiggle.disabled = !flat?.live;
  $('try-wells').replaceChildren(
    well('Ink', set.ink || look.ink || INK, (v) => (set.ink = v, showOne())),
    ...(look.mono ? [] : colorsOf(id).slice(0, 5).map((c, i) => well(`Fill ${i + 1}`, set.colors[c] ?? c, (v) => (set.colors[c] = v, showOne())))),
  );
}
const change = (el: HTMLElement, type: string, fn: () => void, redo = false) => el.addEventListener(type, () => {
  fn();
  if (redo) controls();
  showOne();
});
place.innerHTML = options([['', 'Nothing, just the drawing'], ...PLACES.map((p) => [p.id, p.label] as const)]);
style.innerHTML = styleOptions;
change(place, 'change', () => (set.place = place.value as PlaceId | ''));
change(style, 'change', () => (set.style = style.value as AnyStyle), true);
change(motion, 'change', () => {
  set.motion = motion.value;
  if (set.motion !== 'still') play();
});
change(weight, 'input', () => (set.weight = Number(weight.value)));
change(wiggle, 'change', () => (set.wiggle = wiggle.checked));
change($('try-reset'), 'click', () => (set = fresh()), true);
choices($('try-picks'), PICKS.map((k) => [k, ''] as const), (k) => {
  id = k;
  set = { ...set, colors: {}, motion: 'own' };
  controls();
  showOne();
})(id);
for (const b of $('try-picks').children) {
  const k = (b as HTMLElement).dataset.value!;
  b.setAttribute('aria-label', nameOf(k));
  b.innerHTML = art(k, { style: 'flat', crop: true, motion: false });
  if (infoOf(k).tall) b.className = 'long';
}
const take = (react: boolean) => () => {
  const look = set.style;
  if (isSolid(look)) return void copySolid(id, look, react ? 'react' : 'html', chosenSolid());
  const label = react ? 'React' : set.place ? 'HTML' : 'SVG';
  const text = set.place
    ? (react ? toReact : toHtml)(builtFor(set.place, id, look, chosen()))
    : FORMATS[react ? 'react' : 'svg'].make(draw(id, { style: look, ...chosen() }), id);
  copy(text, set.place ? `Copied the section with ${nameOf(id)} as ${label}` : `Copied ${nameOf(id)} as ${label}`);
};
$('try-copy').addEventListener('click', take(false));
$('try-react').addEventListener('click', take(true));
controls();
whenNear($('try-art'), showOne);
alive($('try-art'));

whenNear($('close-art'), () => ($('close-art').innerHTML = art('footer-garden', { style: 'flat', names: true })));
alive($('close-art'));
