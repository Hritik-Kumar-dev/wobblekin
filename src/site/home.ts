import './fonts.ts';
import './style.css';
import './home.css';
import { TYPES, characters, draw } from '../lib/index.ts';
import { sections } from '../sections/index.ts';
import { startBuilder } from './builder.ts';
import { startEnd } from './end.ts';
import { styleList } from './looks.ts';
import { $, choices, whenNear } from './ui.ts';
import { startWall } from './wall.ts';
import { WORLDS, World } from './world.ts';

const counts: Record<string, number> = { art: characters.length, types: TYPES.length, styles: styleList.length, sections: sections.length };
for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) el.textContent = String(counts[el.dataset.count!]);

const world = new World($<HTMLCanvasElement>('world'));
choices($('brushes'), styleList.map(([s, label]) => [s, `<span style="background:${WORLDS[s][0]}">${draw('cat', { style: s, decorative: true })}</span>${label}`] as const), (s) => {
  world.style = s;
  world.layer(s);
})(world.style);
$('world-fill').addEventListener('click', () => world.fill());
$('world-clear').addEventListener('click', () => world.clear());

const hero = $('top');
let last: [number, number] | null = null;
const point = (e: PointerEvent) => {
  const box = $('world').getBoundingClientRect();
  return world.toWorld(e.clientX - box.left, e.clientY - box.top);
};
hero.addEventListener('pointermove', (e) => {
  for (const step of e.getCoalescedEvents()) {
    const now = point(step);
    if (last) world.paint(last, now);
    last = now;
  }
});
hero.addEventListener('pointerdown', (e) => {
  if ((e.target as Element).closest('a, button')) return;
  last = point(e);
  world.paint(last, last, { size: 300 });
});
for (const type of ['pointerleave', 'pointercancel'] as const) hero.addEventListener(type, () => (last = null));

let settle: ReturnType<typeof setTimeout>;
new ResizeObserver(() => {
  clearTimeout(settle);
  settle = setTimeout(() => world.resize(), 160);
}).observe($('world'));

world.ready.then(() => {
  $('world').dataset.ready = '';
  return world.open();
}).then(() => world.layer(world.style));

startWall();
startBuilder();
whenNear($('end'), startEnd);
