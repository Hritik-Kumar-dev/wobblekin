import '@fontsource-variable/shantell-sans/full.css';
import './style.css';
import { INK, STYLES, characters, colorsOf, draw } from '../lib/index.js';
import { FORMATS, dataUri } from '../lib/formats.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const styleIds = Object.keys(STYLES);
const groups = [...new Set(characters.map((c) => c.group))];
// one representative per style, chosen to show that style off
const LINEUP = { doodle: 'monster', crayon: 'octopus', line: 'sleepy-cat', lino: 'owl', sticker: 'toast', candy: 'bunny', pixel: 'robot' };

const state = { style: 'doodle', group: 'All', query: '' };
let open = null; // { id, seed, colors, ink, weight, wiggle }
let format = 'svg';

const button = (label, attrs = {}, className = '') => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.innerHTML = label;
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  return b;
};

/* ── Gallery ── */

$('intro').textContent = `${characters.length} characters, each drawn in ${styleIds.length} styles. Pick a style, pick a character, copy the code.`;

for (const s of styleIds) {
  const b = button(`${draw(LINEUP[s], { style: s })}<span>${STYLES[s].label}</span>`, { 'data-style': s });
  b.onclick = () => setStyle(s);
  $('lineup').append(b);
  boil(b, () => LINEUP[s], () => s);
  $('style').add(new Option(STYLES[s].label, s));
}
$('style').onchange = (e) => setStyle(e.target.value);

for (const g of ['All', ...groups]) {
  const b = button(g, { 'data-group': g });
  b.onclick = () => {
    state.group = g;
    filter();
    keepGalleryInView();
  };
  $('groups').append(b);
}

const tiles = new Map();
for (const g of groups) {
  const section = document.createElement('section');
  section.innerHTML = `<h2>${g}</h2><div class="crowd"></div>`;
  section.dataset.group = g;
  for (const c of characters.filter((k) => k.group === g)) {
    const tile = document.createElement('div');
    tile.className = 'tile';
    const art = button('', { 'aria-label': `Open ${c.name}` }, 'art');
    art.onclick = () => show(c.id);
    const copy = button('Copy', { 'aria-label': `Copy ${c.name} as SVG` }, 'grab');
    copy.onclick = () => put(FORMATS.svg.make(draw(c.id, { style: state.style }), c.id), `Copied ${c.name}`);
    const row = document.createElement('div');
    row.className = 'row';
    row.append(Object.assign(document.createElement('span'), { textContent: c.name }), copy);
    tile.append(art, row);
    section.lastChild.append(tile);
    tiles.set(c.id, { tile, art, c });
    boil(art, () => c.id, () => state.style);
  }
  $('gallery').append(section);
}

/** While you point at a drawing it is redrawn a few times a second, like a flick book. */
function boil(host, id, style) {
  let timer;
  let n = 1;
  const stop = () => {
    clearInterval(timer);
    timer = 0;
  };
  host.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse' || calm.matches || !STYLES[style()].live) return;
    stop();
    timer = setInterval(() => {
      const svg = host.querySelector('svg');
      if (svg) svg.outerHTML = draw(id(), { style: style(), seed: (n = (n % 4) + 1) });
    }, 130);
  });
  host.addEventListener('pointerleave', () => {
    if (!timer) return;
    stop();
    host.querySelector('svg').outerHTML = draw(id(), { style: style() });
  });
}

function filter() {
  const words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const { tile, c } of tiles.values()) {
    const text = [c.name, c.group, ...c.tags].join(' ').toLowerCase();
    tile.hidden = !((state.group === 'All' || state.group === c.group) && words.every((w) => text.includes(w)));
    if (!tile.hidden) shown++;
  }
  for (const s of document.querySelectorAll('#gallery section')) s.hidden = !s.querySelector('.tile:not([hidden])');
  for (const b of $('groups').children) b.setAttribute('aria-pressed', b.dataset.group === state.group);
  $('empty').hidden = shown > 0;
  if (!shown) {
    const where = state.group === 'All' ? '' : ` in ${state.group}`;
    $('empty').textContent = `Nothing matches “${state.query}”${where}. Try an animal, a mood or a place, like “fox”, “sleepy” or “ocean”.`;
  }
}
$('search').oninput = (e) => {
  state.query = e.target.value.trim();
  filter();
};
function keepGalleryInView() {
  if ($('bar').getBoundingClientRect().top <= 0) $('gallery').scrollIntoView();
}

