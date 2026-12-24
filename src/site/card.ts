import { build, liveCode } from '../sections/index.ts';
import type { Built, Section } from '../sections/index.ts';
import { frame } from './frame.ts';
import { onStill, quiet } from './life.ts';
import { whenNear } from './ui.ts';

const skeleton = '<div style="padding:7rem 5.5rem 4rem;display:grid;gap:1.25rem"><i class="bone" style="width:52%;height:4.5rem"></i><i class="bone" style="width:38%;height:4.5rem"></i><i class="bone" style="width:30%;height:1.25rem;margin-top:1rem"></i><i class="bone" style="width:26%;height:1.25rem"></i></div>';
/** A header alone looks broken, so it gets the outline of a page under it, and an awning is shown rolled down. */
export const htmlOf = (def: Section, out: Built) => out.html.replace('id="wk-awning"', 'id="wk-awning" checked') + (def.kind === 'Headers' ? skeleton : '');

const ENGINES: Record<string, () => Promise<{ default: string }>> = {
  dragon: () => import('virtual:engine/dragon'), goldfish: () => import('virtual:engine/goldfish'), lion: () => import('virtual:engine/lion'), phoenix: () => import('virtual:engine/phoenix'),
};
/** The engine that a section or page carries along, or nothing. */
export const engineOf = async (parts: Built[]) => {
  const id = parts.find((p) => p.creature)?.creature!.id;
  return id ? (await ENGINES[id]()).default : '';
};
/** What stands in for it where code is only read. */
export const engineNote = (engine: string) => (engine ? `/* the creature and its engine, ${Math.round(engine.length / 1024)} KB, are in the copy */` : '');
/** A preview with a creature in it: its canvas, which creature that is, and what holds it still. */
type Host = Window & { creature?: { hold(still: boolean): void; stop(): void }; canvas?: HTMLCanvasElement; who?: string };
const hosts = new Map<HTMLIFrameElement, boolean>();
const settle = (f: HTMLIFrameElement, still: boolean) => (f.contentWindow as Host).creature?.hold(still || quiet());
onStill(() => {
  for (const [f, still] of hosts) f.isConnected ? settle(f, still) : hosts.delete(f);
});
/** Runs in the preview what the copy runs. Call it after every change: the creature that is already up moves over to the new markup. */
export async function wake(f: HTMLIFrameElement, parts: Built[]) {
  const part = parts.find((p) => p.creature);
  if (!part) return;
  const engine = await engineOf(parts);
  const win = f.contentWindow as Host | null;
  const canvas = win?.document.querySelector<HTMLCanvasElement>(`.wk-${part.id} canvas`);
  if (!win || !canvas) return;
  const who = part.creature!.id + part.creature!.options;
  if (win.canvas && win.who === who) canvas.replaceWith(win.canvas);
  else {
    // another animal needs an engine of its own
    win.creature?.stop();
    win.canvas = canvas;
    win.who = who;
    const code = liveCode({ ...part, creature: { ...part.creature!, still: false } }, engine);
    win.document.head.append(Object.assign(win.document.createElement('script'), { textContent: `var creature = ${code}` }));
  }
  hosts.set(f, part.creature!.still);
  settle(f, part.creature!.still);
}
export const preview = (def: Section, out: Built, width: number, ready: (f: HTMLIFrameElement) => void) =>
  frame({ title: `${def.name} preview`, css: out.css, html: htmlOf(def, out), width }, (f) => {
    ready(f);
    void wake(f, [out]);
  });

/** Fill a tile of any shape with a live section, laid out for a window `width` pixels wide. */
export function mountTile(view: HTMLElement, def: Section, width: number) {
  view.style.background = def.palette.bg;
  whenNear(view, () => {
    const out = build(def.id);
    const f = frame({ title: `${def.name} preview`, css: out.css, html: out.html, width }, () => {
      const small = def.id === 'notice-spot' ? ';justify-items:center' : '';
      f.contentDocument!.body.style.cssText = `background:${def.palette.bg};min-height:100vh;display:grid;align-content:${def.kind === 'Footers' ? 'end' : 'center'}${small}`;
      f.dataset.ready = '';
      void wake(f, [out]);
    });
    const fit = () => {
      const z = view.clientWidth / width;
      f.style.scale = String(z);
      f.height = String(Math.ceil(view.clientHeight / z));
    };
    view.append(f);
    new ResizeObserver(fit).observe(view);
  });
}
