import { mix, light } from '../lib/color.ts';
import { INK, STYLES } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { contrast } from '../sections/index.ts';
import { alive, art, grows, quiet, regrow, startLife } from './life.ts';
import { styleList } from './looks.ts';
import { $, choices, whenNear } from './ui.ts';

/** The page is one tall drawing: sky, hill, soil, sea, sand. Choosing a style redraws all of it. */
const AIR: Record<StyleId, [sky: string, sea: string]> = {
  doodle: ['#cfe9ff', '#8fd3f7'], crayon: ['#fff0c9', '#a9dcf0'], line: ['#fbe9dc', '#f6d2ba'], lino: ['#ffb27a', '#ff9d86'], sticker: ['#dcd8ff', '#a4b8ff'],
  candy: ['#ffdcea', '#cfc8ff'], flat: ['#bfe3f7', '#7fc8ef'], pencil: ['#f0eee8', '#dedbd2'], pixel: ['#b8ecf5', '#74caf0'], bitmap: ['#e6f6a8', '#b9e2ff'],
};
const LAND = { grass: '#7cc98a', soil: '#4a2f2a', sand: '#f3d79b' };

/** How a style fills a large shape, so the page carries on in the same colour as the drawing above it. */
function filled(style: StyleId, hex: string): string {
  const v = light(hex);
  const ink = STYLES[style].ink ?? INK;
  if (style === 'candy') return mix(hex, '#ffffff', v < 0.3 ? 0.22 : 0.34);
  if (style === 'crayon') return mix(hex, '#ffffff', 0.2);
  if (style === 'line') return v < 0.28 ? ink : '#ffffff';
  if (style === 'pencil') return v < 0.4 ? ink : '#ffffff';
  if (style === 'lino') return v > 0.8 ? '#ffffff' : ink;
  if (style === 'bitmap') return v > 0.64 ? '#ffffff' : ink;
  return hex;
}
const readable = (hex: string) => (contrast(hex, '#14161a') >= contrast(hex, '#ffffff') ? '#14161a' : '#ffffff');

let style: StyleId = 'flat';
export const worldStyle = () => style;
const painters = new Map<HTMLElement, (style: StyleId) => void>();
/** Draw something now or when it comes near, and again each time the style changes. */
export function painted(el: HTMLElement, paint: (style: StyleId) => void) {
  painters.set(el, paint);
  alive(el);
  whenNear(el, () => paint(style));
}
export const wideArt = (el: HTMLElement, id: string) => painted(el, (s) => (el.innerHTML = art(id, { style: s, names: true })));

function repaint(next: StyleId) {
  regrow(next, style);
  style = next;
  const root = document.documentElement.style;
  const [sky, sea] = AIR[next];
  const grounds = { sky, sea, grass: filled(next, LAND.grass), soil: filled(next, LAND.soil), sand: filled(next, LAND.sand) };
  for (const [name, colour] of Object.entries(grounds)) {
    root.setProperty(`--${name}`, colour);
    root.setProperty(`--on-${name}`, readable(colour));
  }
  for (const [el, paint] of painters) {
    const { top, bottom } = el.getBoundingClientRect();
    if (bottom > -200 && top < innerHeight + 200) paint(next);
    else whenNear(el, () => paint(style));
  }
}

const SKY: [id: string, x: number, y: number, wide: number][] = [['balloon', 8.5, 12, 7.8], ['cloud', 15.5, 35, 6.6], ['plane', 92.5, 10, 8.4], ['cloud', 87, 33, 7.4]];
const sky = (s: StyleId, ink?: string) => SKY.map(([id, x, y, w]) => `<span data-who="${id}" style="left:${x}%;top:${y}%;width:${w}%">${art(id, { style: s, ink, crop: true })}</span>`).join('')
  + `<div class="sky-land">${art('hero-town', { style: s, ink, names: true })}</div>`;

export function startWorld() {
  const stage = $('sky');
  const cut = $<HTMLInputElement>('sky-cut');
  $('sky-line').innerHTML = sky('line', '#14161a');
  alive($('sky-line'));
  painted($('sky-colour'), (s) => {
    $('sky-colour').innerHTML = sky(s);
    cut.setAttribute('aria-label', `Compare the line drawing with ${STYLES[s].label}`);
  });

  let turn: ViewTransition | undefined;
  const set = choices($('dock'), styleList, (next) => {
    if (next === style) return;
    if (!document.startViewTransition || quiet()) return repaint(next);
    // the new style spreads out from the button that asked for it
    const b = $('dock').querySelector(`[data-value=${next}]`)!.getBoundingClientRect();
    const [x, y] = [b.left + b.width / 2, b.top + b.height / 2];
    turn?.skipTransition();
    turn = document.startViewTransition(() => repaint(next));
    turn.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] },
      { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' },
    )).catch(() => {}); // a newer choice took over
  });
  set(style);
  repaint(style);
  const dock = $('dock');
  const chosen = dock.querySelector<HTMLElement>('[aria-pressed=true]')!;
  dock.scrollLeft = chosen.offsetLeft - (dock.clientWidth - chosen.offsetWidth) / 2;

  const move = () => stage.style.setProperty('--cut', `${cut.value}%`);
  cut.addEventListener('input', () => {
    stage.dataset.held = '';
    move();
  });
  // the handle is dragged; the range input behind it is for the keyboard
  const grip = stage.querySelector<HTMLElement>('.sky-grip')!;
  grip.addEventListener('pointerdown', (e) => {
    grip.setPointerCapture(e.pointerId);
    stage.dataset.held = '';
    e.preventDefault();
  });
  grip.addEventListener('pointermove', (e) => {
    if (!grip.hasPointerCapture(e.pointerId)) return;
    const { left, width } = stage.getBoundingClientRect();
    cut.value = String(((e.clientX - left) / width) * 100);
    move();
  });

  startLife(worldStyle);
  grows(stage, ['cloud', 'butterfly', 'star', 'balloon', 'bee', 'rainbow', 'comet', 'hummingbird'], (x) => (x < grip.getBoundingClientRect().x ? 'line' : style), { rooted: false, max: 10 });
  const ground = (selector: string) => document.querySelector<HTMLElement>(selector)!;
  grows(ground('.grass'), ['tulip', 'mushroom', 'sunflower', 'snail', 'flower', 'bunny', 'sprout', 'hedgehog', 'lavender', 'ladybug', 'cactus', 'chick'], worldStyle);
  grows(ground('.soil'), ['caterpillar', 'mouse', 'key', 'carrot', 'beetle', 'hamster', 'potion', 'spider'], worldStyle);
  grows(ground('.sea'), ['fish', 'jellyfish', 'pufferfish', 'octopus', 'seahorse', 'squid', 'crab', 'dolphin', 'starfish', 'submarine'], worldStyle, { rooted: false, from: ground('.shore').clientHeight });

  // opens as a line drawing, then the colour slides in
  requestAnimationFrame(() => requestAnimationFrame(move));
}
