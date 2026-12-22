import { buildPage, pageToHtml, pageToReact, sections } from '../sections/index.ts';
import type { BuiltPage, Section, SectionKind } from '../sections/index.ts';
import { PALETTES, chip, fill, frame } from './frame.ts';
import { $, button, calm, choices, copy, whenNear } from './ui.ts';

const of = (...kinds: SectionKind[]) => sections.filter((s) => kinds.includes(s.kind));
interface Slot { name: string; list: (Section | null)[]; none?: string }
const SLOTS: Slot[] = [
  { name: 'Header', list: [null, ...of('Headers')], none: 'Part of the hero' },
  { name: 'Hero', list: of('Heroes') },
  { name: 'Middle', list: [...of('Features', 'Pricing and questions'), null], none: 'Nothing' },
  { name: 'Call to action', list: [...of('Calls to action'), null], none: 'Nothing' },
  { name: 'Footer', list: of('Footers') },
];
const START = ['', 'hero-garden', 'features-bento', 'cta-parade', 'footer-crowd'];
const state: { at: number[]; palette: string | null } = { at: SLOTS.map((s, i) => Math.max(0, s.list.findIndex((d) => (d?.id ?? '') === START[i]))), palette: null };
let live: HTMLIFrameElement | null = null;

const page = (): BuiltPage => buildPage(state.at.flatMap((n, i) => SLOTS[i].list[n]?.id ?? []), state.palette ? { palette: PALETTES[state.palette] } : {});

export function startBuilder() {
  $('build-slots').replaceChildren(...SLOTS.map((slot, i) => {
    const row = document.createElement('div');
    row.className = 'slot';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', slot.name);
    const turn = (by: 1 | -1) => () => {
      state.at[i] = (state.at[i] + by + slot.list.length) % slot.list.length;
      update(i);
    };
    const arrow = (d: string) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${d}"/></svg>`;
    const words = document.createElement('p');
    words.innerHTML = `${slot.name}<b aria-live="polite"></b>`;
    row.append(words, button(arrow('M12.5 4l-6 6 6 6'), turn(-1), { class: 'icon', 'aria-label': `Previous ${slot.name.toLowerCase()}` }), button(arrow('M7.5 4l6 6-6 6'), turn(1), { class: 'icon', 'aria-label': `Next ${slot.name.toLowerCase()}` }));
    return row;
  }));
  const setPalette = choices($('build-colours'), [['', `${chip({ bg: '#fdebc2', soft: '#ffd43b', accent: '#ff4f97', ink: '#17131f' })}Original`], ...Object.entries(PALETTES).map(([name, p]) => [name, chip(p) + name] as const)], (name) => {
    state.palette = name || null;
    update();
  });
  setPalette('');
  $('build-shuffle').addEventListener('click', () => {
    state.at = SLOTS.map((s, i) => {
      const n = Math.floor(Math.random() * (s.list.length - 1));
      return n >= state.at[i] ? n + 1 : n; // never the one already showing
    });
    update(0);
  });
  $('build-html').addEventListener('click', () => copy(pageToHtml(page()), 'Copied the whole page as HTML'));
  $('build-react').addEventListener('click', () => copy(pageToReact(page()), 'Copied the whole page as React'));
  names();

  const stage = $('build-stage');
  new ResizeObserver(fit).observe(stage);
  whenNear(stage, () => {
    const { css, html } = page();
    live = frame({ title: 'Your page', css, html, width: 1440, scroll: true }, (f) => {
      fit();
      f.dataset.ready = '';
    });
    stage.append(live);
  });
}
function fit() {
  if (!live) return;
  const stage = $('build-stage');
  const width = stage.clientWidth < 520 ? 390 : 1440;
  const z = stage.clientWidth / width;
  live.width = String(width);
  live.height = String(stage.clientHeight / z);
  live.style.scale = String(z);
}
function names() {
  SLOTS.forEach((s, i) => ($('build-slots').children[i].querySelector('b')!.textContent = s.list[state.at[i]]?.name ?? s.none ?? ''));
}
function update(moved?: number) {
  names();
  const doc = live?.contentDocument;
  const win = live?.contentWindow;
  if (!live || !win || !doc?.getElementById('css')) return;
  const y = win.scrollY;
  const { css, html } = page();
  fill(live, css, html);
  win.scrollTo(0, y);
  if (moved === undefined) return;
  // bring the part that changed into view
  const id = SLOTS[moved].list[state.at[moved]]?.id;
  if (id) doc.querySelector(`.wk-${id}`)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: moved === 4 ? 'end' : 'start' });
}
