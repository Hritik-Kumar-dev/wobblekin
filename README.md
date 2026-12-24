# Wobblekin

A library of page sections, hand-drawn SVG art and live 3D creatures to copy into your website.

- **Premium sections:** 19 sections, each with an art direction of its own: a banknote with a live lion cut in engraved lines, pricing printed on three notes, a watch movement with real gear ratios, a device that comes apart in layers, a phoenix printed in two inks, a goldfish that swims through the title, drawn landscapes with depth on scroll. Four have a live creature in them. Every one takes any palette, and switches, tabs and menus work without a script.
- **Playful sections:** 38 heroes, headers, footers, calls to action, features, pricing tables, app screens and page moments such as 404 and sign-up, with characters you can swap.
- **Page builder:** pick a header, hero, features, pricing or quotes, call to action and footer, and copy the whole page. Change the colours of any section or page, then copy as HTML or React.
- **Art:** 354 drawings in 20 types (animals, birds, food, monsters, people, places and more). Every one comes in ten styles, from doodle and crayon to pixel. Copy as SVG, React, Vue or CSS.
- **In 3D:** every drawing also comes in eight 3D styles: clay, comic, toy, plush, balloon, paper, voxel and sketch. They turn towards the pointer, spin when dragged and jump when clicked. Copy as HTML, React or Vue.
- **Creatures:** a phoenix, a long-tailed bird, a dragon, a goldfish, a snake, a lion and a tiger, each with bones, fur, feathers or scales, three coats and something to do when clicked. Copy as HTML, React or Vue, with the scene behind them or without.
- **Wide scenes:** 43 large drawings (14 heroes, 14 sections, 15 footers) made for heroes, page sections and footers. Their background is empty and the ground runs off both sides, so they fill the full width on any colour.
- **On a page:** every drawing can be seen in place as a hero, section, banner, footer, 404 page, sign-up page, empty screen, launch page or notice, and that section copied.
- **Motion:** every drawing moves. Tails wag, wings beat, wheels turn, eyes blink. It is CSS inside the SVG, needs no script, and stops for people who ask their device for less motion. Pick another motion, or a still picture, before you copy.

    npm install
    npm run dev      # the website
    npm test
    npm run typecheck
    npm run build    # static site in dist/
    npm run export   # every drawing in svg/, every section in sections/

Sections are plain HTML and nested CSS, scoped to one class, with no scripts. The hero with the dragon is the exception: its engine (81 KB) travels with the copy. `build(id, { motion: false })` leaves the animation out. Their typefaces load from Google Fonts. Company names and prices in them are made up: replace them with your own.

## Launch video

[![Watch the Wobblekin launch video](docs/launch.jpg)](docs/launch.mp4)

Click the picture to watch (86 seconds, with sound).

## How it works

It is strict TypeScript with no framework. React code is copied as TSX.

- `src/lib/art/`, `src/lib/characters.ts`: each drawing is one short function that places shapes and lines. `pen.ts` lists the instructions.
- `src/lib/art/heroes.ts`, `bands.ts`, `footers.ts`: the wide scenes, which stand other drawings on a 1200-wide artboard. `wide.ts` holds the pieces they share.
- `src/lib/styles.ts`: each art style turns those shapes into SVG, so every drawing comes in every style.
- `src/lib/motion.ts`: the motions, and which drawing uses which. `p.move('wag', x, y, () => ...)` in a drawing makes everything inside it one moving part that turns around x, y.
- `src/lib/crowd.ts`: the crowd of fluffy faces.
- `src/sections/`: each section is a palette, a cast and two functions, `css` and `html`.
- `src/sections/fine/`: the premium sections. `parts.ts` holds their shared type scale, button and icons, and `land.ts` makes the mountain landscapes from a word and four colours, `engrave.ts` cuts the rosettes and borders of the banknotes, and `portraits.ts` holds engraved frames of the creatures.
- `src/sections/spots.ts`: the sections that take any one drawing.
- `src/lib/solid/`: drawings in 3D. `swell.ts` gives an outline a round body, `model.ts` stacks the bodies in the order they were drawn, `looks.ts` holds the eight styles and `stage.ts` draws them all with one hidden WebGL canvas.
- `src/lib/beasts/`: the creatures. `sculpt.ts` holds the modelling tools (clay, tubes, feathers, fins), `kinds/` the seven animals, `theatre.ts` the bones, light, fire and glow. There are no model files: each animal is code, built in small steps between frames so that the page keeps answering.
- `src/lib/moving.ts` and `scripts/engine.ts`: the code that is copied for anything 3D, with its engine (41 KB for a drawing, 65 to 80 KB for a creature) inside.
- `src/site/`: the website. `index.html`, `art.html`, `creatures.html` and `sections.html` are its four pages. `life.ts` holds what responds to the visitor: eyes that follow the pointer, figures to poke, and the pause button. `style.css` holds the shell that the three component pages share: a list on the left, a canvas, and a dock with copy, code and options. `find.ts` is the search box (Ctrl K) on every page.

```ts
import { draw } from './src/lib/index.ts';
import { build, toHtml, toReact } from './src/sections/index.ts';

draw('fox', { style: 'crayon', seed: 7, colors: { '#ff9a45': '#22aa66' } });
draw('fox', { motion: 'hop' }); // or false for a still picture
toReact(build('hero-ride', { cast: ['cyclist', 'fox'], style: 'pencil', palette: { accent: '#e0246f' } }));
```

```ts
import { mount, solidArt } from './src/lib/solid/index.ts';
import { BEASTS, stage } from './src/lib/beasts/index.ts';

mount(canvas, { art: solidArt('fox'), look: 'clay' }); // give each canvas a size in CSS
stage(canvas, { backdrop: false })?.show(BEASTS[0]);
```

Add `print: 'lines'` to cut a creature in engraved lines, or `print: 'dots'` to print it in two inks. The inks are the canvas's own CSS `color` and `caret-color`, so they follow your theme.

## Add a section

```ts
add({
  id: 'cta-hello', kind: 'Calls to action', name: 'Hello', tags: 'simple',
  palette: { bg: '#ffffff', ink: '#17131f', accent: '#ff4f97', soft: '#ffffff' },
  style: 'doodle', cast: ['fox'], height: 500,
  css: () => `
    padding: 4rem; text-align: center;
    h2 { font-size: 4rem; }`,
  html: ({ art }) => `
    <section class="wk-cta-hello"><h2>Hello</h2>${art(0)}</section>`,
});
```
