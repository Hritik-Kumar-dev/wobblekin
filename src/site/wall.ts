import { STYLES, characters, draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { $, whenNear } from './ui.ts';

/* type: [three drawings (the middle one stands in front), ground, second ground, second style] */
const WALL: [type: string, cast: string[], ground: string, other: string, style: StyleId][] = [
  ['Animals', ['giraffe', 'red-panda', 'fox', 'elephant', 'frog'], '#ffd23f', '#ff9f6b', 'crayon'],
  ['Birds', ['owl', 'flamingo', 'toucan'], '#8fdcff', '#ffe3ee', 'line'],
  ['Bugs', ['ladybug', 'bee', 'butterfly'], '#b7e36b', '#17131f', 'sticker'],
  ['Sea life', ['jellyfish', 'octopus', 'shark'], '#2f6bf0', '#7fe3e0', 'pixel'],
  ['Plants', ['mushroom', 'cactus', 'sunflower'], '#ffc2d6', '#fff0b8', 'crayon'],
  ['Food', ['boba', 'burger', 'strawberry'], '#ff6a4d', '#d6f5e6', 'candy'],
  ['Faces', ['nerd', 'starstruck', 'zany'], '#c3b2ff', '#ffffff', 'bitmap'],
  ['Monsters', ['slime', 'monster', 'dragon'], '#ff9a3d', '#1d1a4b', 'pixel'],
  ['People', ['stargazer', 'thinker', 'cyclist'], '#a8ecd0', '#ffc68c', 'flat'],
  ['Characters', ['wizard', 'robot', 'pirate', 'mermaid', 'knight'], '#ff86b3', '#f1efe9', 'pencil'],
  ['Hands', ['peace', 'heart-hands', 'thumbs-up'], '#ffe58a', '#ff6a4d', 'lino'],
  ['Places', ['lighthouse', 'castle', 'house'], '#4bbf73', '#ffc68c', 'flat'],
  ['Vehicles', ['rocket', 'bus', 'balloon'], '#8fdcff', '#c3b2ff', 'candy'],
  ['Weather and sky', ['storm', 'sun', 'moon'], '#4b3fc4', '#ffd6e2', 'line'],
  ['Scenes', ['scene-space', 'scene-beach', 'scene-camp'], '#ffd23f', '#ff86b3', 'sticker'],
  ['Objects', ['camera', 'gamepad', 'gift'], '#ffb3a0', '#d9ff5c', 'bitmap'],
  ['Marks', ['arrow-curl', 'sparkles', 'burst'], '#ffffff', '#17131f', 'sticker'],
];
const DARK = new Set(['#2f6bf0', '#4b3fc4', '#17131f', '#1d1a4b']);

export function startWall() {
  $('wall').replaceChildren(...WALL.map(([type, cast, ground, other, style]) => {
    const tile = document.createElement('a');
    const count = characters.filter((c) => c.group === type).length;
    tile.className = 'tile';
    tile.href = `art.html?type=${encodeURIComponent(type)}`;
    if (cast.length === 5 || type === 'Scenes') tile.classList.add('wide');
    const side = (cls: 'front' | 'back', bg: string, s: StyleId) => {
      const el = document.createElement('span');
      el.className = `side ${cls}`;
      el.style.cssText = `background:${bg};color:${DARK.has(bg) ? '#ffffff' : '#17131f'}`;
      const label = `<span class="tile-name">${type}</span><span class="tile-count">${cls === 'front' ? `${count} drawings` : `in ${STYLES[s].label.toLowerCase()}`}</span>`;
      el.innerHTML = `<span class="tile-text">${label}</span><span class="tile-art"></span>`;
      if (cls === 'back') el.setAttribute('aria-hidden', 'true');
      const ink = type === 'Marks' && DARK.has(bg) ? '#ffffff' : undefined;
      const art = el.querySelector('.tile-art')!;
      const fill = () => {
        if (!art.childElementCount) art.innerHTML = cast.map((id) => `<span>${draw(id, { style: s, crop: true, decorative: true, ink })}</span>`).join('');
      };
      return { el, fill };
    };
    const [front, back] = [side('front', ground, 'doodle'), side('back', other, style)];
    tile.append(front.el, back.el);
    whenNear(tile, front.fill);
    // the other style opens from wherever the pointer came in
    tile.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      back.fill();
      const box = tile.getBoundingClientRect();
      tile.style.setProperty('--x', `${e.clientX - box.left}px`);
      tile.style.setProperty('--y', `${e.clientY - box.top}px`);
      back.el.getBoundingClientRect(); // settle the origin before the circle opens
      tile.classList.add('on');
    });
    tile.addEventListener('pointerleave', () => tile.classList.remove('on'));
    return tile;
  }));
}
