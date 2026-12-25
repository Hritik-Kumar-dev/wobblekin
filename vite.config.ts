import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import { engine } from './scripts/engine.ts';

/** `virtual:engine/solid` and `virtual:engine/phoenix` are small scripts as text, for the copy buttons. */
const made = new Map<string, ReturnType<typeof engine>>();
function engines(): Plugin {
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

type Pages = typeof import('./scripts/pages/site.ts');
const code = async (id: string) => {
  if (!made.has(id)) made.set(id, engine(id));
  return (await made.get(id)!).code;
};
const TEMPLATES = { page: 'src/site/page.html', preview: 'src/site/preview.html' };
/** Writes the pages of scripts/pages/site.ts beside the ones that are HTML files here, and serves them in development. */
function pages(): Plugin {
  // loaded by hand: an import would make every section part of this file, and restart the server at each change
  let load = async () => (await import(String(new URL('./scripts/pages/site.ts', import.meta.url)))) as Pages;
  const made = new WeakMap<Pages, ReturnType<Pages['makeSite']>>();
  const site = async (from: Pages) => made.get(from) ?? made.set(from, from.makeSite(code)).get(from)!;
  return {
    name: 'pages',
    enforce: 'post',
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { path }) {
        const from = await load();
        return path.slice(1) in from.APPS ? from.appHead(path.slice(1), html) : undefined;
      },
    },
    configureServer(server) {
      load = async () => (await server.ssrLoadModule('/scripts/pages/site.ts')) as Pages;
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '/').split('?')[0];
        if (!/^\/(components|illustrations|3d-creatures|preview|code|svg)\/|^\/(robots\.txt|sitemap\.xml|llms\.txt|404\.html)$/.test(path)) return next();
        try {
          const from = await load();
          const all = await site(from);
          const page = all.pages.find((p) => p.path === path);
          const preview = all.previews.get(path);
          const template = (name: keyof typeof TEMPLATES) => readFileSync(new URL(TEMPLATES[name], import.meta.url), 'utf8');
          const html = page ? from.fillPage(template('page'), page) : preview && from.fillPreview(template('preview'), preview);
          const file = all.files.get(path);
          if (html === undefined && file === undefined) return next();
          res.setHeader('Content-Type', html !== undefined ? 'text/html' : path.endsWith('.svg') ? 'image/svg+xml' : path.endsWith('.xml') ? 'text/xml' : 'text/plain; charset=utf-8');
          res.end(html === undefined ? file : await server.transformIndexHtml(path, html));
        } catch (e) {
          next(e);
        }
      });
    },
    async generateBundle(_, bundle) {
      const from = await load();
      const all = await site(from);
      const template = (name: keyof typeof TEMPLATES) => {
        const out = bundle[TEMPLATES[name]];
        if (out?.type !== 'asset') throw new Error(`${TEMPLATES[name]} was not built`);
        delete bundle[TEMPLATES[name]];
        // these pages live in folders, so their files are found from the top
        return String(out.source).replace(/"(?:\.\.?\/)+(assets\/|favicon)/g, '"/$1');
      };
      const [page, preview] = [template('page'), template('preview')];
      const emit = (path: string, source: string) => this.emitFile({ type: 'asset', fileName: path.slice(1), source });
      for (const p of all.pages) emit(`${p.path}index.html`, from.fillPage(page, p));
      for (const [path, p] of all.previews) emit(path, from.fillPreview(preview, p));
      for (const [path, text] of all.files) emit(path, text);
    },
  };
}

export default defineConfig({
  base: './',
  appType: 'mpa',
  plugins: [engines(), pages()],
  build: { rolldownOptions: { input: ['index.html', 'art.html', 'creatures.html', 'sections.html', ...Object.values(TEMPLATES)] } },
});