let wave = 0;
function setStyle(s) {
  state.style = s;
  for (const b of $('lineup').children) b.setAttribute('aria-pressed', b.dataset.style === s);
  $('style').value = s;
  const run = ++wave;
  let onScreen = 0;
  for (const { art, c } of tiles.values()) {
    const paint = () => {
      if (run !== wave) return;
      art.innerHTML = draw(c.id, { style: s });
    };
    const box = art.getBoundingClientRect();
    const visible = box.height && box.top < innerHeight && box.bottom > 0;
    if (!visible || !art.firstChild || calm.matches) paint();
    else {
      // the new style travels across the page one drawing at a time
      setTimeout(() => {
        paint();
        art.firstChild?.animate([{ transform: 'scale(.86, 1.08)' }, { transform: 'scale(1.05, .96)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
      }, onScreen++ * 22);
    }
  }
  remember();
}

/* ── Character sheet ── */

const inkOf = () => open.ink ?? STYLES[state.style].ink ?? INK;
const options = () => ({ style: state.style, seed: open.seed, colors: open.colors, ink: inkOf(), weight: open.weight, wiggle: open.wiggle });
const current = () => characters.find((c) => c.id === open.id);

function show(id) {
  open = { id, seed: 1, colors: {}, ink: null, weight: 1, wiggle: false };
  $('sheet-name').textContent = current().name;
  if (!$('sheet').open) $('sheet').showModal();
  controls();
  render();
  remember();
}

function controls() {
  const look = STYLES[state.style];
  $('mini').replaceChildren(...styleIds.map((s) => {
    const b = button(`${draw(open.id, { style: s })}<span>${STYLES[s].label}</span>`, { 'aria-pressed': s === state.style });
    b.onclick = () => {
      setStyle(s);
      controls();
      render();
      $('mini').children[styleIds.indexOf(s)].focus();
    };
    return b;
  }));
  const well = (label, value, set) => {
    const w = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'color', value });
    input.setAttribute('aria-label', label);
    w.title = label;
    w.style.setProperty('--c', value);
    input.oninput = () => {
      w.style.setProperty('--c', input.value);
      set(input.value);
      render();
    };
    w.append(input);
    return w;
  };
  const wells = [well('Ink colour', inkOf(), (v) => (open.ink = v))];
  if (!look.mono) colorsOf(open.id).forEach((c, i) => wells.push(well(`Colour ${i + 1}`, open.colors[c] ?? c, (v) => (open.colors[c] = v))));
  $('colors').replaceChildren(...wells);
  $('weight').value = open.weight;
  $('weight').disabled = !!look.view;
  $('wiggle').checked = open.wiggle;
  $('wiggle').disabled = $('again').disabled = !look.live;
  $('wiggle').parentElement.title = look.live ? '' : `${look.label} drawings hold still`;
}

function render() {
  const svg = draw(open.id, options());
  $('stage').innerHTML = svg;
  $('code').textContent = FORMATS[format].make(svg, open.id);
  $('copy').textContent = `Copy ${FORMATS[format].label}`;
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.format === format);
}

for (const [k, f] of Object.entries(FORMATS)) {
  const b = button(f.label, { 'data-format': k });
  b.onclick = () => {
    format = k;
    render();
  };
  $('tabs').append(b);
}

$('again').onclick = () => {
  open.seed = 1 + Math.floor(Math.random() * 1e6);
  render();
};
$('weight').oninput = (e) => {
  open.weight = +e.target.value;
  render();
};
$('wiggle').onchange = (e) => {
  open.wiggle = e.target.checked;
  render();
};
$('reset').onclick = () => show(open.id);

const step = (by) => {
  const ids = [...tiles.values()].filter((t) => !t.tile.hidden).map((t) => t.c.id);
  show(ids[(ids.indexOf(open.id) + by + ids.length) % ids.length]);
};
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('close').onclick = () => $('sheet').close();
// addEventListener, not onclick: a handler property that returns false cancels every click inside
$('sheet').addEventListener('click', (e) => {
  if (e.target === $('sheet')) $('sheet').close();
});
$('sheet').onkeydown = (e) => {
  if (e.target.matches('input, pre') || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
};
$('sheet').onclose = () => {
  const last = open.id;
  open = null;
  remember();
  tiles.get(last).art.focus({ preventScroll: true });
};

$('copy').onclick = () => put($('code').textContent, `Copied ${current().name} as ${FORMATS[format].label}`);
$('dl-svg').onclick = () => save(new Blob([draw(open.id, options())], { type: 'image/svg+xml' }), 'svg');
$('dl-png').onclick = async () => {
  const img = new Image();
  img.src = dataUri(draw(open.id, { ...options(), wiggle: false, size: 1024 }));
  await img.decode();
  const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
  canvas.getContext('2d').drawImage(img, 0, 0);
  canvas.toBlob((blob) => save(blob, 'png'));
};
function save(blob, ext) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `${open.id}-${state.style}.${ext}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ── Clipboard and links ── */

let hush;
async function put(text, message) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    message = 'Your browser blocked copying. Open the character and select the code instead.';
  }
  const box = $('said');
  // re-open so the message sits above the dialog
  if (box.matches(':popover-open')) box.hidePopover();
  box.textContent = message;
  box.showPopover();
  clearTimeout(hush);
  hush = setTimeout(() => box.hidePopover(), 2200);
}

function remember() {
  const hash = `#${open ? open.id : ''}${state.style === 'doodle' ? '' : `?style=${state.style}`}`;
  history.replaceState(null, '', hash === '#' ? location.pathname + location.search : hash);
}
function recall() {
  const [id, query] = location.hash.slice(1).split('?');
  const s = new URLSearchParams(query).get('style');
  setStyle(Object.hasOwn(STYLES, s ?? '') ? s : 'doodle');
  if (tiles.has(id)) show(id);
}
addEventListener('hashchange', recall);
filter();
recall();
