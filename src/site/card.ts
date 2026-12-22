import { build } from '../sections/index.ts';
import type { Built, Section, SectionKind } from '../sections/index.ts';
import { frame } from './frame.ts';
import { whenNear } from './ui.ts';

// previews of one kind share a height, so rows line up
const CROP: Record<SectionKind, number> = { Heroes: 800, Headers: 380, Footers: 750, 'Calls to action': 680, Features: 1030, 'Pricing and questions': 950, 'App screens': 870, 'Page moments': 864 };

const skeleton = '<div style="padding:7rem 5.5rem 4rem;display:grid;gap:1.25rem"><i style="width:52%;height:4.5rem"></i><i style="width:38%;height:4.5rem"></i><i style="width:30%;height:1.25rem;margin-top:1rem"></i><i style="width:26%;height:1.25rem"></i></div>';
/** A header alone looks broken, so it gets the outline of a page under it. */
export const htmlOf = (def: Section, out: Built) => out.html + (def.kind === 'Headers' ? skeleton : '');
export const preview = (def: Section, out: Built, width: number, ready: (f: HTMLIFrameElement) => void) =>
  frame({ title: `${def.name} preview`, css: out.css, html: htmlOf(def, out), width }, ready);

const scaler = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) (target as HTMLElement).style.setProperty('--z', String(contentRect.width / 1440));
});

/** Fill an element with a live, scaled-down section once it comes near the screen. */
export function mountView(view: HTMLElement, def: Section, height = CROP[def.kind]) {
  const atEnd = def.kind === 'Footers' || height > CROP[def.kind];
  view.style.setProperty('--h', String(height));
  view.style.background = def.palette.bg;
  scaler.observe(view);
  whenNear(view, () => view.append(preview(def, build(def.id), 1440, (f) => {
    f.height = String(height);
    // shorter sections sit where they would on a page: footers at the bottom, blocks in the middle
    if (def.kind !== 'Headers') f.contentDocument!.body.style.cssText = `background:${def.palette.bg};min-height:100vh;display:grid;align-content:${atEnd ? 'end' : 'center'}`;
    f.dataset.ready = '';
  })));
}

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
