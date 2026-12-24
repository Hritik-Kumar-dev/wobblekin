import './fonts.ts';
import './visits.ts';
import './style.css';
import './home.css';
import { sections } from '../sections/index.ts';
import type { StyleId } from '../lib/index.ts';
import { mountTile } from './card.ts';
import { alive, art, startLife } from './life.ts';
import { $ } from './ui.ts';

startLife();

/** A live section laid out for a window `width` pixels wide, a creature, or a few drawings in one style. */
type Tile = { section: string; width: number } | { creature: string; name: string } | { drawings: string[]; style: StyleId };
const TILES: Tile[] = [
  { section: 'hero-stickers', width: 1300 }, { section: 'pricing-sizes', width: 1440 },
  { drawings: ['fox', 'robot', 'monster'], style: 'doodle' }, { creature: 'dragon', name: 'Dragon' },
  { section: 'hero-ride', width: 1300 }, { section: 'footer-sit', width: 1240 },
  { section: 'lost-404', width: 1100 }, { drawings: ['penguin', 'giraffe', 'octopus'], style: 'crayon' },
];
for (const t of TILES) {
  const link = document.createElement('a');
  link.className = 'tile';
  const inside = document.createElement('span');
  if ('section' in t) {
    const def = sections.find((s) => s.id === t.section)!;
    link.href = `sections.html#${t.section}`;
    link.setAttribute('aria-label', def.name);
    inside.inert = true;
    mountTile(inside, def, t.width);
  } else if ('creature' in t) {
    link.href = `creatures.html#${t.creature}`;
    link.setAttribute('aria-label', `${t.name} in 3D`);
    inside.innerHTML = `<img src="creatures/${t.creature}.webp" alt="">`;
  } else {
    link.href = `art.html?style=${t.style}`;
    link.setAttribute('aria-label', 'Drawings');
    inside.className = 'drawing';
    inside.innerHTML = t.drawings.map((id) => art(id, { style: t.style, crop: true })).join('');
    alive(inside);
  }
  link.append(inside);
  $('wall').append(link);
}
