# Wobblekin

A library of hand-drawn SVG art and illustrated page sections to copy into your website.

- **Art:** 324 drawings in 20 types (animals, birds, food, monsters, people, places and more). Every one comes in ten styles, from doodle and crayon to pixel. Copy as SVG, React, Vue or CSS.
- **Wide scenes:** 13 large drawings made for heroes, page sections and footers. Their background is empty and the ground runs off both sides, so they fill the full width on any colour.
- **On a page:** every drawing can be seen in place as a hero, section, banner, footer, 404 page, sign-up page, empty screen, launch page or notice, and that section copied.
- **Sections:** 38 heroes, headers, footers, calls to action, features, pricing tables, app screens and page moments such as 404 and sign-up. Change the colours, swap the characters, then copy as HTML or React.
- **Page builder:** pick a header, hero, middle, call to action and footer, and copy the whole page.

    npm install
    npm run dev      # the website
    npm test
    npm run typecheck
    npm run build    # static site in dist/
    npm run export   # every drawing in svg/, every section in sections/

Sections are plain HTML and nested CSS, scoped to one class, with no scripts. Their typefaces load from Google Fonts. Company names and prices in them are made up: replace them with your own.

## How it works

It is strict TypeScript with no framework. React code is copied as TSX.

- `src/lib/art/`, `src/lib/characters.ts`: each drawing is one short function that places shapes and lines. `pen.ts` lists the instructions.
- `src/lib/art/wide.ts`: the wide scenes, which stand other drawings on a 1200-wide artboard.
- `src/lib/styles.ts`: each art style turns those shapes into SVG, so every drawing comes in every style.
- `src/lib/crowd.ts`: the crowd of fluffy faces.
- `src/sections/`: each section is a palette, a cast and two functions, `css` and `html`.
- `src/sections/spots.ts`: the sections that take any one drawing.
- `src/site/`: the website. `index.html`, `art.html` and `sections.html` are its three pages.

```ts
import { draw } from './src/lib/index.ts';
import { build, toHtml, toReact } from './src/sections/index.ts';

draw('fox', { style: 'crayon', seed: 7, colors: { '#ff9a45': '#22aa66' } });
toReact(build('hero-ride', { cast: ['cyclist', 'fox'], style: 'pencil', palette: { accent: '#e0246f' } }));
```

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
