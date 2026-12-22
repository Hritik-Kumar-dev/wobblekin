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
import { startScene } from './scene.ts';
import { tint } from './tints.ts';
import { $, choices, copy } from './ui.ts';

const counts: Record<string, number> = { art: characters.length, types: TYPES.length, styles: styleList.length, sections: sections.length };
for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) el.textContent = String(counts[el.dataset.count!]);
const nameOf = (id: string) => characters.find((c) => c.id === id)!.name;

startScene();

/* ── The panel: a drawing, a style, a format ── */

const PICKS = ['explorer', 'reader', 'runner', 'fox', 'rocket'];
const safe = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** The first lines, coloured in. The copy button always copies all of it. */
const peek = (code: string) => safe(code.split('\n').slice(0, 24).map((l) => (l.length > 110 ? `${l.slice(0, 110)}…` : l)).join('\n'))
  .replace(/("[^"\n]*["…]|'[^'\n]*')|(&lt;\/?[\w.]+|\/?>)|\b(import|type|from|export|function|return)\b/g, (m, text?: string, tag?: string) => `<i class="${text ? 'c-text' : tag ? 'c-tag' : 'c-word'}">${m}</i>`);
const now: { id: string; style: StyleId; format: FormatId } = { id: PICKS[0], style: 'flat', format: 'react' };
const show = () => {
  $('try-art').innerHTML = draw(now.id, { style: now.style, crop: true });
  const { label, make } = FORMATS[now.format];
  $('try-copy').textContent = `Copy ${label}`;
  $('try-text').innerHTML = peek(make(draw(now.id, { style: now.style }), now.id));
  $('try-text').scrollTop = 0;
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
for (const id of ['try-styles', 'scene-styles']) {
  const strip = $(id);
  const chosen = strip.querySelector<HTMLElement>('[aria-pressed=true]')!;
  strip.scrollLeft = chosen.offsetLeft - strip.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
}
$('try-copy').addEventListener('click', () => {
  const { label, make } = FORMATS[now.format];
  copy(make(draw(now.id, { style: now.style }), now.id), `Copied ${nameOf(now.id)} as ${label}`);
});

/* ── Sections ── */

for (const id of ['hero-garden', 'hero-thinker', 'hero-ride', 'footer-sea', 'pricing-sizes']) {
  const def = sections.find((s) => s.id === id)!;
  const card = document.createElement('a');
  card.className = 'card-open';
  card.href = `sections.html#${id}`;
  card.innerHTML = `<span class="view" inert></span><span class="card-row"><b>${def.name}</b><span>${def.kind}</span></span>`;
  $('home-sections').append(card);
  // the large one is as tall as the two beside it
  mountView(card.firstElementChild as HTMLElement, def, { 'hero-garden': 904, 'footer-sea': 900, 'pricing-sizes': 900 }[id]);
}

/* ── Styles and types ── */

const STYLE_HUES = [85, 45, 30, 60, 270, 350, 190, 100, 145, 120];
$('home-styles').innerHTML = styleList.map(([s, label], i) => `<a href="art.html?style=${s}" style="--tint:oklch(95.5% 0.032 ${STYLE_HUES[i]})">${draw('cyclist', { style: s, decorative: true })}${label}</a>`).join('');

const FACE: Record<string, string> = {
  Animals: 'red-panda', Birds: 'flamingo', Bugs: 'bee', 'Sea life': 'octopus', Plants: 'cactus', Food: 'burger', Characters: 'robot', Monsters: 'monster', People: 'reader',
  Faces: 'starstruck', Hands: 'heart-hands', Places: 'castle', Vehicles: 'bus', 'Weather and sky': 'sun', Objects: 'camera', Scenes: 'scene-camp', Marks: 'sparkles',
};
$('home-types').innerHTML = ['People', ...TYPES.filter((t) => t !== 'People')].map((type) => `<a href="art.html?type=${encodeURIComponent(type)}"><span class="box" style="background:${tint(type)}">${draw(FACE[type], { style: 'doodle', crop: true, decorative: true })}</span><b>${type}<i>${characters.filter((c) => c.group === type).length}</i></b></a>`).join('')
    + `<a href="art.html"><span class="box all">${['cat', 'toucan', 'boba', 'ghost'].map((id) => draw(id, { style: 'doodle', crop: true, decorative: true })).join('')}</span><b>Everything<i>${characters.length}</i></b></a>`;

startBuilder();

$('close-row').innerHTML = ['wizard', 'flamingo', 'robot', 'reader', 'cactus', 'monster', 'penguin', 'astronaut', 'fox', 'burger', 'pirate']
  .map((id) => `<span>${draw(id, { style: 'flat', crop: true, decorative: true })}</span>`).join('');
