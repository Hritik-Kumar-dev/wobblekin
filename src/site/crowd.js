import { MOODS, crowd, mood } from '../lib/crowd.js';
import { $, calm } from './ui.js';

const colors = { ink: '#17131f', eye: '#2456e6', accent: '#ff3d8b' };

/** The hero crowd: everybody watches the pointer, and changes their mind when poked. */
export function startCrowd() {
  const host = $('crowd');
  host.innerHTML = crowd({ width: 1600, height: 470, r: 88, seed: 12, ...colors, live: true, rise: (x) => 0.3 + 0.7 * Math.abs(x - 0.5) ** 1.3 * 2.4 });
  const svg = host.firstChild;
  const heads = [...svg.querySelectorAll('[data-head]')].map((el) => ({ el, x: 0, y: 0, dx: 0, dy: 0 }));
  let target = null;
  let running = false;

  const measure = () => heads.forEach((h) => {
    const b = h.el.getBoundingClientRect();
    h.x = b.left + b.width / 2 + scrollX;
    h.y = b.top + b.height * 0.45 + scrollY;
  });
  const look = () => {
    let moving = false;
    for (const h of heads) {
      let [tx, ty] = [0, 0];
      if (target) {
        const [vx, vy] = [target.x - h.x, target.y - h.y];
        const far = Math.hypot(vx, vy) || 1;
        const reach = Math.min(1, far / 160) * 5.5;
        [tx, ty] = [(vx / far) * reach, (vy / far) * reach];
      }
      if (Math.abs(tx - h.dx) + Math.abs(ty - h.dy) < 0.06) continue;
      moving = true;
      h.dx += (tx - h.dx) * 0.16;
      h.dy += (ty - h.dy) * 0.16;
      for (const eye of h.el.querySelectorAll('[data-eye]')) eye.setAttribute('transform', `translate(${h.dx.toFixed(2)} ${h.dy.toFixed(2)})`);
    }
    running = moving;
    if (moving) requestAnimationFrame(look);
  };
  const wake = () => {
    if (!running) running = true, requestAnimationFrame(look);
  };
  const hero = host.parentElement;
  hero.addEventListener('pointermove', (e) => {
    if (calm.matches) return;
    target = { x: e.pageX, y: e.pageY };
    wake();
  });
  hero.addEventListener('pointerleave', () => {
    target = null;
    wake();
  });
  new ResizeObserver(measure).observe(hero);
  document.fonts.ready.then(measure);

  svg.addEventListener('click', (e) => {
    const el = e.target.closest('[data-head]');
    if (!el) return;
    el.dataset.head = (+el.dataset.head + 1) % MOODS.length;
    el.querySelector('[data-face]').innerHTML = mood(+el.dataset.head, colors);
    if (!calm.matches) el.firstElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-26px) scale(.96,1.06)', offset: 0.35 }, { transform: 'scale(1.05,.95)', offset: 0.75 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
  });
}
