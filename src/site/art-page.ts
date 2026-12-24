import './fonts.ts';
import './visits.ts';
import './style.css';
import { TYPES } from '../lib/index.ts';
import { styleList } from './looks.ts';
import { solidList } from './solids.ts';
import { startFind } from './find.ts';
import { startLife } from './life.ts';
import { castState, hasCharacter, setGroup, setStyle, show, startCast, whenCastChanges } from './cast.ts';
import { $, reveal } from './ui.ts';

startLife();
startFind();
startCast();

// Links: art.html?type=Birds&style=crayon#flamingo
const query = new URLSearchParams(location.search);
const style = query.get('style');
const type = query.get('type');
// The page opens in 3D, or drawn where the browser has no WebGL
const first = document.createElement('canvas').getContext('webgl2') ? 'toy' : 'doodle';
setStyle([...styleList, ...solidList].find(([s]) => s === style)?.[0] ?? first);
setGroup(type && TYPES.includes(type) ? type : 'All');
const recall = () => {
  const id = location.hash.slice(1);
  if (hasCharacter(id)) show(id);
};
recall();
void document.fonts.ready.then(() => (reveal(), reveal($('styles')))); // names change width when the font arrives
addEventListener('hashchange', recall);
whenCastChanges(() => {
  const now = castState();
  const next = new URLSearchParams();
  if (now.group !== 'All') next.set('type', now.group);
  if (now.style !== first) next.set('style', now.style);
  history.replaceState(null, '', `${location.pathname}${next.size ? `?${next}` : ''}${now.id ? `#${now.id}` : ''}`);
});
