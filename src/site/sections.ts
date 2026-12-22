import { characters, draw } from '../lib/index.ts';
import { build, contrast, kinds, sections, toHtml, toReact } from '../sections/index.ts';
import type { BuildOptions, Built, Palette, Section, SectionKind } from '../sections/index.ts';
import { PALETTES, chip, fill, frame } from './frame.ts';
import { looks } from './looks.ts';
import { $, button, choices, press, copy, well, whenNear, wireDialog } from './ui.ts';

const WIDTHS = [['390', 'Phone'], ['768', 'Tablet'], ['1440', 'Desktop']] as const;
type Width = (typeof WIDTHS)[number][0];
const FORMATS = { html: ['HTML', toHtml], react: ['React', toReact] } as const;
type Format = keyof typeof FORMATS;
const channels = ['bg', 'ink', 'accent', 'soft'] as const;
const NAMES: Record<keyof Palette, string> = { bg: 'Background', ink: 'Text', accent: 'Accent', soft: 'Surface' };
// previews in one row share a height, so rows line up
const CROP: Record<SectionKind, number> = { Heroes: 800, Headers: 380, Footers: 750, 'Calls to action': 680, Features: 1030, 'Pricing and questions': 950, 'App screens': 870 };

const skeleton = '<div style="padding:7rem 5.5rem 4rem;display:grid;gap:1.25rem"><i style="width:52%;height:4.5rem"></i><i style="width:38%;height:4.5rem"></i><i style="width:30%;height:1.25rem;margin-top:1rem"></i><i style="width:26%;height:1.25rem"></i></div>';
const htmlOf = (def: Section, out: Built) => out.html + (def.kind === 'Headers' ? skeleton : '');
const preview = (def: Section, out: Built, width: number, ready: (f: HTMLIFrameElement) => void) => frame({ title: `${def.name} preview`, css: out.css, html: htmlOf(def, out), width }, ready);

/* ── The shelf ── */

interface Card { card: HTMLElement; open: HTMLElement; def: Section; text: string }
const cards: Card[] = [];
const state: { kind: SectionKind | 'All'; words: string[] } = { kind: 'All', words: [] };

export function startShelf() {
  const pick = choices($('kinds'), (['All', ...kinds] as const).map((k) => [k, k] as const), (k) => {
    state.kind = k;
    filter();
  });
  pick('All');
  const scaler = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries) (target as HTMLElement).style.setProperty('--z', String(contentRect.width / 1440));
  });
  for (const kind of kinds) {
    const group = document.createElement('section');
    group.className = 'kind';
    group.style.setProperty('--cols', sections.filter((s) => s.kind === kind).length === 3 ? '3' : '2');
    group.innerHTML = `<h3>${kind}</h3><div class="kind-grid"></div>`;
    for (const def of sections.filter((s) => s.kind === kind)) {
      const height = CROP[kind];
      const card = document.createElement('article');
      card.className = 'card';
      const open = button('<span class="view" inert></span>', () => openStudio(def.id), { class: 'card-open', 'aria-label': `Open ${def.name}` });
      const view = open.firstChild as HTMLElement;
      view.style.setProperty('--h', String(height));
      view.style.background = def.palette.bg;
      scaler.observe(view);
      whenNear(view, () => view.append(preview(def, build(def.id), 1440, (f) => {
        f.height = String(height);
        // shorter sections sit where they would on a page: footers at the bottom, blocks in the middle
        if (kind !== 'Headers') f.contentDocument!.body.style.cssText = `background:${def.palette.bg};min-height:100vh;display:grid;align-content:${kind === 'Footers' ? 'end' : 'center'}`;
        f.dataset.ready = '';
      })));
      const row = document.createElement('div');
      row.className = 'card-row';
      row.append(
        Object.assign(document.createElement('h4'), { textContent: def.name }),
        button('Copy HTML', () => copy(toHtml(build(def.id)), `Copied ${def.name} as HTML`), { class: 'text-btn', 'aria-label': `Copy ${def.name} as HTML` }),
      );
      card.append(open, row);
      group.lastElementChild!.append(card);
      cards.push({ card, open, def, text: `${def.name} ${def.kind} ${def.tags}`.toLowerCase() });
    }
    $('section-list').append(group);
  }
  const search = $<HTMLInputElement>('find-section');
  search.addEventListener('input', () => {
    state.words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    filter();
  });
}
function filter() {
  let shown = 0;
  for (const { card, def, text } of cards) {
    card.hidden = !((state.kind === 'All' || state.kind === def.kind) && state.words.every((w) => text.includes(w)));
    if (!card.hidden) shown++;
  }
  for (const g of document.querySelectorAll<HTMLElement>('.kind')) g.hidden = !g.querySelector('.card:not([hidden])');
  $('no-sections').hidden = shown > 0;
  $('no-sections').textContent = `Nothing in ${state.kind === 'All' ? 'the sections' : state.kind.toLowerCase()} matches that. Try a kind of page, like “portfolio”, “login” or “newsletter”.`;
}

