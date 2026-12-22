import { STYLES, characters, draw } from '../lib/index.js';
import { build, contrast, kinds, sections, toHtml, toReact } from '../sections/index.js';
import { faces } from './fonts.js';
import { $, button, choices, copy, well, whenNear, wireDialog } from './ui.js';

const PALETTES = {
  Sunny: { bg: '#ffd84d', ink: '#17131f', accent: '#17131f', soft: '#ffffff' },
  Berry: { bg: '#ffe3ee', ink: '#3a0d2e', accent: '#e0246f', soft: '#ffffff' },
  Mint: { bg: '#d6f5e6', ink: '#0d3527', accent: '#ff7a3d', soft: '#ffffff' },
  Night: { bg: '#171335', ink: '#ffffff', accent: '#ffd23f', soft: '#2f2766' },
  Paper: { bg: '#ffffff', ink: '#111111', accent: '#111111', soft: '#ececec' },
};
const WIDTHS = { 1440: 'Desktop', 768: 'Tablet', 390: 'Phone' };
const FORMATS = { html: ['HTML', toHtml], react: ['React', toReact] };
const NAMES = { bg: 'Background', ink: 'Text', accent: 'Accent', soft: 'Surface' };
// previews in one row share a height, so rows line up
const CROP = { Heroes: 800, Headers: 380, Footers: 750, 'Calls to action': 680, Features: 1030, 'Pricing and questions': 950, 'App screens': 870 };

const skeleton = '<div style="padding:7rem 5.5rem 4rem;display:grid;gap:1.25rem"><i style="width:52%;height:4.5rem"></i><i style="width:38%;height:4.5rem"></i><i style="width:30%;height:1.25rem;margin-top:1rem"></i><i style="width:26%;height:1.25rem"></i></div>';
const fill = (doc, def, out) => {
  doc.getElementById('css').textContent = out.css;
  doc.body.innerHTML = out.html + (def.kind === 'Headers' ? skeleton : '');
};
/** A frame with its own viewport, so media queries behave as they will on the real page. */
function frame(def, out, width, ready) {
  const f = document.createElement('iframe');
  f.title = `${def.name} preview`;
  f.width = width;
  f.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${faces}\nhtml{scrollbar-width:none}body{margin:0;background:#fff;overflow:hidden}i{display:block;border-radius:.75rem;background:#efedf1}</style><style id="css"></style></head><body></body></html>`;
  f.addEventListener('load', () => {
    const doc = f.contentDocument;
    fill(doc, def, out);
    // it is a picture of a page: links and forms stay put
    for (const type of ['click', 'submit']) doc.addEventListener(type, (e) => (type === 'submit' || e.target.closest('a')) && e.preventDefault());
    ready?.(f);
  });
  return f;
}

/* ── The shelf ── */

const cards = [];
const state = { kind: 'All', words: [] };

export function startShelf() {
  const pick = choices($('kinds'), ['All', ...kinds].map((k) => [k, k]), (k) => {
    state.kind = k;
    filter();
  });
  pick('All');
  const scaler = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) target.style.setProperty('--z', contentRect.width / 1440);
  });
  for (const kind of kinds) {
    const group = document.createElement('section');
    group.className = 'kind';
    group.style.setProperty('--cols', sections.filter((s) => s.kind === kind).length === 3 ? 3 : 2);
    group.innerHTML = `<h3>${kind}</h3><div class="kind-grid"></div>`;
    for (const def of sections.filter((s) => s.kind === kind)) {
      const height = CROP[kind] ?? def.height;
      const card = document.createElement('article');
      card.className = 'card';
      const open = button('<span class="view" inert></span>', () => openStudio(def.id), { class: 'card-open', 'aria-label': `Open ${def.name}` });
      const view = open.firstChild;
      view.style.setProperty('--h', height);
      view.style.background = def.palette.bg;
      scaler.observe(view);
      whenNear(view, () => view.append(frame(def, build(def.id), 1440, (f) => {
        f.height = height;
        // shorter sections sit where they would on a page: footers at the bottom, blocks in the middle
        if (kind !== 'Headers') f.contentDocument.body.style.cssText = `background:${def.palette.bg};min-height:100vh;display:grid;align-content:${kind === 'Footers' ? 'end' : 'center'}`;
        f.dataset.ready = '';
      })));
      const row = document.createElement('div');
      row.className = 'card-row';
      row.append(
        Object.assign(document.createElement('h4'), { textContent: def.name }),
        button('Copy HTML', () => copy(toHtml(build(def.id)), `Copied ${def.name} as HTML`), { class: 'text-btn', 'aria-label': `Copy ${def.name} as HTML` }),
      );
      card.append(open, row);
      group.lastChild.append(card);
      cards.push({ card, open, def, text: `${def.name} ${def.kind} ${def.tags}`.toLowerCase() });
    }
    $('section-list').append(group);
  }
  $('find-section').addEventListener('input', (e) => {
    state.words = e.target.value.toLowerCase().split(/\s+/).filter(Boolean);
    filter();
  });
}
function filter() {
  let shown = 0;
  for (const { card, def, text } of cards) {
    card.hidden = !((state.kind === 'All' || state.kind === def.kind) && state.words.every((w) => text.includes(w)));
    if (!card.hidden) shown++;
  }
  for (const g of document.querySelectorAll('.kind')) g.hidden = !g.querySelector('.card:not([hidden])');
  $('no-sections').hidden = shown > 0;
  $('no-sections').textContent = `Nothing in ${state.kind === 'All' ? 'the sections' : state.kind.toLowerCase()} matches that. Try a kind of page, like “portfolio”, “login” or “newsletter”.`;
}

