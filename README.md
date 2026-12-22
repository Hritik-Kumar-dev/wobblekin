# Wobblekin

Illustrated page sections to copy and paste: heroes, headers, footers, calls to action, features, pricing, questions and app screens, with hand-drawn characters already in them.

Open a section in the gallery to change its colours, swap its characters, redraw it in another art style and check it on a phone. Then copy it as HTML or React. The characters are also available on their own as SVG, React, Vue or CSS.

    npm install
    npm run dev      # the gallery
    npm test
    npm run build    # static site in dist/
    npm run export   # every drawing in svg/, every section in sections/

Sections are plain HTML and nested CSS, scoped to one class, with no scripts. Their typefaces load from Google Fonts. Company names and prices in them are made up: replace them with your own.

## How it works

- `src/lib/characters.js`, `people.js`, `objects.js`: each drawing is one short function that places shapes and lines (`pen.js` lists the instructions).
- `src/lib/styles.js`: each art style turns those shapes into SVG, so every drawing comes in every style.
- `src/lib/crowd.js`: the crowd of fluffy faces.
- `src/sections/`: each section is a palette, a cast and two functions, `css` and `html`.
- `src/site/`: the gallery.

```js
import { draw } from './src/lib/index.js';
import { build, toHtml, toReact } from './src/sections/index.js';

draw('fox', { style: 'crayon', seed: 7, colors: { '#ff9a45': '#22aa66' } });
toReact(build('hero-ride', { cast: ['cyclist', 'fox'], style: 'pencil', palette: { accent: '#e0246f' } }));
```

## Add a section

```js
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
