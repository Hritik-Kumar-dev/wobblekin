import { INK, STYLES, characters, colorsOf, draw } from '../lib/index.js';
import { FORMATS, dataUri } from '../lib/formats.js';
import { looks } from './sections.js';
import { $, button, calm, choices, copy, well, whenNear, wireDialog } from './ui.js';

const groups = [...new Set(characters.map((c) => c.group))];
const tiles = new Map();
const state = { style: 'doodle', group: 'All', words: [] };
let onChange = () => {};
export const whenCastChanges = (fn) => (onChange = fn);
export const castState = () => ({ id: open?.id, style: state.style });
export const hasCharacter = (id) => tiles.has(id);

const FACE = { doodle: 'monster', crayon: 'octopus', line: 'sleepy-cat', lino: 'owl', sticker: 'toast', candy: 'bunny', flat: 'fox', pencil: 'hedgehog', pixel: 'robot', bitmap: 'computer' };

export function startCast() {
  $('cast-pitch').textContent = `${characters.length} characters, people and objects in ${Object.keys(STYLES).length} art styles. Take one on its own as SVG, React, Vue or CSS.`;
  choices($('styles'), Object.entries(STYLES).map(([s, { label }]) => [s, `${draw(FACE[s], { style: s, decorative: true })}<span>${label}</span>`]), setStyle);
  choices($('groups'), ['All', ...groups].map((g) => [g, g]), (g) => {
    state.group = g;
    filter();
  })('All');
  for (const c of characters) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    const art = button('', () => show(c.id), { class: 'art', 'aria-label': `Open ${c.name}` });
    const row = document.createElement('div');
    row.className = 'tile-row';
    row.append(
      Object.assign(document.createElement('span'), { textContent: c.name }),
      button('Copy', () => copy(FORMATS.svg.make(draw(c.id, { style: state.style }), c.id), `Copied ${c.name} as SVG`), { class: 'text-btn', 'aria-label': `Copy ${c.name} as SVG` }),
    );
    tile.append(art, row);
    $('cast-list').append(tile);
    const t = { tile, art, c, seen: false, text: [c.name, c.group, ...c.tags].join(' ').toLowerCase() };
    tiles.set(c.id, t);
    whenNear(art, () => {
      t.seen = true;
      paint(t);
    });
    boil(t);
  }
  $('find-character').addEventListener('input', (e) => {
    state.words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
    filter();
  });
  startSheet();
}
const paint = (t, seed = 1) => (t.art.innerHTML = draw(t.c.id, { style: state.style, seed, decorative: true }));

/** Point at a hand-drawn character and it is redrawn a few times a second, like a flick book. */
function boil(t) {
  let timer;
  let n = 1;
  t.art.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || calm.matches || !STYLES[state.style].live) return;
    clearInterval(timer);
    timer = setInterval(() => paint(t, (n = (n % 4) + 1)), 130);
  });
  t.art.addEventListener('pointerleave', () => {
    clearInterval(timer);
    if (t.seen) paint(t);
  });
}

function filter() {
  let shown = 0;
  for (const { tile, c, text } of tiles.values()) {
    tile.hidden = !((state.group === 'All' || state.group === c.group) && state.words.every((w) => text.includes(w)));
    if (!tile.hidden) shown++;
  }
  $('no-cast').hidden = shown > 0;
  $('no-cast').textContent = `Nobody ${state.group === 'All' ? '' : `in ${state.group.toLowerCase()} `}matches that. Try an animal, a mood or a place, like “fox”, “sleepy” or “ocean”.`;
}

export function setStyle(s) {
  state.style = s;
  for (const b of $('styles').children) b.setAttribute('aria-pressed', b.dataset.value === s);
  for (const t of tiles.values()) if (t.seen) paint(t);
  onChange();
}

/* ── One character ── */

let open = null;
let format = 'svg';
const inkOf = () => open.ink ?? STYLES[state.style].ink ?? INK;
const options = () => ({ style: state.style, seed: open.seed, colors: open.colors, ink: inkOf(), weight: open.weight, wiggle: open.wiggle });
const current = () => tiles.get(open.id).c;

export function show(id) {
  open = { id, seed: 1, colors: {}, ink: null, weight: 1, wiggle: false };
  $('sheet-name').textContent = current().name;
  if (!$('sheet').open) $('sheet').showModal();
  controls();
  render();
  onChange();
}
function controls() {
  const look = STYLES[state.style];
  $('sheet-looks').replaceChildren(...looks(open.id, state.style, (s, i) => {
    setStyle(s);
    controls();
    render();
    $('sheet-looks').children[i].focus();
  }));
  const set = (fn) => (v) => (fn(v), render());
  $('sheet-wells').replaceChildren(
    well('Ink', inkOf(), set((v) => (open.ink = v))),
    ...(look.mono ? [] : colorsOf(open.id).slice(0, 7).map((c, i) => well(`Fill ${i + 1}`, open.colors[c] ?? c, set((v) => (open.colors[c] = v))))),
  );
  $('weight').value = open.weight;
  $('weight').disabled = !!look.view || state.style === 'flat';
  $('wiggle').checked = open.wiggle;
  $('wiggle').disabled = $('again').disabled = !look.live;
}
function render() {
  const svg = draw(open.id, options());
  $('sheet-art').innerHTML = svg;
  $('sheet-code').textContent = FORMATS[format].make(svg, open.id);
  $('sheet-copy').textContent = `Copy ${FORMATS[format].label}`;
}
function startSheet() {
  choices($('sheet-formats'), Object.entries(FORMATS).map(([k, f]) => [k, f.label]), (k) => {
    format = k;
    render();
  })('svg');
  wireDialog($('sheet'), {
    step: (by) => {
      const ids = [...tiles.values()].filter((t) => !t.tile.hidden).map((t) => t.c.id);
      show(ids[(ids.indexOf(open.id) + by + ids.length) % ids.length]);
    },
    closed: () => {
      const last = tiles.get(open.id);
      open = null;
      onChange();
      last.art.focus({ preventScroll: true });
    },
  });
  const change = (id, type, fn) => $(id).addEventListener(type, (e) => (fn(e), render()));
  change('again', 'click', () => (open.seed = 1 + Math.floor(Math.random() * 1e6)));
  change('weight', 'input', (e) => (open.weight = +e.target.value));
  change('wiggle', 'change', (e) => (open.wiggle = e.target.checked));
  $('sheet-reset').addEventListener('click', () => show(open.id));
  $('sheet-copy').addEventListener('click', () => copy($('sheet-code').textContent, `Copied ${current().name} as ${FORMATS[format].label}`));
  $('dl-svg').addEventListener('click', () => save(new Blob([draw(open.id, options())], { type: 'image/svg+xml' }), 'svg'));
  $('dl-png').addEventListener('click', async () => {
    const img = new Image();
    img.src = dataUri(draw(open.id, { ...options(), wiggle: false, size: 1024 }));
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
    canvas.getContext('2d').drawImage(img, 0, 0);
    canvas.toBlob((blob) => save(blob, 'png'));
  });
}
function save(blob, ext) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${open.id}-${state.style}.${ext}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
