import { unpack } from './pack.ts';
import type { Packed } from './pack.ts';
import { mount } from './stage.ts';
import type { SolidOptions } from './stage.ts';

/** The engine as it is copied into other websites, without the library of drawings. */
export const show = (canvas: HTMLCanvasElement, { art, ...options }: Omit<SolidOptions, 'art'> & { art: Packed }) => mount(canvas, { ...options, art: unpack(art) });
