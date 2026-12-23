import { characters, draw, motionCss } from '../lib/index.ts';
import type { DrawOptions, StyleId } from '../lib/index.ts';
import { calm, copy } from './ui.ts';

// What makes the site respond: drawings that move while they are on screen, eyes that follow the
// pointer, figures to poke, and a switch that stops all of it.

const root = document.documentElement;
export const nameOf = (id: string) => characters.find((c) => c.id === id)?.name ?? '';

/** A drawing for this site's own pages: the motion rules are on the page once, not in every drawing. */
export const art = (id: string, options: DrawOptions = {}) => draw(id, { bare: true, decorative: true, ...options });
document.head.append(Object.assign(document.createElement('style'), { textContent: motionCss() }));

/* ── Moving, or not ── */

let still = localStorage.getItem('still') === 'yes';
export const quiet = () => still || calm.matches;
const sync = (f: HTMLIFrameElement) => {
  const doc = f.contentDocument?.documentElement;
  doc?.toggleAttribute('data-still', still);
  doc?.toggleAttribute('data-asleep', f.hasAttribute('data-asleep'));
};

/** Only what is on screen moves. */
const awake = new Set<Element>();
const eyelid = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    target.toggleAttribute('data-asleep', !isIntersecting);
    if (isIntersecting) awake.add(target);
    else awake.delete(target);
    if (target instanceof HTMLIFrameElement) sync(target);
  }
});
export const alive = (el: Element) => eyelid.observe(el);
/** A preview frame: it sleeps off screen and stops with the rest of the page. */
export const aliveFrame = (f: HTMLIFrameElement) => {
  sync(f);
  alive(f);
};
export const asleepCss = '[data-asleep] *{animation-play-state:paused!important}[data-still] *{animation:none!important}';

/** Tell others when the page stops or starts moving: canvases have no rules to pause. */
const listeners: ((still: boolean) => void)[] = [];
export const onStill = (fn: (still: boolean) => void) => {
  listeners.push(fn);
  fn(still);
};

let paintButton = () => {};
/** Someone chose a motion to look at, so show it. */
export const play = () => {
  if (!still) return;
  still = false;
  localStorage.setItem('still', 'no');
  paintButton();
};
function stillButton() {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'still';
  const paint = () => {
    root.toggleAttribute('data-still', still);
    b.setAttribute('aria-label', still ? 'Play motion' : 'Pause motion');
    b.title = b.getAttribute('aria-label')!;
    b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${still ? 'M6 4l10 6-10 6z' : 'M6.5 4v12M13.5 4v12'}"/></svg>`;
    for (const f of document.querySelectorAll('iframe')) sync(f);
    if (still) lookAhead();
    for (const fn of listeners) fn(still);
  };
  b.addEventListener('click', () => {
    still = !still;
    localStorage.setItem('still', still ? 'yes' : 'no');
    paint();
  });
  paint();
  paintButton = paint;
  // people who asked their device for less motion have already pressed it
  const offer = () => (b.hidden = calm.matches);
  calm.addEventListener('change', offer);
  offer();
  document.querySelector('.top')!.append(b);
}

/* ── Eyes ── */

interface Eye { el: SVGGraphicsElement; x: number; y: number; reach: number }
let eyes: Eye[] = [];
let looked = 0;
const reaches = new WeakMap<Element, number>();
/** How far these eyes can move, in their drawing's own units. Big white eyeballs move less. */
function reachOf(el: SVGGraphicsElement) {
  let r = reaches.get(el);
  if (r === undefined) {
    const ball = /^#f/i.test(el.firstElementChild?.getAttribute('fill') ?? '');
    reaches.set(el, (r = el.getBBox().height * (ball ? 0.07 : 0.24)));
  }
  return r;
}
function findEyes() {
  eyes = [];
  for (const host of awake) {
    for (const el of host.querySelectorAll<SVGGraphicsElement>('.wm-blink')) {
      const b = el.getBoundingClientRect();
      if (b.width && b.bottom > 0 && b.top < innerHeight) eyes.push({ el, x: b.x + b.width / 2, y: b.y + b.height / 2, reach: reachOf(el) });
    }
  }
  looked = performance.now();
}
function lookAt(x: number, y: number) {
  if (performance.now() - looked > 600) findEyes();
  for (const e of eyes) {
    const [dx, dy] = [x - e.x, y - e.y];
    const far = Math.hypot(dx, dy) || 1;
    const pull = (e.reach * Math.min(1, far / 160)) / far;
    e.el.style.translate = `${(dx * pull).toFixed(2)}px ${(dy * pull).toFixed(2)}px`;
  }
}
const lookAhead = () => {
  for (const { el } of eyes) el.style.translate = '';
};

