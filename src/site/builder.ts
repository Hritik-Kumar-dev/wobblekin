import { buildPage, pageToHtml, pageToReact, sections } from '../sections/index.ts';
import type { BuiltPage, Palette, Section, SectionKind } from '../sections/index.ts';
import { engineOf, wake } from './card.ts';
import { FINE, PALETTES, chip, fill, frame } from './frame.ts';
import { $, button, calm, choices, copy, whenNear } from './ui.ts';

const of = (...kinds: SectionKind[]) => sections.filter((s) => kinds.includes(s.kind));
interface Slot { name: string; list: (Section | null)[]; none?: string }
const SLOTS: Slot[] = [
  { name: 'Header', list: [null, ...of('Headers')], none: 'Built into the hero' },
  { name: 'Hero', list: of('Heroes') },
  { name: 'Features', list: [...of('Features'), null], none: 'Nothing' },
  { name: 'Customers and pricing', list: [...of('Pricing and questions', 'Customers'), null], none: 'Nothing' },
  { name: 'Call to action', list: [...of('Calls to action'), null], none: 'Nothing' },
  { name: 'Footer', list: of('Footers') },
];
const START = ['', 'hero-engraved', 'features-apart', 'pricing-notes', 'cta-summit', 'footer-summit'];
const COLOURS: Record<string, Palette> = { ...FINE, Sunny: PALETTES.Sunny, Berry: PALETTES.Berry, Mint: PALETTES.Mint };
const state: { at: number[]; palette: string | null } = { at: SLOTS.map((s, i) => Math.max(0, s.list.findIndex((d) => (d?.id ?? '') === START[i]))), palette: 'Harbour' };
let live: HTMLIFrameElement | null = null;

const page = (): BuiltPage => buildPage(state.at.flatMap((n, i) => SLOTS[i].list[n]?.id ?? []), state.palette ? { palette: COLOURS[state.palette] } : {});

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
  const setPalette = choices($('build-colours'), [['', `${chip({ bg: '#0f3142', soft: '#6fa7b1', accent: '#f6c08f', ink: '#ffffff' })}Original`], ...Object.entries(COLOURS).map(([name, p]) => [name, chip(p) + name] as const)], (name) => {
    state.palette = name || null;
    update();
  });
  setPalette(state.palette ?? '');
  $('build-shuffle').addEventListener('click', () => {
    state.at = SLOTS.map((s, i) => {
      const n = Math.floor(Math.random() * (s.list.length - 1));
      return n >= state.at[i] ? n + 1 : n; // never the one already showing
    });
    update(0);
  });
  $('build-html').addEventListener('click', () => take(pageToHtml, 'HTML'));
  $('build-react').addEventListener('click', () => take(pageToReact, 'React'));
  names();

  const stage = $('build-stage');
  new ResizeObserver(fit).observe(stage);
  whenNear(stage, () => {
    const { css, html, parts } = page();
    live = frame({ title: 'Your page', css, html, width: 1440, scroll: true }, (f) => {
      fit();
      f.dataset.ready = '';
      void wake(f, parts);
    });
    stage.append(live);
  });
}
async function take(make: typeof pageToHtml, name: string) {
  const now = page();
  copy(make(now, await engineOf(now.parts)), `Copied the whole page as ${name}`);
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
  const { css, html, parts } = page();
  fill(live, css, html);
  void wake(live, parts);
  win.scrollTo(0, y);
  if (moved === undefined) return;
  // bring the part that changed into view
  const id = SLOTS[moved].list[state.at[moved]]?.id;
  if (id) doc.querySelector(`.wk-${id}`)?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: moved === SLOTS.length - 1 ? 'end' : 'start' });
}
