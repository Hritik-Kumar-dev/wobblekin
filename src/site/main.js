import './fonts.js';
import './style.css';
import { STYLES, characters, draw } from '../lib/index.js';
import { head } from '../lib/crowd.js';
import { sections } from '../sections/index.js';
import { castState, hasCharacter, setStyle, show, startCast, whenCastChanges } from './cast.js';
import { startCrowd } from './crowd.js';
import { hasSection, openStudio, startShelf, startStudio, studioId, whenStudioChanges } from './sections.js';
import { $ } from './ui.js';

$('logo-face').innerHTML = head();
$('pitch').textContent = `${sections.length} heroes, headers, footers and more with hand-drawn characters already in them. Change the colours, swap the cast, copy the code.`;
$('end-row').innerHTML = ['maker', 'cat', 'ghost', 'explorer', 'robot', 'duck', 'thinker']
  .map((id) => `<div style="flex:${characters.find((c) => c.id === id).size > 200 ? 2 : 1}">${draw(id, { style: 'sticker', crop: true, decorative: true })}</div>`).join('');

startCrowd();
startShelf();
startStudio();
startCast();

// Links: #section/hero-pile, #character/fox?style=crayon
let ready = false;
function remember() {
  if (!ready) return;
  const { id, style } = castState();
  const look = style === 'doodle' ? '' : `?style=${style}`;
  const hash = studioId() ? `#section/${studioId()}` : id ? `#character/${id}${look}` : look ? `#characters${look}` : '';
  history.replaceState(null, '', hash || location.pathname + location.search);
}
function recall() {
  const [path, query] = location.hash.slice(1).split('?');
  const [kind, id] = path.split('/');
  const style = new URLSearchParams(query).get('style');
  if (kind.startsWith('character') || !ready) setStyle(style && Object.hasOwn(STYLES, style) ? style : castState().style);
  if (kind === 'section' && hasSection(id)) openStudio(id);
  if (kind === 'character' && hasCharacter(id)) show(id);
  if (kind === 'characters' && query) $('characters').scrollIntoView();
}
whenStudioChanges(remember);
whenCastChanges(remember);
recall();
ready = true;
addEventListener('hashchange', recall);
