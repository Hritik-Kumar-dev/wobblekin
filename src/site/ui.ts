/** An element that the page is known to have. */
export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

export const button = (html: string, onclick: (e: MouseEvent) => void, attrs: Record<string, string | boolean> = {}) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = html;
  b.addEventListener('click', onclick);
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, String(v));
  return b;
};

export const press = (b: Element, on: boolean) => b.setAttribute('aria-pressed', String(on));

/** A row of buttons where one is on. Returns a setter. */
export function choices<T extends string>(host: HTMLElement, list: readonly (readonly [value: T, label: string])[], pick: (value: T) => void) {
  const set = (value: T) => {
    for (const b of host.children) press(b, (b as HTMLElement).dataset.value === value);
  };
  host.replaceChildren(...list.map(([value, label]) => button(label, () => {
    set(value);
    pick(value);
  }, { 'data-value': value })));
  return set;
}

/** Keep the chosen item of a list in sight. Up and down, it only moves when the item is near an edge or past it. */
export function reveal(host = $('list')) {
  const at = host.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
  if (!at) return;
  const box = host.getBoundingClientRect();
  host.scrollLeft += at.left - box.left - (box.width - at.width) / 2;
  if (at.top < box.top + 40 || at.bottom > box.bottom - 40) host.scrollTop += at.top - box.top - (box.height - at.height) / 2;
}

/** A colour well: the swatch is the control. */
export function well(label: string, value: string, change: (value: string) => void) {
  const w = document.createElement('label');
  w.className = 'well';
  w.innerHTML = `<input type="color" value="${value}"><span>${label}</span>`;
  const input = w.querySelector('input')!;
  w.style.setProperty('--c', value);
  input.addEventListener('input', () => {
    w.style.setProperty('--c', input.value);
    change(input.value);
  });
  return w;
}

/** Run once when an element comes near the screen. */
const jobs = new WeakMap<Element, () => void>();
const near = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    near.unobserve(target);
    jobs.get(target)?.();
  }
}, { rootMargin: '500px 0px' });
export function whenNear(el: Element, fn: () => void) {
  jobs.set(el, fn);
  near.unobserve(el); // a second watch on a visible element must fire again
  near.observe(el);
}

export function wireDialog(dialog: HTMLDialogElement, { step, closed }: { step?: (by: number) => void; closed?: () => void } = {}) {
  dialog.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-close], [data-step]');
    if (e.target === dialog || b?.hasAttribute('data-close')) dialog.close();
    else if (b) step?.(Number(b.dataset.step));
  });
  if (step) {
    dialog.addEventListener('keydown', (e) => {
      if ((e.target as Element).matches('input, pre') || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }
  if (closed) dialog.addEventListener('close', closed);
}

/** The dock's buttons each open a panel beside it, one at a time. Escape closes it. */
export function startDock() {
  const buttons = [...document.querySelectorAll<HTMLElement>('[data-panel]')];
  const show = (id?: string) => {
    for (const b of buttons) {
      const on = b.dataset.panel === id;
      b.setAttribute('aria-expanded', String(on));
      $(b.dataset.panel!).hidden = !on;
    }
  };
  for (const b of buttons) b.addEventListener('click', () => show(b.getAttribute('aria-expanded') === 'true' ? undefined : b.dataset.panel));
  addEventListener('keydown', (e) => {
    const open = buttons.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (e.key !== 'Escape' || !open || document.querySelector('dialog[open]')) return;
    if ($(open.dataset.panel!).contains(document.activeElement)) open.focus();
    show();
  });
}

let hush: ReturnType<typeof setTimeout>;
export function say(message: string) {
  const box = $('said');
  if (box.matches(':popover-open')) box.hidePopover(); // re-open above any dialog
  box.textContent = message;
  box.showPopover();
  clearTimeout(hush);
  hush = setTimeout(() => box.hidePopover(), 2400);
}
export async function copy(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    say(message);
  } catch {
    say('Your browser blocked copying. Open the code and select it instead.');
  }
}
