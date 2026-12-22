import './fonts.ts';
import './style.css';
import './home.css';
import { TYPES, characters, draw } from '../lib/index.ts';
import { sections, toHtml, toReact } from '../sections/index.ts';
import { mountView } from './card.ts';
import { styleList } from './looks.ts';
import { PLACES, builtFor, mock, sectionFor } from './places.ts';
import type { PlaceId } from './places.ts';
import { $, choices, copy } from './ui.ts';
import { painted, startWorld, wideArt, worldStyle } from './world.ts';

const counts: Record<string, number> = { art: characters.length, styles: styleList.length, sections: sections.length };
for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) el.textContent = String(counts[el.dataset.count!]);
const nameOf = (id: string) => characters.find((c) => c.id === id)!.name;

startWorld();

/* ── A drawing on a page ── */

const PICKS = ['hero-big-friend', 'footer-long-cat', 'section-road', 'cyclist', 'robot', 'fox', 'octopus', 'cactus'];
const now: { place: PlaceId; id: string } = { place: 'hero', id: PICKS[0] };
const page = mock();
$('place-page').append(page.el);
const show = () => {
  page.show(now.place, now.id, worldStyle());
  $<HTMLAnchorElement>('place-edit').href = `sections.html#${sectionFor(now.place, now.id)}`;
};
const setPlace = choices($('places'), PLACES.map((p) => [p.id, `<b>${p.label}</b><span>${p.hint}</span>`] as const), (id) => {
  now.place = id;
  show();
});
const pick = choices($('place-picks'), PICKS.map((id) => [id, ''] as const), (id) => {
  now.id = id;
  show();
});
for (const b of $('place-picks').children) {
  const id = (b as HTMLElement).dataset.value!;
  b.setAttribute('aria-label', nameOf(id));
  if (characters.find((c) => c.id === id)!.tall) b.className = 'long';
}
painted($('place-picks'), (style) => {
  for (const b of $('place-picks').children) b.innerHTML = draw((b as HTMLElement).dataset.value!, { style, crop: true, decorative: true });
});
setPlace(now.place);
pick(now.id);
painted($('place-page'), show);
for (const [id, label, make] of [['place-html', 'HTML', toHtml], ['place-react', 'React', toReact]] as const) {
  $(id).addEventListener('click', () => copy(make(builtFor(now.place, now.id, worldStyle())), `Copied the section with ${nameOf(now.id)} as ${label}`));
}

for (const id of ['hero-garden', 'pricing-sizes', 'footer-sea']) {
  const def = sections.find((s) => s.id === id)!;
  const card = document.createElement('a');
  card.className = 'card-open';
  card.href = `sections.html#${id}`;
  card.innerHTML = `<span class="view" inert></span><span class="card-row"><b>${def.name}</b></span>`;
  $('home-sections').append(card);
  mountView(card.firstElementChild as HTMLElement, def, 900);
}

/* ── Underground: the wide scenes ── */

wideArt($('burrow'), 'section-burrow');
const rail = $('rail');
const GROUPS = [['Hero scenes', 'For heroes'], ['Section scenes', 'For sections'], ['Footer scenes', 'For footers']] as const;
type Group = (typeof GROUPS)[number][0];
let group: Group = 'Hero scenes';
const ends = () => {
  $<HTMLButtonElement>('rail-back').disabled = rail.scrollLeft < 8;
  $<HTMLButtonElement>('rail-on').disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
};
const fillRail = () => {
  const style = worldStyle();
  rail.innerHTML = characters.filter((c) => c.group === group).map((c) => `<a href="art.html?style=${style}#${c.id}"><span class="${c.id === 'section-burrow' ? 'full' : ''}">${draw(c.id, { style, decorative: true })}</span><b>${c.name}</b></a>`).join('');
  ends();
};
choices($('rail-groups'), GROUPS, (g) => {
  group = g;
  rail.scrollLeft = 0;
  fillRail();
})(group);
painted(rail, fillRail);
for (const by of [-1, 1]) $(by < 0 ? 'rail-back' : 'rail-on').addEventListener('click', () => rail.scrollBy({ left: by * rail.firstElementChild!.clientWidth, behavior: 'smooth' }));
rail.addEventListener('scroll', ends, { passive: true });

/* ── The sea: every type ── */

const FACE: Record<string, string> = {
  Animals: 'red-panda', Birds: 'flamingo', Bugs: 'bee', 'Sea life': 'whale', Plants: 'cactus', Food: 'burger', Characters: 'robot', Monsters: 'monster', People: 'reader',
  Faces: 'starstruck', Hands: 'heart-hands', Places: 'castle', Vehicles: 'bus', 'Weather and sky': 'sun', Objects: 'camera', Scenes: 'scene-camp', Marks: 'sparkles',
};
const types = ['People', ...TYPES.filter((t) => t !== 'People' && FACE[t])];
painted($('home-types'), (style) => {
  $('home-types').innerHTML = types.map((type) => `<a href="art.html?style=${style}&type=${encodeURIComponent(type)}">${draw(FACE[type], { style, crop: true, decorative: true })}<b>${type}</b><span>${characters.filter((c) => c.group === type).length} drawings</span></a>`).join('')
    + `<a href="art.html?style=${style}">${draw('toucan', { style, crop: true, decorative: true })}<b>Everything</b><span>${characters.length} drawings</span></a>`;
});
wideArt($('reef'), 'footer-reef');
