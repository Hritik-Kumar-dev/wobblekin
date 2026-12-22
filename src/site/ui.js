export const $ = (id) => document.getElementById(id);
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

export const button = (html, onclick, attrs = {}) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.innerHTML = html;
  b.addEventListener('click', onclick);
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  return b;
};

/** A row of buttons where one is on. Returns a setter. */
export function choices(host, list, pick) {
  const set = (value) => {
    for (const b of host.children) b.setAttribute('aria-pressed', b.dataset.value === value);
  };
  host.replaceChildren(...list.map(([value, label]) => button(label, () => {
    set(value);
    pick(value);
  }, { 'data-value': value })));
  return set;
}

/** A colour well: the swatch is the control. */
export function well(label, value, change) {
  const w = document.createElement('label');
  w.className = 'well';
  w.innerHTML = `<input type="color" value="${value}"><span>${label}</span>`;
  const input = w.firstChild;
  w.style.setProperty('--c', value);
  input.addEventListener('input', () => {
    w.style.setProperty('--c', input.value);
    change(input.value);
  });
  return w;
}

/** Run once when an element comes near the screen. */
export function whenNear(el, fn) {
  if (!whenNear.io) {
    whenNear.jobs = new WeakMap();
    whenNear.io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        whenNear.io.unobserve(e.target);
        whenNear.jobs.get(e.target)();
      }
    }, { rootMargin: '500px 0px' });
  }
  whenNear.jobs.set(el, fn);
  whenNear.io.observe(el);
}

export function wireDialog(dialog, { step, closed } = {}) {
  dialog.addEventListener('click', (e) => {
    const b = e.target.closest('[data-close], [data-step]');
    if (e.target === dialog || b?.hasAttribute('data-close')) dialog.close();
    else if (b) step(+b.dataset.step);
  });
  if (step) {
    dialog.addEventListener('keydown', (e) => {
      if (e.target.matches('input, pre') || e.altKey || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }
  if (closed) dialog.addEventListener('close', closed);
}

let hush;
export function say(message) {
  const box = $('said');
  if (box.matches(':popover-open')) box.hidePopover(); // re-open above any dialog
  box.textContent = message;
  box.showPopover();
  clearTimeout(hush);
  hush = setTimeout(() => box.hidePopover(), 2400);
}
export async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    say(message);
  } catch {
    say('Your browser blocked copying. Open the code and select it instead.');
  }
}
