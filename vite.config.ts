import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { engine } from './scripts/engine.ts';

/** `virtual:engine/solid` and `virtual:engine/phoenix` are small scripts as text, for the copy buttons. */
function engines(): Plugin {
  const made = new Map<string, ReturnType<typeof engine>>();
  return {
    name: 'engines',
    resolveId: (id) => (id.startsWith('virtual:engine/') ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith('\0virtual:engine/')) return;
      const key = id.split('/')[1];
      if (!made.has(key) || this.meta.watchMode) made.set(key, engine(key));
      const { code, from } = await made.get(key)!;
      for (const file of from) this.addWatchFile(file); // made again when its source changes
      return `export default ${JSON.stringify(code)}`;
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [engines()],
  build: { rolldownOptions: { input: ['index.html', 'art.html', 'creatures.html', 'sections.html'] } },
});