/* ── The studio ── */

type Draft = Required<BuildOptions> & { id: string; palette: Palette };
let now: Draft | null = null;
let width: Width = matchMedia('(max-width: 48rem)').matches ? '390' : '1440';
let format: Format = 'html';
let live: HTMLIFrameElement | null = null;
let onChange = () => {};
export const studioId = () => now?.id;
export const whenStudioChanges = (fn: () => void) => (onChange = fn);
const defOf = (id: string) => sections.find((s) => s.id === id)!;
export const hasSection = (id: string) => sections.some((s) => s.id === id);
const output = (draft: Draft) => build(draft.id, draft);

let setWidth: (w: Width) => void;
let setFormat: (f: Format) => void;
export function startStudio() {
  setWidth = choices($('widths'), WIDTHS, (w) => {
    width = w;
    showCode(false);
    mount();
  });
  setFormat = choices($('section-formats'), (Object.keys(FORMATS) as Format[]).map((k) => [k, FORMATS[k][0]] as const), (k) => {
    format = k;
    label();
  });
  wireDialog($<HTMLDialogElement>('studio'), {
    step: (by) => {
      if (!now) return;
      const ids = cards.filter((c) => !c.card.hidden).map((c) => c.def.id);
      openStudio(ids[(ids.indexOf(now.id) + by + ids.length) % ids.length] ?? now.id);
    },
    closed: () => {
      const last = cards.find((c) => c.def.id === now?.id);
      now = live = null;
      $('stage').replaceChildren();
      onChange();
      last?.open.focus({ preventScroll: true });
    },
  });
  wireDialog($<HTMLDialogElement>('picker'));
  new ResizeObserver(fit).observe($('stage'));
  $('section-reset').addEventListener('click', () => now && openStudio(now.id));
  $('toggle-code').addEventListener('click', () => showCode($('section-code').hidden !== false));
  $('section-copy').addEventListener('click', () => {
    const [name, make] = FORMATS[format];
    if (now) copy(make(output(now)), `Copied ${defOf(now.id).name} as ${name}`);
  });
}

export function openStudio(id: string) {
  const def = defOf(id);
  now = { id, palette: { ...def.palette }, style: def.style, cast: [...def.cast] };
  $('studio-name').textContent = def.name;
  const dialog = $<HTMLDialogElement>('studio');
  if (!dialog.open) dialog.showModal();
  setWidth(width);
  setFormat(format);
  showCode(false);
  controls(now);
  label();
  mount();
  onChange();
}

