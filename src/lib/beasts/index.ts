import { phoenix, quetzal } from './kinds/birds.ts';
import { dragon, goldfish, snake } from './kinds/scaled.ts';
import { lion, tiger } from './kinds/cats.ts';

export { stage } from './theatre.ts';
export type { Stage, StageOptions } from './theatre.ts';
export type { Beast } from './beast.ts';
export const BEASTS = [phoenix, quetzal, dragon, goldfish, snake, lion, tiger];