/* ── Poking ── */

/** A happy little jump. Works on a figure inside a drawing and on a whole one. */
export function poke(target: Element, high = 0.2) {
  if (quiet()) return;
  // a placed drawing is centred with `translate`, so the picture inside it jumps instead
  const el = target instanceof HTMLElement ? target.querySelector('svg') ?? target : target;
  const tall = el instanceof SVGGraphicsElement && !(el instanceof SVGSVGElement) ? el.getBBox().height : el.getBoundingClientRect().height;
  const lean = `${Math.random() < 0.5 ? -5 : 5}deg`;
  el.animate(
    [
      { translate: '0 0', scale: '1 1', rotate: '0deg' },
      { translate: '0 0', scale: '1.1 .86', rotate: '0deg', offset: 0.16, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      { translate: `0 ${-tall * high}px`, scale: '.95 1.08', rotate: lean, offset: 0.46, easing: 'cubic-bezier(0.6, 0, 0.8, 0.4)' },
      { translate: '0 0', scale: '1.09 .88', rotate: '0deg', offset: 0.74, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
      { translate: '0 0', scale: '1 1', rotate: '0deg' },
    ],
    { duration: 640 },
  );
}

/* ── Who is that? Any figure marked data-who says its name and hands over its code. ── */

function startIntroductions(styleNow: () => StyleId) {
  const card = document.createElement('div');
  card.className = 'who';
  card.hidden = true;
  card.innerHTML = '<b></b><button type="button">Copy SVG</button><a>Open</a>';
  document.body.append(card);
  const [name, take, open] = card.children as unknown as [HTMLElement, HTMLButtonElement, HTMLAnchorElement];
  let who = '';
  let look = styleNow();
  let timer: ReturnType<typeof setTimeout>;
  const later = (fn: () => void, ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  };
  const hide = () => (card.hidden = true);
  const figure = (e: Event) => (e.target as Element).closest?.('[data-who]');
  const meet = (el: Element) => {
    who = el.getAttribute('data-who')!;
    name.textContent = nameOf(who);
    look = (el.closest<HTMLElement>('[data-look]')?.dataset.look as StyleId | undefined) ?? styleNow();
    open.href = `art.html?style=${look}#${who}`;
    card.hidden = false;
    const b = el.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const x = Math.max(8, Math.min(innerWidth - c.width - 8, b.left + b.width / 2 - c.width / 2));
    // over its head if that is free, then across its forehead, then under its feet
    const clear = (y: number) => y > 8 && y + c.height < innerHeight - 8 && ![0, 0.25, 0.5, 0.75, 1].some((k) => [0, 1].some((j) => document.elementsFromPoint(x + c.width * k, y + c.height * j).some((hit) => hit.matches('a, button, h1, h2, h3, p, .dock') && !card.contains(hit))));
    const spots = [b.top - c.height - 6, b.top + 6, b.bottom + 6];
    const y = spots.find(clear) ?? Math.max(8, Math.min(innerHeight - c.height - 8, spots[1]));
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
  };
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (card.contains(e.target as Node)) return clearTimeout(timer);
    const el = figure(e);
    if (el && el.getAttribute('data-who') === who && !card.hidden) clearTimeout(timer);
    else if (el) later(() => meet(el), card.hidden ? 140 : 60);
    else later(hide, 260);
  });
  document.addEventListener('click', (e) => {
    const el = figure(e);
    if (el) meet(el);
    else if (!card.contains(e.target as Node)) hide();
  });
  addEventListener('scroll', hide, { passive: true });
  addEventListener('keydown', (e) => e.key === 'Escape' && hide());
  take.addEventListener('click', () => copy(draw(who, { style: look }), `Copied ${nameOf(who)} as SVG`));
}

export function startLife(styleNow?: () => StyleId) {
  stillButton();
  let at: [number, number] | null = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || quiet()) return;
    if (!at) requestAnimationFrame(() => {
      if (at) lookAt(...at);
      at = null;
    });
    at = [e.clientX, e.clientY];
  }, { passive: true });
  document.addEventListener('pointerleave', lookAhead);
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest('[data-who], .sheet-art > svg');
    if (el) poke(el);
  });
  addEventListener('scroll', () => (looked = 0), { passive: true });
  if (styleNow) startIntroductions(styleNow);
}
