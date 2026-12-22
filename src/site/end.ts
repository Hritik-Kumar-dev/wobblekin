import { draw } from '../lib/index.ts';
import { $ } from './ui.ts';

/** The curtain call: a line of drawings standing on the big name. */
export function startEnd() {
  $('end-row').innerHTML = ['cat', 'robot', 'flamingo', 'monster', 'toast', 'penguin', 'ghost', 'cactus', 'fox', 'dinosaur']
    .map((id) => `<span>${draw(id, { style: 'sticker', crop: true, decorative: true })}</span>`).join('');
}
