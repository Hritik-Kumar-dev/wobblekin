import './fonts.ts';
import './visits.ts';
import './style.css';
import './lair.css';
import { startFind } from './find.ts';
import { BEASTS, MOVING, beastCode, lair } from './lair.ts';
import type { MovingFormat } from '../lib/moving.ts';
import { startLife } from './life.ts';
import { paintCode } from './code.ts';
import { $, choices, copy, reveal, startDock } from './ui.ts';

startLife();
startFind();
startDock();

// Links: creatures.html#dragon, or #dragon-2 for its third coat
const read = () => {
  const [id, coat = '0'] = location.hash.slice(1).split('-');
  return { id: BEASTS.some((b) => b.id === id) ? id : BEASTS[0].id, coat: Number(coat) || 0 };
};
const [scene, turns, follows] = ['scene', 'turns', 'follows'].map((id) => $<HTMLInputElement>(id));
let format: MovingFormat = 'html';
let started = false;
const pressName = choices($('list'), BEASTS.map((b) => [b.id, b.name] as const), (id) => show.pick(id));
const show = lair($('lair'), read().id, (b, coat) => {
  if (started) history.replaceState(null, '', b.id === BEASTS[0].id && !coat ? location.pathname : `#${b.id}${coat ? `-${coat}` : ''}`);
  document.title = `${b.name} in 3D: Wobblekin`;
  pressName(b.id);
  reveal();
  queueMicrotask(write);
});
if (read().coat) show.pick(read().id, read().coat);
started = true;
const kept = () => ({ coat: show.coat(), backdrop: scene.checked, drag: turns.checked, follow: Number(follows.value) });
let turn = 0;
async function write() {
  const mine = ++turn;
  $('copy').setAttribute('aria-label', `Copy ${MOVING[format]}`);
  const text = await beastCode(format, show.beast(), kept(), true);
  if (mine === turn) $('code').innerHTML = paintCode(text);
}
choices($('formats'), (Object.keys(MOVING) as MovingFormat[]).map((k) => [k, MOVING[k]] as const), (k) => {
  format = k;
  void write();
})(format);
for (const el of [scene, turns, follows]) el.addEventListener('input', () => {
  const { backdrop, drag, follow } = kept();
  show.stage()?.set({ backdrop, drag, follow });
  $('lair').toggleAttribute('data-bare', !backdrop);
  void write();
});
$('copy').addEventListener('click', async () => copy(await beastCode(format, show.beast(), kept()), `Copied the ${show.beast().name.toLowerCase()} as ${MOVING[format]}`));
addEventListener('hashchange', () => show.pick(read().id, read().coat));
