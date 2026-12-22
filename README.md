# Wobblekin

Wobbly little SVG characters you can copy into any project: animals, birds, funny faces, cartoon characters, sea life and food. Every character comes in seven styles: doodle, crayon, line, linocut, sticker, candy and pixel.

    npm install
    npm run dev      # the gallery
    npm test
    npm run build    # static site in dist/
    npm run export   # every character in every style, as files in svg/

In the gallery you can recolour a character, change its line weight, draw it again for a unique version, make it wiggle, then copy it as SVG, React, Vue or CSS, or download SVG or PNG.

## How it works

A character is one short function in `src/lib/characters.js` that places shapes and lines. Each style in `src/lib/styles.js` is a function that turns those marks into SVG. So a new character gets every style, and a new style gets every character.

```js
import { draw, characters } from './src/lib/index.js';

draw('fox');
draw('fox', { style: 'crayon', seed: 7, colors: { '#ff9a45': '#22aa66' }, wiggle: true });
```

## Add a character

```js
add('Animals', 'blob', 'Blob', 'round simple', (p) => {
  p.o(100, 100, 70, 60, C.teal);  // oval: x, y, radius x, radius y, fill
  p.b('80,50 100,10! 120,50', C.yellow); // smooth shape through points, ! makes a corner
  p.eyes(100, 90, 22, 7);
  p.smile(100, 105);
});
```

Coordinates are loose; drawings are scaled to fit. The other instructions are in `src/lib/pen.js`.
