import { FORMATS, dataUri } from '../lib/formats.ts';
import type { FormatId } from '../lib/formats.ts';
import { BODY_MOTIONS, INK, STYLES, TYPES, bodyMotion, characters, colorsOf, draw } from '../lib/index.ts';
import type { CharacterInfo, DrawOptions, MotionId, StyleId } from '../lib/index.ts';
import { MOVING } from '../lib/moving.ts';
import type { MovingFormat } from '../lib/moving.ts';
import { SOLIDS } from '../lib/solid/index.ts';
import type { Solid, SolidId } from '../lib/solid/index.ts';
import { toHtml, toReact } from '../sections/index.ts';
import { alive, art as picture, play, poke, quiet } from './life.ts';
import { looks, styleList } from './looks.ts';
import { PLACES, builtFor, mock } from './places.ts';
import type { Mock, PlaceId } from './places.ts';
import { copySolid, isSolid, solid, solidCode, solidEngine, solidList } from './solids.ts';
import type { AnyStyle, SolidChoice } from './solids.ts';
import { tint } from './tints.ts';
import { $, button, choices, copy, well, whenNear, wireDialog } from './ui.ts';

interface Tile { tile: HTMLElement; art: HTMLElement; c: CharacterInfo; seen: boolean; text: string; solid?: Solid }
const tiles = new Map<string, Tile>();
const shelves = new Map<string, HTMLElement>();
const state: { style: AnyStyle; group: string; words: string[] } = { style: 'doodle', group: 'All', words: [] };
/** The last choice of each kind, for when you switch back. */
const last: { drawn: StyleId; solid: SolidId } = { drawn: 'doodle', solid: 'clay' };
const drawn = () => state.style as StyleId;
let onChange = () => {};
export const whenCastChanges = (fn: () => void) => (onChange = fn);
export const castState = () => ({ id: open?.id, style: state.style, group: state.group });
export const hasCharacter = (id: string) => tiles.has(id);

let pressGroup: (group: string) => void;
let pressStyle: (style: AnyStyle) => void;
let pressKind: (kind: 'drawn' | 'solid') => void;
export function startCast() {
  const countOf = (g: string) => characters.filter((c) => g === 'All' || c.group === g).length;
  pressGroup = choices($('groups'), ['All', ...TYPES].map((g): [string, string] => [g, `${g}<span>${countOf(g)}</span>`]), setGroup);
  pressKind = choices($('kinds'), [['drawn', 'Drawn'], ['solid', '3D']] as const, (kind) => setStyle(last[kind]));
  for (const type of TYPES) {
    const shelf = document.createElement('section');
    shelf.className = 'type';
    shelf.style.setProperty('--tint', tint(type));
    shelf.innerHTML = `<h2>${type}</h2><div class="people${type === 'Scenes' ? ' big' : type.endsWith(' scenes') ? ' wide' : ''}"></div>`;
    shelves.set(type, shelf);
    $('cast-list').append(shelf);
  }
  for (const c of characters) {
    const tile = document.createElement('div');
    tile.className = 'piece';
    const art = button('', () => show(c.id), { class: 'art', 'aria-label': `Open ${c.name}` });
    const row = document.createElement('div');
    row.className = 'piece-row';
    row.append(
      Object.assign(document.createElement('span'), { textContent: c.name }),
      button('Copy', () => (isSolid(state.style) ? copySolid(c.id, state.style) : copy(FORMATS.svg.make(draw(c.id, { style: state.style }), c.id), `Copied ${c.name} as SVG`)), { class: 'text-btn', 'aria-label': `Copy ${c.name}` }),
    );
    tile.append(art, row);
    shelves.get(c.group)!.lastElementChild!.append(tile);
    const t: Tile = { tile, art, c, seen: false, text: [c.name, c.group, ...c.tags].join(' ').toLowerCase() };
    tiles.set(c.id, t);
    watch(t);
    greet(t);
    alive(art);
  }
  const search = $<HTMLInputElement>('find-character');
  search.addEventListener('input', () => {
    state.words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    filter();
  });
  alive($('sheet-art'));
  startSheet();
}
/** Draw it when it comes near the screen; the old style stays up until then. */
const watch = (t: Tile) => whenNear(t.art, () => {
  t.seen = true;
  paint(t);
});
export function setGroup(g: string) {
  state.group = g;
  pressGroup(g);
  filter();
  if (scrollY > $('library').offsetTop) $('library').scrollIntoView();
  onChange();
}
function paint(t: Tile, wiggle = false) {
  if (isSolid(state.style)) {
    // the same canvas takes the next style
    if (t.solid) t.solid.set({ look: state.style });
    else t.solid = solid(t.art, t.c.id, state.style, { drag: false, poke: false });
    return;
  }
  t.solid?.stop();
  t.solid = undefined;
  t.art.innerHTML = picture(t.c.id, { style: state.style, wiggle });
}

