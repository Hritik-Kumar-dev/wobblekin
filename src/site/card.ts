import { build } from '../sections/index.ts';
import type { Built, Section } from '../sections/index.ts';
import { frame } from './frame.ts';
import { whenNear } from './ui.ts';

const skeleton = '<div style="padding:7rem 5.5rem 4rem;display:grid;gap:1.25rem"><i style="width:52%;height:4.5rem"></i><i style="width:38%;height:4.5rem"></i><i style="width:30%;height:1.25rem;margin-top:1rem"></i><i style="width:26%;height:1.25rem"></i></div>';
/** A header alone looks broken, so it gets the outline of a page under it. */
export const htmlOf = (def: Section, out: Built) => out.html + (def.kind === 'Headers' ? skeleton : '');
export const preview = (def: Section, out: Built, width: number, ready: (f: HTMLIFrameElement) => void) =>
  frame({ title: `${def.name} preview`, css: out.css, html: htmlOf(def, out), width }, ready);

/** Fill a tile of any shape with a live section, laid out for a window `width` pixels wide. */
export function mountTile(view: HTMLElement, def: Section, width: number) {
  view.style.background = def.palette.bg;
  whenNear(view, () => {
    const { css, html } = build(def.id);
    const f = frame({ title: `${def.name} preview`, css, html, width }, () => {
      const small = def.id === 'notice-spot' ? ';justify-items:center' : '';
      f.contentDocument!.body.style.cssText = `background:${def.palette.bg};min-height:100vh;display:grid;align-content:${def.kind === 'Footers' ? 'end' : 'center'}${small}`;
      f.dataset.ready = '';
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
