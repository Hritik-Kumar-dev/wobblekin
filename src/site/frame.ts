import type { Palette } from '../sections/index.ts';
import { faces } from './fonts.ts';
import { aliveFrame, asleepCss } from './life.ts';

/** Colour sets for the premium sections: one hour of the day each. */
export const FINE: Record<string, Palette> = {
  Harbour: { bg: '#0d2136', ink: '#f3f8fc', accent: '#8ccbff', soft: '#2f5b80' },
  Forest: { bg: '#0d2720', ink: '#f3f8f2', accent: '#dfe97c', soft: '#2f6350' },
  Ember: { bg: '#25100f', ink: '#fff2ea', accent: '#ff9d6b', soft: '#7d3532' },
  Graphite: { bg: '#0e0f11', ink: '#f5f5f6', accent: '#c9d3de', soft: '#24272b' },
  Snow: { bg: '#ffffff', ink: '#111418', accent: '#1f53e0', soft: '#e9eef7' },
};
/** Colour sets that suit any playful section. */
export const PALETTES: Record<string, Palette> = {
  Sunny: { bg: '#ffd84d', ink: '#17131f', accent: '#17131f', soft: '#ffffff' },
  Berry: { bg: '#ffe3ee', ink: '#3a0d2e', accent: '#e0246f', soft: '#ffffff' },
  Mint: { bg: '#d6f5e6', ink: '#0d3527', accent: '#ff7a3d', soft: '#ffffff' },
  Night: { bg: '#171335', ink: '#ffffff', accent: '#ffd23f', soft: '#2f2766' },
  Paper: { bg: '#ffffff', ink: '#111111', accent: '#111111', soft: '#ececec' },
};
export const chip = (p: Palette) => `<span class="chip-colors">${[p.bg, p.soft, p.accent, p.ink].map((c) => `<i style="background:${c}"></i>`).join('')}</span>`;

/** A frame with its own viewport, so media queries behave as they will on the real page. */
interface FrameOptions { title: string; css: string; html: string; width: number; scroll?: boolean }
export function frame({ title, css, html, width, scroll = false }: FrameOptions, ready?: (f: HTMLIFrameElement) => void) {
  const f = document.createElement('iframe');
  f.title = title;
  f.width = String(width);
  f.srcdoc = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${faces}\nhtml{scrollbar-width:none}body{display:flow-root;margin:0;background:#fff;${scroll ? '' : 'overflow:hidden'}}.bone{display:block;border-radius:.75rem;background:#efedf1}${asleepCss}</style><style id="css"></style><style>[data-shown] :is(h1,h1~*){animation-duration:1ms!important;animation-delay:0s!important}</style></head><body></body></html>`;
  f.addEventListener('load', () => {
    const doc = f.contentDocument!;
    fill(f, css, html);
    // it is a picture of a page: links and forms stay put
    for (const type of ['click', 'submit']) doc.addEventListener(type, (e) => (type === 'submit' || (e.target as Element).closest('a')) && e.preventDefault());
    ready?.(f);
    aliveFrame(f);
  });
  return f;
}
export function fill(f: HTMLIFrameElement, css: string, html: string) {
  const doc = f.contentDocument!;
  doc.getElementById('css')!.textContent = css;
  // words arrive once, not again after every change
  doc.documentElement.toggleAttribute('data-shown', !!doc.body.firstElementChild);
  doc.body.innerHTML = html;
}