function mount() {
  if (!now) return;
  live = preview(defOf(now.id), output(now), Number(width), (f) => {
    fit();
    // fonts change line breaks, so measure again once they arrive
    f.contentDocument!.fonts.ready.then(fit);
  });
  const paper = Object.assign(document.createElement('div'), { className: 'sheet-of-paper' });
  paper.append(live);
  $('stage').replaceChildren(paper);
}
function fit() {
  if (!live?.contentDocument?.body?.childElementCount) return;
  const box = getComputedStyle($('stage'));
  const room = $('stage').clientWidth - parseFloat(box.paddingLeft) * 2;
  const w = Number(width);
  const z = Math.min(1, room / w);
  const height = live.contentDocument.body.offsetHeight;
  live.height = String(height);
  live.style.scale = String(z);
  live.dataset.ready = '';
  const paper = live.parentElement!;
  paper.style.width = `${w * z}px`;
  paper.style.height = `${height * z}px`;
}
function refresh() {
  if (now && live?.contentDocument?.getElementById('css')) {
    const out = output(now);
    fill(live, out.css, htmlOf(defOf(now.id), out));
  }
  fit();
  label();
}
function label() {
  const [name, make] = FORMATS[format];
  $('section-copy').textContent = `Copy ${name}`;
  if (now && !$('section-code').hidden) $('section-code').textContent = make(output(now));
}
function showCode(on: boolean) {
  $('section-code').hidden = !on;
  $('stage').hidden = on;
  press($('toggle-code'), on);
  $('toggle-code').textContent = on ? 'See preview' : 'See code';
  label();
  $('section-code').scrollTop = 0;
}

function controls(now: Draft) {
  const def = defOf(now.id);
  const palettes: Record<string, Palette> = { Original: def.palette, ...PALETTES };
  const same = (p: Palette) => channels.every((k) => p[k] === now.palette[k]);
  $('palettes').replaceChildren(...Object.entries(palettes).map(([name, p]) => button(
    `${chip(p)}${name}`,
    () => {
      now.palette = { ...p };
      controls(now);
      refresh();
      [...$('palettes').querySelectorAll('button')].find((b) => b.textContent === name)?.focus();
    },
    { 'aria-pressed': same(p) },
  )));
  $('section-wells').replaceChildren(...channels.map((k) => well(NAMES[k], now.palette[k], (v) => {
    now.palette[k] = v;
    for (const b of $('palettes').children) press(b, false);
    warn(now.palette);
    refresh();
  })));
  warn(now.palette);

  const cast = now.cast.length > 0;
  $('cast-field').hidden = $('style-field').hidden = !cast;
  if (!cast) return;
  $('cast-hint').textContent = now.cast.length > 1 ? 'Tap a character to swap it for another.' : 'Tap to swap this character for another.';
  $('slots').replaceChildren(...now.cast.map((who, i) => button(draw(who, { style: now.style }), () => openPicker(now, i), { 'aria-label': `Swap ${characters.find((c) => c.id === who)!.name}` })));
  $('looks').replaceChildren(...looks(now.cast[0], now.style, (s, i) => {
    now.style = s;
    controls(now);
    refresh();
    ($('looks').children[i] as HTMLElement).focus();
  }));
}
function warn({ bg, ink }: Palette) {
  const low = contrast(bg, ink) < 4.5;
  $('contrast').hidden = !low;
  $('contrast').textContent = low ? 'This text is hard to read on this background. Try a darker or lighter one.' : '';
}

function openPicker(now: Draft, slot: number) {
  const picker = $<HTMLDialogElement>('picker');
  const list = characters.map((c) => ({
    c,
    b: button(`${draw(c.id, { style: now.style, decorative: true })}<span>${c.name}</span>`, () => {
      now.cast[slot] = c.id;
      picker.close();
      controls(now);
      refresh();
      ($('slots').children[slot] as HTMLElement).focus();
    }, { 'aria-pressed': c.id === now.cast[slot] }),
  }));
  $('picks').replaceChildren(...list.map((k) => k.b));
  const input = $<HTMLInputElement>('find-pick');
  input.value = '';
  input.oninput = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const { c, b } of list) b.hidden = !words.every((w) => [c.name, c.group, ...c.tags].join(' ').toLowerCase().includes(w));
  };
  picker.showModal();
}
