import geist from '@fontsource-variable/geist/files/geist-latin-wght-normal.woff2?url';
import news from '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2?url';
import bodoni from '@fontsource-variable/bodoni-moda/files/bodoni-moda-latin-opsz-normal.woff2?url';
import jost from '@fontsource-variable/jost/files/jost-latin-wght-normal.woff2?url';
import dela from '@fontsource/dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff2?url';
import instrument from '@fontsource-variable/instrument-sans/files/instrument-sans-latin-wdth-normal.woff2?url';
import onest from '@fontsource-variable/onest/files/onest-latin-wght-normal.woff2?url';
import familjen from '@fontsource-variable/familjen-grotesk/files/familjen-grotesk-latin-wght-normal.woff2?url';
import pixel from '@fontsource-variable/pixelify-sans/files/pixelify-sans-latin-wght-normal.woff2?url';
import rozha from '@fontsource/rozha-one/files/rozha-one-latin-400-normal.woff2?url';
import bagel from '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2?url';
import courier from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2?url';
import capra from '@fontsource/caprasimo/files/caprasimo-latin-400-normal.woff2?url';

/** The section fonts, self-hosted, for every preview frame. */
export const faces = [
  ['Geist', geist, '100 900'], ['Newsreader', news, '200 800'], ['Bodoni Moda', bodoni, '400 900'], ['Jost', jost, '100 900'], ['Dela Gothic One', dela, '400'],
  ['Onest', onest, '100 900'], ['Familjen Grotesk', familjen, '400 700'], ['Pixelify Sans', pixel, '400 700'],
  ['Rozha One', rozha, '400'], ['Bagel Fat One', bagel, '400'], ['Caprasimo', capra, '400'], ['Courier Prime', courier, '400'],
].map(([name, url, weight]) => `@font-face{font-family:'${name}';src:url('${new URL(url, location.href).href}') format('woff2');font-weight:${weight};font-display:swap}`).join('\n');

const own = `@font-face{font-family:'Instrument Sans';src:url('${new URL(instrument, location.href).href}') format('woff2');font-weight:400 700;font-stretch:75% 100%;font-display:swap}`;
document.head.append(Object.assign(document.createElement('style'), { textContent: `${own}\n${faces}` }));
