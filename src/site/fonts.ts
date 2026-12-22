import dela from '@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2?url';
import onest from '@fontsource-variable/onest/files/onest-latin-wght-normal.woff2?url';
import familjen from '@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2?url';
import pixel from '@fontsource-variable/pixelify-sans/files/pixelify-sans-latin-wght-normal.woff2?url';
import rozha from '@fontsource/rozha-one/files/rozha-one-latin-400-normal.woff2?url';
import bagel from '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2?url';
import capra from '@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2?url';

/** The section fonts, self-hosted, for the site and for every preview frame. */
export const faces = [
  ['Onest', onest, '100 900'], ['Familjen Grotesk', familjen, '400 700'], ['Pixelify Sans', pixel, '400 700'],
  ['Rozha One', rozha, '400'], ['Bagel Fat One', bagel, '400'], ['Caprasimo', capra, '400'],
].map(([name, url, weight]) => `@font-face{font-family:'${name}';src:url('${new URL(url, location.href).href}') format('woff2');font-weight:${weight};font-display:swap}`).join('\n');

const display = `@font-face{font-family:'Dela Gothic One';src:url('${new URL(dela, location.href).href}') format('woff2');font-weight:400;font-display:swap}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: `${display}\n${faces}` }));