/* ── The studio ── */

let now = null; // { id, palette, style, cast }
let width = matchMedia('(max-width: 48rem)').matches ? 390 : 1440;
let format = 'html';
let live = null;
let onChange = () => {};
export const studioId = () => now?.id;
export const whenStudioChanges = (fn) => (onChange = fn);
const defOf = (id) => sections.find((s) => s.id === id);
export const hasSection = (id) => !!defOf(id);
const output = () => build(now.id, now);

let setWidth;
let setFormat;
export function startStudio() {
  setWidth = choices($('widths'), Object.entries(WIDTHS), (w) => {
    width = +w;
    showCode(false);
    mount();
  });
  setFormat = choices($('section-formats'), Object.entries(FORMATS).map(([k, [label]]) => [k, label]), (k) => {
    format = k;
    label();
  });
  wireDialog($('studio'), {
    step: (by) => {
      const ids = cards.filter((c) => !c.card.hidden).map((c) => c.def.id);
      openStudio(ids[(ids.indexOf(now.id) + by + ids.length) % ids.length]);
    },
    closed: () => {
      const last = cards.find((c) => c.def.id === now.id);
      now = live = null;
      $('stage').replaceChildren();
      onChange();
      last.open.focus({ preventScroll: true });
    },
  });
  wireDialog($('picker'));
  new ResizeObserver(fit).observe($('stage'));
  $('section-reset').addEventListener('click', () => openStudio(now.id));
  $('toggle-code').addEventListener('click', () => showCode($('section-code').hidden));
  $('section-copy').addEventListener('click', () => copy(FORMATS[format][1](output()), `Copied ${defOf(now.id).name} as ${FORMATS[format][0]}`));
}

export function openStudio(id) {
  const def = defOf(id);
  now = { id, palette: { ...def.palette }, style: def.style, cast: [...def.cast] };
  $('studio-name').textContent = def.name;
  if (!$('studio').open) $('studio').showModal();
  setWidth(String(width));
  setFormat(format);
  showCode(false);
  controls();
  label();
  mount();
  onChange();
}

