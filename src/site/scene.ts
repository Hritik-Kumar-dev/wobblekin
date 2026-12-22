import { draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { $, choices } from './ui.ts';
import { styleList } from './looks.ts';

/** Sky, sun, far hill, near hill for each style. */
const GROUNDS: Record<StyleId, [sky: string, sun: string, far: string, near: string]> = {
  doodle: ['#cfe9ff', '#ffd75e', '#a9dcb4', '#6cc389'],
  crayon: ['#ffeec2', '#ffb35c', '#ffc9a3', '#f79d84'],
  line: ['#fbe9dc', '#f3c4a4', '#f6d9c5', '#eec3a8'],
  lino: ['#ffb27a', '#fff1dc', '#f58f5b', '#e5703f'],
  sticker: ['#d9d6ff', '#fff0a8', '#b7c3ff', '#8fa3f5'],
  candy: ['#ffdcea', '#fff3b8', '#ffc3da', '#f7a4c5'],
  flat: ['#bfe3f7', '#ffdf7a', '#8fcfc0', '#4fae9d'],
  pencil: ['#f0eee8', '#ffffff', '#e2dfd6', '#d2cec3'],
  pixel: ['#b8ecf5', '#fff08a', '#9be0a0', '#5fc57c'],
  bitmap: ['#e6f6a8', '#ffffff', '#cfe884', '#b5d65f'],
};

/** Placed on a stage 1312 by 520: centre, distance of the feet from the bottom, height. */
type Placed = [id: string, x: number, up: number, tall: number];
const CAST: Placed[] = [
  ['balloon', 176, 306, 158], ['plane', 900, 372, 84],
  ['pine', 764, 112, 158], ['pine', 1268, 122, 150],
  ['greeter', 128, 0, 262], ['painter', 374, 0, 286], ['dog', 512, 14, 104], ['cyclist', 640, 30, 238], ['maker', 866, 24, 218], ['cat', 976, 10, 92], ['guitarist', 1100, 18, 234], ['fox', 1240, 12, 112],
];
const FAR = 'M0 372C140 318 300 316 452 350S748 400 900 354S1190 300 1312 334V520H0Z';
const NEAR = 'M0 446C190 408 372 420 560 442S960 474 1130 440S1262 420 1312 424V520H0Z';

const CLOUDS = 'M330 132h148a27 27 0 0 0-4-54 43 43 0 0 0-80-14 33 33 0 0 0-49 26 21 21 0 0 0-15 42ZM640 176h104a20 20 0 0 0-3-40 32 32 0 0 0-59-10 24 24 0 0 0-34 18 16 16 0 0 0-8 32Z';

const cast = (style: StyleId, ink?: string) => CAST.map(([id, x, up, tall]) =>
  `<span style="left:${(x / 13.12).toFixed(2)}%;bottom:${(up / 5.2).toFixed(2)}%;height:${(tall / 5.2).toFixed(2)}%">${draw(id, { style, ink, crop: true, decorative: true })}</span>`).join('');
const back = (inside: string) => `<svg class="scene-back" viewBox="0 0 1312 520" preserveAspectRatio="none" aria-hidden="true">${inside}</svg>`;

/** The opening scene: a line drawing on one side of the divider, the chosen style on the other. */
export function startScene() {
  const stage = $('scene');
  const cut = $<HTMLInputElement>('scene-cut');
  $('scene-line').innerHTML = back(`<g fill="#fff" stroke="#14161a" stroke-width="2" vector-effect="non-scaling-stroke"><circle cx="1120" cy="150" r="58"/><path d="${CLOUDS}"/><path d="${FAR}"/><path d="${NEAR}"/></g>`) + cast('line', '#14161a');
  const paint = (style: StyleId) => {
    const [sky, sun, far, near] = GROUNDS[style];
    $('scene-colour').innerHTML = back(`<path fill="${sky}" d="M0 0H1312V520H0Z"/><circle fill="${sun}" cx="1120" cy="150" r="58"/><path fill="#fff" d="${CLOUDS}"/><path fill="${far}" d="${FAR}"/><path fill="${near}" d="${NEAR}"/>`) + cast(style);
    cut.setAttribute('aria-label', `Compare the line drawing with ${styleList.find(([s]) => s === style)![1]}`);
  };
  choices($('scene-styles'), styleList, paint)('flat');
  paint('flat');
  const move = () => stage.style.setProperty('--cut', `${cut.value}%`);
  cut.addEventListener('input', () => {
    stage.dataset.held = '';
    move();
  });
  // on narrow screens the scene is wider than its frame, so the divider has to be rescaled
  new ResizeObserver(() => stage.style.setProperty('--fit', String($('scene-line').parentElement!.clientWidth / $('scene-line').offsetWidth))).observe($('scene-line').parentElement!);
  // opens as a line drawing, then the colour slides in
  requestAnimationFrame(() => requestAnimationFrame(move));
}
