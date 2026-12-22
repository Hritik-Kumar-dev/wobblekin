import './fonts.ts';
import './style.css';
import './home.css';
import { FORMATS } from '../lib/formats.ts';
import type { FormatId } from '../lib/formats.ts';
import { TYPES, characters, draw } from '../lib/index.ts';
import type { StyleId } from '../lib/index.ts';
import { sections } from '../sections/index.ts';
import { startBuilder } from './builder.ts';
import { mountView } from './card.ts';
import { styleList } from './looks.ts';
import { $, choices, copy } from './ui.ts';

const counts: Record<string, number> = { art: characters.length, types: TYPES.length, styles: styleList.length, sections: sections.length };
for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) el.textContent = String(counts[el.dataset.count!]);
const nameOf = (id: string) => characters.find((c) => c.id === id)!.name;

/* ── The panel: a drawing, a style, a format ── */

const PICKS = ['explorer', 'maker', 'cyclist', 'fox', 'rocket'];
const now: { id: string; style: StyleId; format: FormatId } = { id: PICKS[0], style: 'flat', format: 'react' };
const show = () => {
  $('try-art').innerHTML = draw(now.id, { style: now.style, crop: true });
  $('try-copy').textContent = `Copy ${FORMATS[now.format].label}`;
};
const setPick = choices($('try-picks'), PICKS.map((id) => [id, draw(id, { style: 'flat', crop: true })] as const), (id) => {
  now.id = id;
  show();
});
const setStyle = choices($('try-styles'), styleList, (style) => {
  now.style = style;
  show();
});
const setFormat = choices($('try-formats'), (Object.keys(FORMATS) as FormatId[]).map((f) => [f, FORMATS[f].label] as const), (format) => {
  now.format = format;
  show();
});
setPick(now.id);
setStyle(now.style);
setFormat(now.format);
show();
// on a phone the styles scroll sideways: start with the chosen one in view
const strip = $('try-styles');
const chosen = strip.querySelector<HTMLElement>('[aria-pressed=true]')!;
strip.scrollLeft = chosen.offsetLeft - strip.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
$('try-copy').addEventListener('click', () => {
  const { label, make } = FORMATS[now.format];
  copy(make(draw(now.id, { style: now.style }), now.id), `Copied ${nameOf(now.id)} as ${label}`);
});

/* ── Sections ── */

for (const id of ['hero-thinker', 'hero-ride', 'features-bento', 'pricing-sizes']) {
  const def = sections.find((s) => s.id === id)!;
  const card = document.createElement('a');
  card.className = 'card-open';
  card.href = `sections.html#${id}`;
  card.innerHTML = `<span class="view" inert></span><span class="card-row"><b>${def.name}</b><span>${def.kind}</span></span>`;
  $('home-sections').append(card);
  mountView(card.firstElementChild as HTMLElement, def, id.startsWith('hero') ? 800 : 960);
}

/* ── Styles and types ── */

$('home-styles').innerHTML = styleList.map(([s, label]) => `<a href="art.html?style=${s}">${draw('cyclist', { style: s, decorative: true })}${label}</a>`).join('');

const FACE: Record<string, string> = {
  Animals: 'red-panda', Birds: 'flamingo', Bugs: 'bee', 'Sea life': 'octopus', Plants: 'cactus', Food: 'burger', Characters: 'robot', Monsters: 'monster', People: 'reader',
  Faces: 'starstruck', Hands: 'heart-hands', Places: 'castle', Vehicles: 'bus', 'Weather and sky': 'sun', Objects: 'camera', Scenes: 'scene-camp', Marks: 'sparkles',
};
$('home-types').innerHTML = ['People', ...TYPES.filter((t) => t !== 'People')].map((type) => `<a href="art.html?type=${encodeURIComponent(type)}"><span class="box">${draw(FACE[type], { style: 'doodle', crop: true, decorative: true })}</span><b>${type}<i>${characters.filter((c) => c.group === type).length}</i></b></a>`).join('')
    + `<a href="art.html"><span class="box all">${['cat', 'toucan', 'boba', 'ghost'].map((id) => draw(id, { style: 'doodle', crop: true, decorative: true })).join('')}</span><b>Everything<i>${characters.length}</i></b></a>`;

startBuilder();
