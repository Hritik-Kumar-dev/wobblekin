import './fonts.ts';
import './visits.ts';
import './style.css';
import './home.css';
import { sections } from '../sections/index.ts';
import { STYLES } from '../lib/index.ts';
import { mountTile } from './card.ts';
import { alive, art, startLife } from './life.ts';
import { TILES } from './tiles.ts';
import { $ } from './ui.ts';

startLife();

// The links are in the page already, in this order (scripts/pages/site.ts): this brings them to life
const links = $('wall').children;
TILES.forEach((t, i) => {
  const inside = links[i].querySelector('span')!;
  if ('section' in t) {
    inside.inert = true;
    mountTile(inside, sections.find((s) => s.id === t.section)!, t.width);
  } else if ('drawing' in t) {
    inside.className = 'drawing';
    inside.innerHTML = t.styles.map((style) => art(t.drawing, { style, crop: !STYLES[style].full })).join('');
    alive(inside);
  }
});
