# Wobblekin

A free component library you can pick up and play with: React and HTML page sections, animated SVG illustrations and live 3D creatures. Copy the code, there is nothing to install.

**[wobblekin.hritikkumar.me](https://wobblekin.hritikkumar.me)**: [components](https://wobblekin.hritikkumar.me/components/), [illustrations](https://wobblekin.hritikkumar.me/illustrations/), [3D creatures](https://wobblekin.hritikkumar.me/3d-creatures/)

[![Six sections from the Wobblekin component library](public/shots/home.jpg)](https://wobblekin.hritikkumar.me/components/)

Looking for something in particular? [Hero sections](https://wobblekin.hritikkumar.me/components/hero-sections/), [navbars](https://wobblekin.hritikkumar.me/components/navbars/), [feature sections](https://wobblekin.hritikkumar.me/components/feature-sections/), [pricing](https://wobblekin.hritikkumar.me/components/pricing-sections/), [FAQ](https://wobblekin.hritikkumar.me/components/faq-sections/), [calls to action](https://wobblekin.hritikkumar.me/components/call-to-action-sections/), [login and sign-up](https://wobblekin.hritikkumar.me/components/login-and-sign-up-pages/), [404 pages](https://wobblekin.hritikkumar.me/components/404-pages/), [empty states](https://wobblekin.hritikkumar.me/components/empty-states/), [footers](https://wobblekin.hritikkumar.me/components/footers/).

- **Premium sections:** 19 sections, most of them one real object that you can use, drawn in code: a leather wallet you pull cards out of, a tape machine with three keys, a control room with an alarm button, a patch bay, a departure board, a filing cabinet, airmail letters with the customer on the stamp, an oak time clock you sign in with, and a shop awning that rolls down as the menu. Next to them stand a banknote with a live lion, pricing printed on three notes, a watch movement with real gear ratios, a device that comes apart in layers, a phoenix printed in two inks, a goldfish that swims through the title and drawn landscapes with depth on scroll. Four have a live creature in them. Every one takes any palette, and everything you can press works without a script.
- **Playful sections:** 38 sections, each one a toy that works without a script: a toaster that pops its character out at noon, a pop-up book, a claw machine, bubble wrap over an empty list, a sign-up page that is coloured in as you fill it in, a theatre with a rope to pull and a cookie notice that gets eaten. There are heroes, headers, footers, calls to action, features, pricing, app screens and page moments, and you can swap the characters in all of them.
- **Page builder:** pick a header, hero, features, pricing or quotes, call to action and footer, and copy the whole page. Change the colours of any section or page, then copy as HTML or React.
- **Art:** 354 drawings in 20 types (animals, birds, food, monsters, people, places and more). Every one can be drawn in ten styles, from doodle and crayon to pixel, or made in eight materials: a sewn patch, an enamel pin, an iced biscuit, a painted tile, neon, a riso print, stained glass and cross-stitch. Copy as SVG, React, Vue or CSS.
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
    npm run shots    # the pictures in public/shots/, with Chrome: add ids to take only those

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
- `src/sections/fine/`: the premium sections. `parts.ts` holds their shared type scale, button, icons and brushed metal. `engrave.ts` cuts the rosettes and borders of the banknotes, `portraits.ts` holds engraved frames of the creatures and `globe.ts` the coastlines on the radar. Leather, oak and paper are SVG noise filters, so no section needs an image file.
- `src/sections/toys/`: the playful sections, one object to a file. They run on hidden radio buttons and checkboxes, `:has()` and keyframes, and any drawing in any style can be cast in them. `parts.ts` holds what several of them share, such as the spring.
- `src/lib/solid/`: drawings in 3D. `swell.ts` gives an outline a round body, `model.ts` stacks the bodies in the order they were drawn, `looks.ts` holds the eight styles and `stage.ts` draws them all with one hidden WebGL canvas.
- `src/lib/beasts/`: the creatures. `sculpt.ts` holds the modelling tools (clay, tubes, feathers, fins), `kinds/` the seven animals, `theatre.ts` the bones, light, fire and glow. There are no model files: each animal is code, built in small steps between frames so that the page keeps answering.
- `src/lib/moving.ts` and `scripts/engine.ts`: the code that is copied for anything 3D, with its engine (41 KB for a drawing, 65 to 80 KB for a creature) inside.
- `src/site/`: the website. `index.html`, `art.html`, `creatures.html` and `sections.html` are its four pages. `life.ts` holds what responds to the visitor: eyes that follow the pointer, figures to poke, and the pause button. `style.css` holds the shell that the three component pages share: a list on the left, a canvas, and a dock with copy, code and options. `find.ts` is the search box (Ctrl K) on every page.
- `scripts/pages/`: the pages for visitors from search, one for every section, kind of section, type of drawing and creature, written as finished HTML at build time together with the site map, `robots.txt`, `llms.txt` and the 404 page. `words.ts` holds what they say: a new section, type or creature needs an entry there and a picture from `npm run shots`, and `npm test` says so when one is missing.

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