/** Point at a drawing and it jumps. The ones drawn by hand also wobble, like a flick book. */
function greet(t: Tile) {
  let wobbling = false;
  t.art.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || quiet() || !t.seen) return;
    if (t.solid) return t.c.tall ? undefined : t.solid.poke();
    if (STYLES[drawn()].live && !t.c.tall) {
      wobbling = true;
      paint(t, true);
    }
    if (!t.c.tall) poke(t.art, 0.09);
  });
  t.art.addEventListener('pointerleave', () => {
    if (wobbling) paint(t);
    wobbling = false;
  });
}

function filter() {
  let shown = 0;
  for (const { tile, c, text } of tiles.values()) {
    tile.hidden = !((state.group === 'All' || state.group === c.group) && state.words.every((w) => text.includes(w)));
    if (!tile.hidden) shown++;
  }
  for (const shelf of shelves.values()) shelf.hidden = !shelf.querySelector('.piece:not([hidden])');
  $('no-cast').hidden = shown > 0;
  $('no-cast').textContent = `Nothing ${state.group === 'All' ? '' : `in ${state.group.toLowerCase()} `}matches that. Try a simpler word, like “fox”, “sleepy” or “ocean”${state.group === 'All' ? '' : ', or choose All'}.`;
}

/** The row of styles: ten drawn ones, or eight in 3D. */
let row: Solid[] = [];
let shownKind = '';
function styleRow(kind: 'drawn' | 'solid') {
  if (kind === shownKind) return;
  shownKind = kind;
  for (const r of row) r.stop();
  row = [];
  if (kind === 'drawn') pressStyle = choices($('styles'), styleList.map(([s, label]) => [s, `${picture('cat', { style: s })}<span>${label}</span>`] as const), setStyle) as typeof pressStyle;
  else {
    pressStyle = choices($('styles'), solidList.map(([s, label]) => [s, `<i></i><span>${label}</span>`] as const), setStyle) as typeof pressStyle;
    row = solidList.map(([s], i) => solid($('styles').children[i].firstElementChild!, 'cat', s, { drag: false, poke: false }));
  }
  pressKind(kind);
}
export function setStyle(s: AnyStyle) {
  state.style = s;
  if (isSolid(s)) {
    last.solid = s;
    void solidEngine();
  } else last.drawn = s;
  styleRow(isSolid(s) ? 'solid' : 'drawn');
  pressStyle(s);
  for (const t of tiles.values()) if (t.seen) watch(t);
  onChange();
}

/* ── One character ── */

interface Draft { id: string; seed: number; colors: Record<string, string>; ink: string | null; weight: number; wiggle: boolean; motion: MotionId | 'own' | 'still'; depth: number; follow: number }
let open: Draft | null = null;
let format: FormatId = 'svg';
let moving: MovingFormat = 'html';
/** The 3D figure in the dialog, and what it was made from. */
let figure: { it: Solid; key: string } | null = null;
/** Where the drawing is shown: on its own, or in a place on a page. It stays put while you step through. */
let place: PlaceId | null = null;
let page: Mock | null = null;
const FOR_PAGES = { html: ['HTML', toHtml], react: ['React', toReact] } as const;
let pageFormat: keyof typeof FOR_PAGES = 'html';
const inkOf = (d: Draft) => d.ink ?? (isSolid(state.style) ? SOLIDS[state.style].ink : STYLES[state.style].ink) ?? INK;
const options = (d: Draft): DrawOptions => ({ style: drawn(), seed: d.seed, colors: d.colors, ink: inkOf(d), weight: d.weight, wiggle: d.wiggle, motion: motionOf(d) });
const motionOf = (d: Draft) => (d.motion === 'own' ? true : d.motion === 'still' ? false : d.motion);
/** The 3D options that were changed; the rest stay out of the code. */
const solidOptions = (d: Draft): SolidChoice => ({
  ...(d.ink ? { ink: d.ink } : {}), ...(Object.keys(d.colors).length ? { colors: d.colors } : {}), ...(d.weight === 1 ? {} : { weight: d.weight }),
  ...(d.depth === 1 ? {} : { depth: d.depth }), ...(d.follow === 1 ? {} : { follow: d.follow }),
  ...(d.motion === 'still' ? { motion: false } : d.motion === 'own' ? {} : { move: d.motion }),
});
const nameOf = (d: Draft) => tiles.get(d.id)!.c.name;
const weight = $<HTMLInputElement>('weight');
const wiggle = $<HTMLInputElement>('wiggle');
const depth = $<HTMLInputElement>('depth');
const follow = $<HTMLInputElement>('follow');

