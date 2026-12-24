import { characters } from '../lib/index.ts';
import { build, contrast, isWide, kinds, sections, toHtml, toReact } from '../sections/index.ts';
import type { BuildOptions, Palette, Section } from '../sections/index.ts';
import { engineNote, engineOf, htmlOf, preview, wake } from './card.ts';
import { paintCode } from './code.ts';
import { FINE, PALETTES, chip, fill } from './frame.ts';
import { art, play } from './life.ts';
import { looks } from './looks.ts';
import { $, button, choices, press, reveal, copy, well, wireDialog } from './ui.ts';

const WIDTHS = [['390', 'Phone'], ['768', 'Tablet'], ['1440', 'Desktop']] as const;
type Width = (typeof WIDTHS)[number][0];
const FORMATS = { html: ['HTML', toHtml], react: ['React', toReact] } as const;
type Format = keyof typeof FORMATS;
const channels = ['bg', 'ink', 'accent', 'soft'] as const;
const NAMES: Record<keyof Palette, string> = { bg: 'Background', ink: 'Text', accent: 'Accent', soft: 'Surface' };
type Draft = Required<Omit<BuildOptions, 'art'>> & { id: string; palette: Palette };
let now: Draft | null = null;
let width: Width = matchMedia('(max-width: 48rem)').matches ? '390' : '1440';
let format: Format = 'html';
let live: HTMLIFrameElement | null = null;
const defOf = (id: string) => sections.find((s) => s.id === id)!;
/** What the list calls the page builder. */
const BUILD = 'build';
const output = (draft: Draft) => build(draft.id, draft);

const go = (id: string) => {
  history.replaceState(null, '', `#${id}`);
  openSection(id);
};
const item = (id: string, name: string) => button(name, () => go(id), { 'data-id': id });
/** Two collections, one list. */
const SHELVES = [['fine', 'Premium'], ['playful', 'Playful']] as const;
type Shelf = (typeof SHELVES)[number][0];
const shelfOf = (id: string): Shelf => (defOf(id)?.fine ? 'fine' : 'playful');
let shelf: Shelf | null = null;
/** What is on the shelf, in the order of the list. */
let order: Section[] = [];
let pressShelf: (s: Shelf) => void;
function stock(to: Shelf) {
  pressShelf(to);
  if (shelf === to) return;
  shelf = to;
  order = kinds.flatMap((kind) => sections.filter((s) => s.kind === kind && shelfOf(s.id) === to));
  $('list').replaceChildren(item(BUILD, 'Build a whole page'), ...order.flatMap((s, i) => [
    ...(order[i - 1]?.kind === s.kind ? [] : [Object.assign(document.createElement('h2'), { textContent: s.kind })]),
    item(s.id, s.name),
  ]));
}
export function startSections() {
  pressShelf = choices($('shelves'), SHELVES, (to) => {
    stock(to);
    go(order[0].id);
  });
  for (const b of $('steps').children) {
    b.addEventListener('click', () => go(order.at((order.findIndex((s) => s.id === now?.id) + Number((b as HTMLElement).dataset.by)) % order.length)!.id));
  }
  choices($('widths'), WIDTHS, (w) => {
    width = w;
    mount();
  })(width);
  choices($('formats'), (Object.keys(FORMATS) as Format[]).map((k) => [k, FORMATS[k][0]] as const), (k) => {
    format = k;
    label();
  })(format);
  wireDialog($<HTMLDialogElement>('picker'));
  new ResizeObserver(fit).observe($('stage'));
  const motion = $<HTMLInputElement>('section-motion');
  motion.addEventListener('change', () => {
    if (!now) return;
    now.motion = motion.checked;
    if (motion.checked) play();
    refresh();
  });
  $('section-reset').addEventListener('click', () => now && openSection(now.id));
  $('copy').addEventListener('click', async () => {
    if (!now) return;
    const [name, make] = FORMATS[format];
    const out = output(now);
    copy(make(out, await engineOf([out])), `Copied ${out.name} as ${name}`);
  });
}

/** Show one section, or the page builder. Anything unknown shows the first section. */
export function openSection(id: string) {
  const building = id === BUILD;
  const def = defOf(id) ?? sections[0];
  $('view').hidden = building;
  $('builder').hidden = !building;
  stock(building ? shelf ?? 'fine' : shelfOf(def.id));
  const name = building ? 'Build a whole page' : def.name;
  $('name').textContent = name;
  document.title = `${name}: Wobblekin`;
  $('steps').hidden = building;
  $('path').textContent = building ? '' : `${SHELVES.find(([k]) => k === shelf)![1]} / ${def.kind} /`;
  $('count').textContent = building ? '' : `${order.indexOf(def) + 1} of ${order.length}`;
  for (const b of $('list').querySelectorAll<HTMLElement>('button')) {
    press(b, b.dataset.id === (building ? BUILD : def.id));
  }
  reveal();
  if (building) return;
  now = { id: def.id, palette: { ...def.palette }, style: def.style, cast: [...def.cast], motion: true };
  $('stage').scrollTop = 0;
  controls(now);
  label();
  mount();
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
  const room = $('stage').clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight);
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
    void wake(live, [out]);
  }
  fit();
  label();
}
async function label() {
  const [name, make] = FORMATS[format];
  $('copy').setAttribute('aria-label', `Copy ${name}`);
  if (!now) return;
  const out = output(now);
  const code = make(out, engineNote(await engineOf([out])));
  if (now.id === out.id) $('code').innerHTML = paintCode(code);
}

function controls(now: Draft) {
  const def = defOf(now.id);
  const palettes: Record<string, Palette> = { Original: def.palette, ...(def.fine ? FINE : PALETTES) };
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
  $<HTMLInputElement>('section-motion').checked = now.motion;

  const cast = now.cast.length > 0;
  $('cast-field').hidden = $('style-field').hidden = !cast;
  if (!cast) return;
  $('slots').replaceChildren(...now.cast.map((who, i) => button(art(who, { style: now.style }), () => openPicker(now, i), { 'aria-label': `Swap ${characters.find((c) => c.id === who)!.name}` })));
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
  // like for like first: scenes for a wide slot, characters for the rest
  const wide = isWide(defOf(now.id).cast[slot]);
  const list = [...characters].sort((a, b) => Number(!!b.tall === wide) - Number(!!a.tall === wide)).map((c) => ({
    c,
    b: button(`${art(c.id, { style: now.style })}<span>${c.name}</span>`, () => {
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
