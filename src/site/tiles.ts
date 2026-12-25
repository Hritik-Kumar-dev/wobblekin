import type { StyleId } from '../lib/index.ts';

/** The wall on the home page: a live section laid out for a window `width` pixels wide, a creature, or one drawing in a few materials. */
export type Tile = { section: string; width: number } | { creature: string } | { drawing: string; styles: StyleId[] };
export const TILES: Tile[] = [
  { section: 'hero-wallet', width: 1440 }, { section: 'sign-up-spot', width: 1440 },
  { section: 'cta-spot', width: 1200 }, { section: 'hero-engraved', width: 1300 },
  { creature: 'dragon' }, { drawing: 'fox', styles: ['patch', 'tile', 'neon', 'biscuit', 'stitch', 'pin', 'glass', 'riso'] },
  { section: 'footer-horizon', width: 1440 }, { section: 'hero-rails', width: 1440 },
  { section: 'cta-typeball', width: 1440 }, { section: 'footer-noon', width: 1440 },
];