export function show(id: string) {
  open = { id, seed: 1, colors: {}, ink: null, weight: 1, wiggle: false, motion: 'own', depth: 1, follow: 1 };
  $('sheet-name').textContent = nameOf(open);
  $('sheet-art').style.background = tint(tiles.get(id)!.c.group);
  $('sheet-art').classList.toggle('wide', !!tiles.get(id)!.c.tall);
  const dialog = $<HTMLDialogElement>('sheet');
  if (!dialog.open) dialog.showModal();
  controls(open);
  formats();
  render();
  onChange();
}
let faces: Solid[] = [];
function controls(open: Draft) {
  const flat = isSolid(state.style) ? null : STYLES[state.style];
  const pick = (s: AnyStyle, i: number) => {
    setStyle(s);
    controls(open);
    formats();
    render();
    ($('sheet-looks').children[i] as HTMLElement | undefined)?.focus();
  };
  for (const f of faces) f.stop();
  faces = [];
  if (flat) $('sheet-looks').replaceChildren(...looks(open.id, drawn(), pick));
  else {
    const who = tiles.get(open.id)!.c.tall ? 'cat' : open.id;
    $('sheet-looks').replaceChildren(...solidList.map(([s, label], i) => button(`<i></i><span>${label}</span>`, () => pick(s, i), { 'aria-pressed': s === state.style })));
    faces = solidList.map(([s], i) => solid($('sheet-looks').children[i].firstElementChild!, who, s, { drag: false, poke: false }));
  }
  choices($('sheet-kinds'), [['drawn', 'Drawn'], ['solid', '3D']] as const, (kind) => pick(last[kind], -1))(flat ? 'drawn' : 'solid');
  for (const el of document.querySelectorAll<HTMLElement>('#sheet [data-for]')) el.hidden = (el.dataset.for === 'solid') === !!flat;
  const set = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    render();
  };
  $('sheet-wells').replaceChildren(
    well('Ink', inkOf(open), set((v) => (open.ink = v))),
    ...((flat ?? SOLIDS[state.style as SolidId]).mono ? [] : colorsOf(open.id).slice(0, 7).map((c, i) => well(`Fill ${i + 1}`, open.colors[c] ?? c, set((v) => (open.colors[c] = v))))),
  );
  // a scene has no body of its own to move, only the figures in it
  const own = bodyMotion(tiles.get(open.id)!.c);
  const motions: (readonly [Draft['motion'], string])[] = [['own', 'Its own'], ['still', 'Still'], ...(own ? BODY_MOTIONS.filter((m) => m !== own).map((m) => [m, m[0].toUpperCase() + m.slice(1)] as const) : [])];
  choices($('sheet-motions'), motions, (m) => {
    open.motion = m;
    if (m !== 'still') play();
    render();
  })(open.motion);
  weight.value = String(open.weight);
  weight.disabled = !!flat && (!!flat.view || state.style === 'flat');
  depth.value = String(open.depth);
  follow.value = String(open.follow);
  wiggle.checked = open.wiggle;
  wiggle.disabled = !flat?.live;
  $<HTMLButtonElement>('again').disabled = !flat?.live;
}
function render() {
  if (!open) return;
  if (isSolid(state.style)) return renderSolid(open, state.style);
  figure?.it.stop();
  figure = null;
  if (place) {
    if (!page) $('sheet-art').replaceChildren((page = mock()).el);
    page.show(place, open.id, drawn(), inPlace(open));
  } else {
    page = null;
    $('sheet-art').innerHTML = picture(open.id, { ...options(open), names: true });
  }
  $('sheet-code').textContent = code(open).text;
  $('sheet-copy').textContent = `Copy ${code(open).label}`;
}
function renderSolid(d: Draft, look: SolidId) {
  page = null;
  const { move, ...rest } = solidOptions(d);
  const key = `${d.id} ${move}`;
  const all = { look, ink: undefined, colors: {}, weight: 1, depth: 1, follow: 1, motion: true, ...rest };
  if (figure?.key === key && $('sheet-art').querySelector('canvas')) figure.it.set(all);
  else {
    figure?.it.stop();
    figure = { key, it: solid($('sheet-art'), d.id, look, { ...all, move }) };
  }
  $('sheet-copy').textContent = `Copy ${MOVING[moving]}`;
  void solidCode(moving, d.id, look, solidOptions(d), true).then((text) => open === d && isSolid(state.style) && ($('sheet-code').textContent = text));
}
/** Only what was changed by hand, so each section can still pick its own ink. */
const inPlace = (d: Draft): DrawOptions => ({ seed: d.seed, colors: d.colors, weight: d.weight, wiggle: d.wiggle, motion: motionOf(d), ...(d.ink ? { ink: d.ink } : {}) });
function code(d: Draft) {
  if (!place) return { label: FORMATS[format].label, text: FORMATS[format].make(draw(d.id, options(d)), d.id) };
  const [label, make] = FOR_PAGES[pageFormat];
  return { label: `section as ${label}`, text: make(builtFor(place, d.id, drawn(), inPlace(d))) };
}
/** A drawing copies in four formats, a whole section in two. */
function formats() {
  if (isSolid(state.style)) return choices($('sheet-formats'), (Object.keys(MOVING) as MovingFormat[]).map((k) => [k, MOVING[k]] as const), (k) => (moving = k, render()))(moving);
  if (place) choices($('sheet-formats'), [['html', 'HTML'], ['react', 'React']] as const, (k) => (pageFormat = k, render()))(pageFormat);
  else choices($('sheet-formats'), (Object.keys(FORMATS) as FormatId[]).map((k) => [k, FORMATS[k].label] as const), (k) => (format = k, render()))(format);
}
function startSheet() {
  const hint = () => ($('uses-hint').textContent = PLACES.find((p) => p.id === place)?.hint ?? 'Choose a place to see this drawing in a finished section, then copy that section.');
  choices($('sheet-uses'), [['', 'Drawing only'], ...PLACES.map((p) => [p.id, p.label] as const)] as const, (id) => {
    place = id || null;
    hint();
    formats();
    render();
  })('');
  hint();
  formats();
  wireDialog($<HTMLDialogElement>('sheet'), {
    step: (by) => {
      if (!open) return;
      const ids = [...tiles.values()].filter((t) => !t.tile.hidden).map((t) => t.c.id);
      show(ids[(ids.indexOf(open.id) + by + ids.length) % ids.length] ?? open.id);
    },
    closed: () => {
      const was = open && tiles.get(open.id);
      open = null;
      figure?.it.stop();
      figure = null;
      for (const f of faces) f.stop();
      faces = [];
      onChange();
      was?.art.focus({ preventScroll: true });
    },
  });
  const change = (el: HTMLElement, type: string, fn: (d: Draft) => void) => el.addEventListener(type, () => {
    if (open) fn(open);
    render();
  });
  change($('again'), 'click', (d) => (d.seed = 1 + Math.floor(Math.random() * 1e6)));
  change(depth, 'input', (d) => (d.depth = Number(depth.value)));
  change(follow, 'input', (d) => (d.follow = Number(follow.value)));
  change(weight, 'input', (d) => (d.weight = Number(weight.value)));
  change(wiggle, 'change', (d) => (d.wiggle = wiggle.checked));
  $('sheet-reset').addEventListener('click', () => open && show(open.id));
  $('sheet-copy').addEventListener('click', () => open && (isSolid(state.style) ? copySolid(open.id, state.style, moving, solidOptions(open)) : copy(code(open).text, place ? `Copied the section with ${nameOf(open)}` : `Copied ${nameOf(open)} as ${FORMATS[format].label}`)));
  $('dl-svg').addEventListener('click', () => open && save(open.id, new Blob([draw(open.id, options(open))], { type: 'image/svg+xml' }), 'svg'));
  $('dl-png').addEventListener('click', async () => {
    if (!open) return;
    const { id } = open;
    if (figure) return figure.it.still(tiles.get(id)!.c.tall ? 2400 : 1024)?.toBlob((blob) => blob && save(id, blob, 'png'));
    const img = new Image();
    img.src = dataUri(draw(id, { ...options(open), wiggle: false, motion: false, size: tiles.get(id)!.c.tall ? 2400 : 1024 }));
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: img.naturalWidth, height: img.naturalHeight });
    canvas.getContext('2d')!.drawImage(img, 0, 0);
    canvas.toBlob((blob) => blob && save(id, blob, 'png'));
  });
}
function save(id: string, blob: Blob, ext: 'svg' | 'png') {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${id}-${state.style}.${ext}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
