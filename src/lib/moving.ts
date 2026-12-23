import { componentName } from './formats.ts';

// Code for what needs a script: the 3D drawings and the creatures. The engine travels with the copy,
// so there is still nothing to install.

export type MovingFormat = 'html' | 'react' | 'vue';
export const MOVING: Record<MovingFormat, string> = { html: 'HTML', react: 'React', vue: 'Vue' };
export interface Moving {
  id: string;
  /** Said aloud by screen readers. */
  name: string;
  /** Height over width, and how wide it wants to be. */
  ratio: number;
  width: string;
  /** What show() is given, as code. */
  options: string;
  /** The engine: a script that leaves `Wobblekin` behind, with show(canvas, options). */
  engine: string;
}
const NOTE = 'Wobblekin, MIT licence. Follows the pointer; drag to turn it, click to set it off.';

export function moving(format: MovingFormat, { id, name, ratio, width, options, engine }: Moving): string {
  const shape = 1 / ratio;
  const aspect = String(Math.round(shape * 1000) / 1000);
  const script = engine.trim().replaceAll('</script', '<\\/script');
  if (format === 'html') return `<!-- ${NOTE} -->
<canvas id="${id}" role="img" aria-label="${name}" style="display: block; width: 100%; max-width: ${width}; aspect-ratio: ${aspect}"></canvas>
<script>
(() => {
${script}
Wobblekin.show(document.getElementById('${id}'), ${options});
})();
</script>
`;
  if (format === 'react') return `// @ts-nocheck
// ${NOTE}
'use client';
import { useEffect, useRef } from 'react';

const engine = () => {
${engine.trim()}
return Wobblekin;
};
let ready;
const options = ${options};

export default function ${componentName(id)}(props) {
  const canvas = useRef(null);
  useEffect(() => {
    ready ??= engine();
    const it = ready.show(canvas.current, options);
    return () => it?.stop();
  }, []);
  return <canvas ref={canvas} role="img" aria-label="${name}" {...props} style={{ display: 'block', width: '100%', maxWidth: '${width}', aspectRatio: ${aspect}, ...props.style }} />;
}
`;
  return `<!-- ${NOTE} -->
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';

const engine = () => {
${script}
return Wobblekin;
};
const options = ${options};
const canvas = ref(null);
let it;
onMounted(() => { it = engine().show(canvas.value, options); });
onBeforeUnmount(() => it?.stop());
</script>

<template>
  <canvas ref="canvas" role="img" aria-label="${name}" style="display: block; width: 100%; max-width: ${width}; aspect-ratio: ${aspect}"></canvas>
</template>
`;
}
