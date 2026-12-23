import { build, defineConfig } from 'vite';
import type { Plugin } from 'vite';

const BEASTS: Record<string, string> = { phoenix: 'birds', quetzal: 'birds', dragon: 'scaled', goldfish: 'scaled', snake: 'scaled', lion: 'cats', tiger: 'cats' };
const at = (path: string) => JSON.stringify(new URL(`src/lib/${path}`, import.meta.url).pathname);

/** `virtual:engine/solid` and `virtual:engine/phoenix` are small scripts as text, for the copy buttons. */
function engines(): Plugin {
  const made = new Map<string, Promise<{ code: string; from: string[] }>>();
  const make = async (id: string) => {
    const source = id === 'solid' ? `export { show } from ${at('solid/alone.ts')};` : `
      import { ${id} } from ${at(`beasts/kinds/${BEASTS[id]}.ts`)};
      import { stage } from ${at('beasts/theatre.ts')};
      export const show = (canvas, options) => { const s = stage(canvas, options); s?.show(${id}, options.coat); return s; };`;
    const out = await build({
      configFile: false, logLevel: 'silent',
      plugins: [{ name: 'entry', resolveId: (k) => (k.endsWith('virtual-entry') ? '\0entry.ts' : undefined), load: (k) => (k === '\0entry.ts' ? source : undefined) }],
      build: { write: false, minify: true, target: 'es2022', lib: { entry: 'virtual-entry', formats: ['iife'], name: 'Wobblekin' } },
    });
    const chunk = [out].flat().flatMap((o) => ('output' in o ? o.output : [])).find((o) => o.type === 'chunk')!;
    // shaders need neither their notes nor their indents
    const code = chunk.code.replace(/[ \t]*\/\/ [^\n`]*(?=\n)/g, '').replace(/\n\s+/g, '\n');
    return { code, from: chunk.moduleIds.filter((m) => m.startsWith('/')) };
  };
  return {
    name: 'engines',
    resolveId: (id) => (id.startsWith('virtual:engine/') ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith('\0virtual:engine/')) return;
      const key = id.split('/')[1];
      if (!made.has(key) || this.meta.watchMode) made.set(key, make(key));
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