function mount() {
  live = frame(defOf(now.id), output(), width, (f) => {
    fit();
    // fonts change line breaks, so measure again once they arrive
    f.contentDocument.fonts.ready.then(fit);
  });
  $('stage').replaceChildren(Object.assign(document.createElement('div'), { className: 'sheet-of-paper' }));
  $('stage').firstChild.append(live);
}
function fit() {
  if (!live?.contentDocument?.body?.childElementCount) return;
  const box = getComputedStyle($('stage'));
  const room = $('stage').clientWidth - parseFloat(box.paddingLeft) * 2;
  const z = Math.min(1, room / width);
  const height = live.contentDocument.body.offsetHeight;
  live.height = height;
  live.style.scale = z;
  live.dataset.ready = '';
  live.parentElement.style.width = `${width * z}px`;
  live.parentElement.style.height = `${height * z}px`;
}
function refresh() {
  if (live?.contentDocument?.getElementById('css')) fill(live.contentDocument, defOf(now.id), output());
  fit();
  label();
}
function label() {
  const [name, make] = FORMATS[format];
  $('section-copy').textContent = `Copy ${name}`;
  if (!$('section-code').hidden) $('section-code').textContent = make(output());
}
function showCode(on) {
  $('section-code').hidden = !on;
  $('stage').hidden = on;
  $('toggle-code').setAttribute('aria-pressed', on);
  $('toggle-code').textContent = on ? 'See preview' : 'See code';
  if (on) label(), ($('section-code').scrollTop = 0);
}

function controls() {
  const def = defOf(now.id);
  const palettes = { Original: def.palette, ...PALETTES };
  const same = (p) => Object.keys(NAMES).every((k) => p[k] === now.palette[k]);
  $('palettes').replaceChildren(...Object.entries(palettes).map(([name, p]) => button(
    `<span class="chip-colors">${[p.bg, p.soft, p.accent, p.ink].map((c) => `<i style="background:${c}"></i>`).join('')}</span>${name}`,
    () => {
      now.palette = { ...p };
      controls();
      refresh();
      [...$('palettes').children].find((b) => b.textContent === name).focus();
    },
    { 'aria-pressed': same(p) },
  )));
  $('section-wells').replaceChildren(...Object.entries(NAMES).map(([k, name]) => well(name, now.palette[k], (v) => {
    now.palette[k] = v;
    for (const b of $('palettes').children) b.setAttribute('aria-pressed', false);
    warn();
    refresh();
  })));
  warn();

  const cast = now.cast.length > 0;
  $('cast-field').hidden = $('style-field').hidden = !cast;
  if (!cast) return;
  $('cast-hint').textContent = now.cast.length > 1 ? 'Tap a character to swap it for another.' : 'Tap to swap this character for another.';
  $('slots').replaceChildren(...now.cast.map((who, i) => button(draw(who, { style: now.style }), () => openPicker(i), { 'aria-label': `Swap ${characters.find((c) => c.id === who).name}` })));
  $('looks').replaceChildren(...looks(now.cast[0], now.style, (s, i) => {
    now.style = s;
    controls();
    refresh();
    $('looks').children[i].focus();
  }));
}
export const looks = (id, current, pick) => Object.entries(STYLES).map(([s, { label: name }], i) =>
  button(`${draw(id, { style: s, decorative: true })}<span>${name}</span>`, () => pick(s, i), { 'aria-pressed': s === current }));

function warn() {
  const { bg, ink } = now.palette;
  const low = contrast(bg, ink) < 4.5;
  $('contrast').hidden = !low;
  $('contrast').textContent = low ? 'This text is hard to read on this background. Try a darker or lighter one.' : '';
}

function openPicker(slot) {
  const list = characters.map((c) => ({
    c,
    b: button(`${draw(c.id, { style: now.style, decorative: true })}<span>${c.name}</span>`, () => {
      now.cast[slot] = c.id;
      $('picker').close();
      controls();
      refresh();
      $('slots').children[slot].focus();
    }, { 'aria-pressed': c.id === now.cast[slot] }),
  }));
  $('picks').replaceChildren(...list.map((k) => k.b));
  const input = $('find-pick');
  input.value = '';
  input.oninput = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const { c, b } of list) b.hidden = !words.every((w) => [c.name, c.group, ...c.tags].join(' ').toLowerCase().includes(w));
  };
  $('picker').showModal();
}
