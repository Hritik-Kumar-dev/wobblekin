import { FORMATS, dataUri } from '../lib/formats.ts';
import type { FormatId } from '../lib/formats.ts';
import { BODY_MOTIONS, INK, STYLES, TYPES, bodyMotion, characters, colorsOf, draw } from '../lib/index.ts';
import type { CharacterInfo, DrawOptions, MotionId, StyleId } from '../lib/index.ts';
import { toHtml, toReact } from '../sections/index.ts';
import { alive, art as picture, play, poke, quiet } from './life.ts';
import { looks, styleList } from './looks.ts';
import { PLACES, builtFor, mock } from './places.ts';
import type { Mock, PlaceId } from './places.ts';
import { tint } from './tints.ts';
import { $, button, choices, copy, well, whenNear, wireDialog } from './ui.ts';

interface Tile { tile: HTMLElement; art: HTMLElement; c: CharacterInfo; seen: boolean; text: string }
const tiles = new Map<string, Tile>();
const shelves = new Map<string, HTMLElement>();
const state: { style: StyleId; group: string; words: string[] } = { style: 'doodle', group: 'All', words: [] };
let onChange = () => {};
export const whenCastChanges = (fn: () => void) => (onChange = fn);
export const castState = () => ({ id: open?.id, style: state.style, group: state.group });
export const hasCharacter = (id: string) => tiles.has(id);

let pressGroup: (group: string) => void;
let pressStyle: (style: StyleId) => void;
export function startCast() {
  const countOf = (g: string) => characters.filter((c) => g === 'All' || c.group === g).length;
  pressGroup = choices($('groups'), ['All', ...TYPES].map((g): [string, string] => [g, `${g}<span>${countOf(g)}</span>`]), setGroup);
  pressStyle = choices($('styles'), styleList.map(([s, label]) => [s, `${picture('cat', { style: s })}<span>${label}</span>`] as const), setStyle);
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
      button('Copy', () => copy(FORMATS.svg.make(draw(c.id, { style: state.style }), c.id), `Copied ${c.name} as SVG`), { class: 'text-btn', 'aria-label': `Copy ${c.name} as SVG` }),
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
const paint = (t: Tile, wiggle = false) => (t.art.innerHTML = picture(t.c.id, { style: state.style, wiggle }));

/** Point at a drawing and it jumps. The ones drawn by hand also wobble, like a flick book. */
function greet(t: Tile) {
  let wobbling = false;
  t.art.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || quiet() || !t.seen) return;
    if (STYLES[state.style].live && !t.c.tall) {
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

export function setStyle(s: StyleId) {
  state.style = s;
  pressStyle(s);
  for (const t of tiles.values()) if (t.seen) watch(t);
  onChange();
}

/* ── One character ── */

interface Draft { id: string; seed: number; colors: Record<string, string>; ink: string | null; weight: number; wiggle: boolean; motion: MotionId | 'own' | 'still' }
let open: Draft | null = null;
let format: FormatId = 'svg';
/** Where the drawing is shown: on its own, or in a place on a page. It stays put while you step through. */
let place: PlaceId | null = null;
let page: Mock | null = null;
const FOR_PAGES = { html: ['HTML', toHtml], react: ['React', toReact] } as const;
let pageFormat: keyof typeof FOR_PAGES = 'html';
const inkOf = (d: Draft) => d.ink ?? STYLES[state.style].ink ?? INK;
const options = (d: Draft): DrawOptions => ({ style: state.style, seed: d.seed, colors: d.colors, ink: inkOf(d), weight: d.weight, wiggle: d.wiggle, motion: motionOf(d) });
const motionOf = (d: Draft) => (d.motion === 'own' ? true : d.motion === 'still' ? false : d.motion);
const nameOf = (d: Draft) => tiles.get(d.id)!.c.name;
const weight = $<HTMLInputElement>('weight');
const wiggle = $<HTMLInputElement>('wiggle');

export function show(id: string) {
  open = { id, seed: 1, colors: {}, ink: null, weight: 1, wiggle: false, motion: 'own' };
  $('sheet-name').textContent = nameOf(open);
  $('sheet-art').style.background = tint(tiles.get(id)!.c.group);
  $('sheet-art').classList.toggle('wide', !!tiles.get(id)!.c.tall);
  const dialog = $<HTMLDialogElement>('sheet');
  if (!dialog.open) dialog.showModal();
  controls(open);
  render();
  onChange();
}
function controls(open: Draft) {
  const look = STYLES[state.style];
  $('sheet-looks').replaceChildren(...looks(open.id, state.style, (s, i) => {
    setStyle(s);
    controls(open);
    render();
    ($('sheet-looks').children[i] as HTMLElement).focus();
  }));
  const set = (fn: (v: string) => void) => (v: string) => {
    fn(v);
    render();
  };
  $('sheet-wells').replaceChildren(
    well('Ink', inkOf(open), set((v) => (open.ink = v))),
    ...(look.mono ? [] : colorsOf(open.id).slice(0, 7).map((c, i) => well(`Fill ${i + 1}`, open.colors[c] ?? c, set((v) => (open.colors[c] = v))))),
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
  weight.disabled = !!look.view || state.style === 'flat';
  wiggle.checked = open.wiggle;
  wiggle.disabled = !look.live;
  $<HTMLButtonElement>('again').disabled = !look.live;
}
function render() {
  if (!open) return;
  if (place) {
    if (!page) $('sheet-art').replaceChildren((page = mock()).el);
    page.show(place, open.id, state.style, inPlace(open));
  } else {
    page = null;
    $('sheet-art').innerHTML = picture(open.id, { ...options(open), names: true });
  }
  $('sheet-code').textContent = code(open).text;
  $('sheet-copy').textContent = `Copy ${code(open).label}`;
}
/** Only what was changed by hand, so each section can still pick its own ink. */
const inPlace = (d: Draft): DrawOptions => ({ seed: d.seed, colors: d.colors, weight: d.weight, wiggle: d.wiggle, motion: motionOf(d), ...(d.ink ? { ink: d.ink } : {}) });
function code(d: Draft) {
  if (!place) return { label: FORMATS[format].label, text: FORMATS[format].make(draw(d.id, options(d)), d.id) };
  const [label, make] = FOR_PAGES[pageFormat];
  return { label: `section as ${label}`, text: make(builtFor(place, d.id, state.style, inPlace(d))) };
}
/** A drawing copies in four formats, a whole section in two. */
function formats() {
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
      const last = open && tiles.get(open.id);
      open = null;
      onChange();
      last?.art.focus({ preventScroll: true });
    },
  });
  const change = (el: HTMLElement, type: string, fn: (d: Draft) => void) => el.addEventListener(type, () => {
    if (open) fn(open);
    render();
  });
  change($('again'), 'click', (d) => (d.seed = 1 + Math.floor(Math.random() * 1e6)));
  change(weight, 'input', (d) => (d.weight = Number(weight.value)));
  change(wiggle, 'change', (d) => (d.wiggle = wiggle.checked));
  $('sheet-reset').addEventListener('click', () => open && show(open.id));
  $('sheet-copy').addEventListener('click', () => open && copy(code(open).text, place ? `Copied the section with ${nameOf(open)}` : `Copied ${nameOf(open)} as ${FORMATS[format].label}`));
  $('dl-svg').addEventListener('click', () => open && save(open.id, new Blob([draw(open.id, options(open))], { type: 'image/svg+xml' }), 'svg'));
  $('dl-png').addEventListener('click', async () => {
    if (!open) return;
    const { id } = open;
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
