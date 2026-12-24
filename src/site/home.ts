import './fonts.ts';
import './visits.ts';
import './style.css';
import './home.css';
import { sections } from '../sections/index.ts';
import { STYLES } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { mountTile } from './card.ts';
import { alive, art, startLife } from './life.ts';
import { $ } from './ui.ts';

startLife();

/** A live section laid out for a window `width` pixels wide, a creature, or one drawing in a few materials. */
type Tile = { section: string; width: number } | { creature: string; name: string } | { drawing: string; styles: StyleId[] };
const TILES: Tile[] = [
  { section: 'hero-wallet', width: 1440 }, { section: 'sign-up-spot', width: 1440 },
  { section: 'cta-spot', width: 1200 }, { section: 'hero-engraved', width: 1300 },
  { creature: 'dragon', name: 'Dragon' }, { drawing: 'fox', styles: ['patch', 'tile', 'neon', 'biscuit', 'stitch', 'pin', 'glass', 'riso'] },
  { section: 'footer-horizon', width: 1440 }, { section: 'hero-rails', width: 1440 },
  { section: 'cta-typeball', width: 1440 }, { section: 'footer-noon', width: 1440 },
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
    link.href = `art.html?style=${t.styles[0]}`;
    link.setAttribute('aria-label', 'Drawings in eighteen styles');
    inside.className = 'drawing';
    inside.innerHTML = t.styles.map((style) => art(t.drawing, { style, crop: !STYLES[style].full })).join('');
    alive(inside);
  }
  link.append(inside);
  $('wall').append(link);
}
