import { BEASTS, stage } from '../lib/beasts/index.ts';
import type { Beast, Stage } from '../lib/beasts/index.ts';
import { MOVING, moving } from '../lib/moving.ts';
import type { MovingFormat } from '../lib/moving.ts';
import { onStill, play, quiet } from './life.ts';
import { button } from './ui.ts';

// The creatures on show: one large canvas, its name, what it can do and its coats.

export { BEASTS };
const poster = (id: string) => `creatures/${id}.webp`;
export interface Lair { beast(): Beast; coat(): number; pick(id: string, coat?: number): void; stage(): Stage | null }

export function lair(host: HTMLElement, first: string, changed: (b: Beast, coat: number) => void = () => {}): Lair {
  let now = BEASTS.find((b) => b.id === first) ?? BEASTS[0];
  let coat = 0;
  host.innerHTML = `<img alt="" class="lair-still"><canvas role="img"></canvas>
    <div class="lair-text"><h1></h1><div class="lair-do"></div></div>`;
  const [still, canvas] = [host.querySelector('img')!, host.querySelector('canvas')!];
  const name = host.querySelector('h1')!;
  const act = button('', () => {
    play();
    live?.act();
  }, { class: 'btn' });
  const coats = Object.assign(document.createElement('div'), { className: 'coats' });
  coats.setAttribute('role', 'group');
  coats.setAttribute('aria-label', 'Colouring');
  host.querySelector('.lair-do')!.append(act, coats);

  let live: Stage | null = null;
  const label = () => {
    name.textContent = now.name;
    act.textContent = now.act;
    canvas.setAttribute('aria-label', `${now.name}, ${now.coats[coat].name.toLowerCase()}`);
    coats.replaceChildren(...now.coats.map((c, i) => {
      const [a, b] = Object.values(c.colors);
      return button(`<i style="background:linear-gradient(135deg, ${a} 50%, ${b} 50%)"></i>`, () => pick(now.id, i), { 'aria-label': c.name, title: c.name, 'aria-pressed': i === coat });
    }));
  };
  function pick(id: string, to = 0) {
    const same = id === now.id;
    now = BEASTS.find((b) => b.id === id) ?? now;
    coat = Math.min(to, now.coats.length - 1);
    label();
    changed(now, coat);
    if (!live) return void (still.src = poster(now.id));
    // building takes a moment, so its picture stands in for it
    if (!same) {
      still.src = poster(now.id);
      host.removeAttribute('data-live');
    }
    live.show(now, coat);
  }
  still.src = poster(now.id);
  label();
  changed(now, coat);
  // the engine starts when the stage comes near the screen
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    live = stage(canvas, { ready: () => host.setAttribute('data-live', '') });
    if (!live) return void host.setAttribute('data-flat', '');
    // the words cover the lower edge, so the creature stands a little higher
    new ResizeObserver(() => live!.set({ shift: [0, host.clientWidth < host.clientHeight ? 0.16 : 0.08] })).observe(host);
    onStill(() => live!.hold(quiet()));
    pick(now.id, coat);
  }, { rootMargin: '300px' });
  near.observe(host);
  return { beast: () => now, coat: () => coat, pick, stage: () => live };
}

const ENGINES: Record<string, () => Promise<{ default: string }>> = {
  phoenix: () => import('virtual:engine/phoenix'), quetzal: () => import('virtual:engine/quetzal'), dragon: () => import('virtual:engine/dragon'),
  goldfish: () => import('virtual:engine/goldfish'), snake: () => import('virtual:engine/snake'), lion: () => import('virtual:engine/lion'), tiger: () => import('virtual:engine/tiger'),
};
export interface Kept { coat: number; backdrop: boolean; drag: boolean; follow: number }
export async function beastCode(format: MovingFormat, b: Beast, o: Kept, short = false) {
  const { default: engine } = await ENGINES[b.id]();
  const list = [o.coat ? `coat: ${o.coat}` : '', o.backdrop ? '' : 'backdrop: false', o.drag ? '' : 'drag: false', o.follow === 1 ? '' : `follow: ${o.follow}`].filter(Boolean).join(', ');
  return moving(format, {
    id: `${b.id}-3d`, name: b.name, ratio: 2 / 3, width: '100%', options: list ? `{ ${list} }` : '{}',
    engine: short ? `/* the ${b.name.toLowerCase()} and its engine, ${Math.round(engine.length / 1024)} KB, are in the copy */` : engine,
  });
}
export { MOVING };
