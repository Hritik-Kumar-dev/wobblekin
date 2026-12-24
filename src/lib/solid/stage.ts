import { SOLIDS } from './looks.ts';
import type { Look, SolidId } from './looks.ts';
import { model } from './model.ts';
import type { Art, Model } from './model.ts';
import { bend } from './moves.ts';
import { BODY, FLAT, bodyPaint, light } from './shaders.ts';

// One WebGL canvas, out of sight, draws every figure on the page and hands each one its picture.
// Browsers allow only a few WebGL canvases at a time, and a page may show hundreds of figures.

export interface SolidOptions {
  art: Art;
  look: SolidId;
  ink?: string;
  /** Swap fills: { '#ff9a45': '#22aa66' }. */
  colors?: Record<string, string>;
  /** Weight of drawn lines, 1 is normal. */
  weight?: number;
  /** How round the forms are, 1 is normal. */
  depth?: number;
  /** How far it turns towards the pointer: 1 is normal, 0 is not at all. */
  follow?: number;
  /** Move on its own: breathe, wag, blink. */
  motion?: boolean;
  /** Turn it by dragging. */
  drag?: boolean;
  /** Jump when clicked. */
  poke?: boolean;
  /** The part of the artboard to show: x, y, width, height. Left out, all of it. */
  view?: readonly [number, number, number, number];
  /** Leave this much room around it, as a share of its size, so it can turn without being cut off. */
  room?: number;
}
export interface Solid {
  set(options: Partial<SolidOptions>): void;
  /** Make it jump. */
  poke(): void;
  /** A picture of it as it stands, `size` pixels wide. */
  still(size: number): HTMLCanvasElement | null;
  stop(): void;
}

interface Program { use: WebGLProgram; at: (name: string) => WebGLUniformLocation | null }
interface Loaded { corners: WebGLVertexArrayObject; buffers: WebGLBuffer[]; count: number; bones: Model['bones']; box: Model['box'] }
interface Figure extends Required<Pick<SolidOptions, 'art' | 'look' | 'weight' | 'depth' | 'follow' | 'motion' | 'drag' | 'poke' | 'room'>> {
  canvas: HTMLCanvasElement;
  view: readonly [number, number, number, number];
  colors: Record<string, string>;
  ink?: string;
  loaded: Loaded | null;
  stale: boolean;
  seen: boolean;
  over: boolean;
  dirty: boolean;
  used: number;
  phase: number;
  /** Turn, nod, and their speeds. */
  yaw: number; pitch: number; vy: number; vp: number;
  /** Turned by hand, on top of that. */
  spin: number; spinning: number; tip: number;
  held: { x: number; y: number; id: number; moved: number } | null;
  jump: number;
  gaze: [number, number];
  width: number; height: number;
  drawn: number;
}

const figures = new Set<Figure>();
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
/** The page can stop everything: see hold(). */
let held = false;
const quiet = () => held || calm?.matches;
const pointer = { x: 0, y: 0, on: false, at: -1e9, doc: null as Document | null };

/* ── The hidden canvas ── */

let gl: WebGL2RenderingContext | null = null;
let failed = false;
let board: HTMLCanvasElement;
let programs = new Map<string, Program>();
let target: { frame: WebGLFramebuffer; textures: WebGLTexture[]; w: number; h: number } | null = null;
let boneMap: WebGLTexture | null = null;
let blank: WebGLVertexArrayObject | null = null;

function start(): WebGL2RenderingContext | null {
  if (gl || failed) return gl;
  board = document.createElement('canvas');
  gl = board.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) return (failed = true), null;
  const reset = () => {
    programs = new Map();
    target = boneMap = blank = null;
    for (const f of figures) Object.assign(f, { loaded: null, stale: true });
  };
  board.addEventListener('webglcontextlost', (e) => (e.preventDefault(), reset()));
  board.addEventListener('webglcontextrestored', wake);
  return gl;
}

function program(key: string, vertex: string, fragment: string): Program {
  const known = programs.get(key);
  if (known) return known;
  const g = gl!;
  const use = g.createProgram();
  for (const [type, text] of [[g.VERTEX_SHADER, vertex], [g.FRAGMENT_SHADER, fragment]] as const) {
    const s = g.createShader(type)!;
    g.shaderSource(s, text);
    g.compileShader(s);
    if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) console.error(`${key}: ${g.getShaderInfoLog(s)}`);
    g.attachShader(use, s);
  }
  g.linkProgram(use);
  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => {
    if (!places.has(name)) places.set(name, g.getUniformLocation(use, name));
    return places.get(name)!;
  };
  const made = { use, at };
  programs.set(key, made);
  return made;
}

function texture(format: number, w: number, h: number) {
  const g = gl!;
  const t = g.createTexture()!;
  g.bindTexture(g.TEXTURE_2D, t);
  g.texStorage2D(g.TEXTURE_2D, 1, format, w, h);
  for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST);
  for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
  return t;
}
function room(w: number, h: number) {
  const g = gl!;
  if (target && target.w >= w && target.h >= h) return target;
  // grow in steps, so a window being resized does not start over for every pixel
  const [W, H] = [Math.max(target?.w ?? 0, Math.ceil(w / 256) * 256), Math.max(target?.h ?? 0, Math.ceil(h / 256) * 256)];
  if (target) {
    for (const t of target.textures) g.deleteTexture(t);
    g.deleteFramebuffer(target.frame);
  }
  board.width = W;
  board.height = H;
  const textures = [texture(g.RGBA8, W, H), texture(g.RGB10_A2, W, H), texture(g.RGBA8, W, H), texture(g.DEPTH_COMPONENT24, W, H)];
  const frame = g.createFramebuffer()!;
  g.bindFramebuffer(g.FRAMEBUFFER, frame);
  [g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1, g.COLOR_ATTACHMENT2, g.DEPTH_ATTACHMENT].forEach((a, i) => g.framebufferTexture2D(g.FRAMEBUFFER, a, g.TEXTURE_2D, textures[i], 0));
  g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1, g.COLOR_ATTACHMENT2]);
  return (target = { frame, textures, w: W, h: H });
}

const lookOf = (f: Figure): Look => SOLIDS[f.look];
function load(f: Figure) {
  const g = gl!;
  unload(f);
  f.stale = false;
  const look = lookOf(f);
  const ink = f.ink ?? look.ink;
  const art = { ...f.art, marks: f.art.marks.map((k) => ({ ...k, fill: f.colors[k.fill] ?? (ink && (k.kind === 'line' || k.kind === 'dot') && k.fill === INK ? ink : k.fill) })) };
  const m = model(art, { build: look.build, fat: look.fat * f.depth, weight: f.weight });
  const corners = g.createVertexArray()!;
  g.bindVertexArray(corners);
  const [points, order] = [g.createBuffer()!, g.createBuffer()!];
  g.bindBuffer(g.ARRAY_BUFFER, points);
  g.bufferData(g.ARRAY_BUFFER, m.corners, g.STATIC_DRAW);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, order);
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, m.tris, g.STATIC_DRAW);
  ([[3, g.FLOAT, false, 0], [4, g.BYTE, true, 12], [4, g.UNSIGNED_BYTE, true, 16], [2, g.UNSIGNED_SHORT, false, 20]] as const).forEach(([n, type, norm, offset], i) => {
    g.enableVertexAttribArray(i);
    g.vertexAttribPointer(i, n, type, norm, 24, offset);
  });
  g.bindVertexArray(null);
  f.loaded = { corners, buffers: [points, order], count: m.tris.length, bones: m.bones, box: m.box };
}
function unload(f: Figure) {
  if (!f.loaded || !gl) return;
  gl.deleteVertexArray(f.loaded.corners);
  for (const b of f.loaded.buffers) gl.deleteBuffer(b);
  f.loaded = null;
}
const INK = '#231c35';

/* ── Drawing one figure ── */

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/** The angle a figure rests at when nothing moves: enough to see that it is round. */
const REST = { yaw: -0.36, pitch: 0.1 };

function paint(f: Figure, now: number, w: number, h: number, sharp: number): boolean {
  const g = start();
  if (!g || g.isContextLost()) return false;
  if (f.stale || !f.loaded) load(f);
  const { loaded } = f;
  if (!loaded) return false;
  const look = lookOf(f);
  const [W, H] = [Math.round(w * sharp), Math.round(h * sharp)];
  const { frame, textures } = room(W, H);
  const time = f.motion && !quiet() ? now / 1000 + f.phase : 0;

  // where every moving part is right now
  const { bones, box } = loaded;
  const data = new Float32Array(Math.max(1, bones.length) * 12);
  bones.forEach((chain, i) => {
    const m = data.subarray(i * 12, i * 12 + 12);
    m[0] = m[5] = m[10] = 1;
    if (time || f.gaze[0] || f.gaze[1]) for (const { part, side } of chain) bend(m, part, side, time || part.delay, f.gaze);
  });
  if (!boneMap) boneMap = g.createTexture();
  g.activeTexture(g.TEXTURE0);
  g.bindTexture(g.TEXTURE_2D, boneMap);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST);
  g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, 3, Math.max(1, bones.length), 0, g.RGBA, g.FLOAT, data);

  // the picture: the same frame as the flat drawing, with a little room to turn in
  const [vx, vy, vw, vh] = f.view;
  const grow = 1 + f.room * 2;
  const tall = Math.max(vh * grow, (vw * grow * H) / W);
  const half = [((tall / 2) * W) / H, tall / 2];
  const reach = Math.max(box.x1 - box.x0, box.y1 - box.y0, box.z1 - box.z0) * 0.75 + 20;
  const lens = [reach * 3.4, reach * 2.2, reach * 4.8, 1];
  const middle = [(box.x0 + box.x1) / 2, -(box.y0 + box.y1) / 2, ((box.z0 + box.z1) / 2) * 0.6, (box.y1 - box.y0) / 2 || 1];
  const unit = H / tall;
  // squash, leap, land
  const j = f.jump;
  const leap = j > 0 ? Math.sin(Math.min(1, Math.max(0, (1 - j - 0.18) / 0.55)) * Math.PI) : 0;
  const press = j > 0 ? Math.sin((1 - j) * Math.PI * 4) * j * 0.13 : 0;

  g.bindFramebuffer(g.FRAMEBUFFER, frame);
  g.viewport(0, 0, W, H);
  g.enable(g.SCISSOR_TEST);
  g.scissor(0, 0, W, H);
  g.enable(g.DEPTH_TEST);
  g.depthFunc(g.LEQUAL);
  g.depthMask(true);
  g.disable(g.BLEND);
  for (let i = 0; i < 3; i++) g.clearBufferfv(g.COLOR, i, [0, 0, 0, 0]);
  g.clearBufferfv(g.DEPTH, 0, [1]);
  const body = program(`${f.look} body`, BODY, bodyPaint(look));
  g.useProgram(body.use);
  g.uniform1i(body.at('bones'), 0);
  const wide = !!f.art.tall;
  g.uniform4f(body.at('pose'), f.yaw + f.spin, f.pitch + f.tip, wide ? 0 : -f.yaw * 0.05, wide ? 0 : f.yaw * 0.16);
  g.uniform4f(body.at('frame'), vx + vw / 2, -(vy + vh / 2), half[0], half[1]);
  g.uniform4f(body.at('heart'), middle[0], middle[1], middle[2], middle[3]);
  g.uniform4f(body.at('lens'), lens[0], lens[1], lens[2], lens[3]);
  g.uniform4f(body.at('jump'), 1 + press * 0.7, 1 - press, leap * (box.y1 - box.y0) * 0.16, 0);
  const layers = look.fur ? (W > 500 ? look.fur + 8 : look.fur) : 1;
  g.uniform1f(body.at('layers'), layers);
  g.bindVertexArray(loaded.corners);
  if (layers > 1) g.drawElementsInstanced(g.TRIANGLES, loaded.count, g.UNSIGNED_INT, 0, layers);
  else g.drawElements(g.TRIANGLES, loaded.count, g.UNSIGNED_INT, 0);

  g.bindFramebuffer(g.FRAMEBUFFER, null);
  g.disable(g.DEPTH_TEST);
  const lamp = program(`${f.look} light`, FLAT, light(look));
  g.useProgram(lamp.use);
  ['colors', 'leans', 'abouts', 'depths'].forEach((name, i) => {
    g.activeTexture(g.TEXTURE0 + i);
    g.bindTexture(g.TEXTURE_2D, textures[i]);
    g.uniform1i(lamp.at(name), i);
  });
  g.uniform4f(lamp.at('lens'), lens[0], lens[1], lens[2], lens[3]);
  g.uniform4f(lamp.at('view'), W, H, unit, Math.max(0.9 * sharp, 1.9 * f.weight * unit));
  // the lamp leans a little towards the pointer too
  g.uniform3f(lamp.at('toLight'), -0.5 + f.yaw * 0.55, 0.72 - f.pitch * 0.5, 0.66);
  const [r, gr, b] = rgb(f.ink ?? look.ink ?? INK);
  g.uniform3f(lamp.at('ink'), r, gr, b);
  if (!blank) blank = g.createVertexArray();
  g.bindVertexArray(blank);
  g.drawArrays(g.TRIANGLES, 0, 3);
  return true;
}
/** Copy the hidden canvas onto a visible one. */
function hand(canvas: HTMLCanvasElement, w: number, h: number, sharp: number) {
  const c = canvas.getContext('2d');
  if (!c) return;
  if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
  else c.clearRect(0, 0, w, h);
  c.imageSmoothingQuality = 'high';
  const [W, H] = [Math.round(w * sharp), Math.round(h * sharp)];
  c.drawImage(board, 0, board.height - H, W, H, 0, 0, w, h);
}
/** Without WebGL the figure is shown flat. */
function flat(f: Figure, w: number, h: number) {
  const c = f.canvas.getContext('2d');
  if (!c) return;
  [f.canvas.width, f.canvas.height] = [w, h];
  const [vx, vy, vw, vh] = f.view;
  const k = Math.min(w / vw, h / vh);
  c.setTransform(k, 0, 0, k, (w - vw * k) / 2 - vx * k, (h - vh * k) / 2 - vy * k);
  c.lineCap = c.lineJoin = 'round';
  for (const m of f.art.marks) {
    c.beginPath();
    for (const [x, y] of m.pts) c.lineTo(x, y);
    c.fillStyle = c.strokeStyle = f.colors[m.fill] ?? m.fill;
    c.lineWidth = 3.6 * m.w;
    if (m.closed) (c.closePath(), c.fill());
    else c.stroke();
  }
}

/* ── The clock ── */

let running = 0;
let before = 0;
/** How many figures to redraw in one frame. It shrinks when the device cannot keep up. */
let quota = 24;
let pace = 16;
const LOADED = 60;

function wake() {
  if (!running) running = requestAnimationFrame(tick);
}
function aim(f: Figure, now: number): [yaw: number, pitch: number, live: boolean] {
  if (quiet()) return [f.art.tall ? 0 : REST.yaw * Math.min(1, f.follow), f.art.tall ? 0 : REST.pitch, false];
  const wide = !!f.art.tall;
  const far = (wide ? 0.16 : 0.66) * f.follow;
  const mine = pointer.on && now - pointer.at < 6000 && pointer.doc === f.canvas.ownerDocument;
  if (mine && far) {
    const b = f.canvas.getBoundingClientRect();
    const [dx, dy] = [pointer.x - b.left - b.width / 2, pointer.y - b.top - b.height / 2];
    const near = Math.max(130, Math.min(420, b.width * 0.8));
    return [Math.tanh(dx / near) * far, Math.tanh(dy / near) * far * (wide ? 0.4 : 0.5), true];
  }
  // nobody is pointing: look around a little
  const t = now / 1000 + f.phase;
  return [Math.sin(t * 0.55) * far * 0.55, (Math.sin(t * 0.37) * 0.12 + 0.1) * Math.min(1, far), true];
}
function step(f: Figure, now: number, dt: number) {
  const [yaw, pitch] = aim(f, now);
  const soft = f.held ? 0 : 1;
  // a spring with a little give, so it overshoots like something with weight
  for (let left = Math.min(dt, 0.1); left > 0; left -= 0.016) {
    const s = Math.min(left, 0.016);
    f.vy += ((yaw * soft - f.yaw) * 95 - f.vy * 13) * s;
    f.vp += ((pitch * soft - f.pitch) * 95 - f.vp * 13) * s;
    f.yaw += f.vy * s;
    f.pitch += f.vp * s;
  }
  if (!f.held) {
    f.spin += f.spinning * dt;
    f.spinning *= Math.exp(-dt * 2.2);
    if (Math.abs(f.spinning) < 1.2) {
      // come round to the front again, the short way
      const home = Math.round(f.spin / (Math.PI * 2)) * Math.PI * 2;
      f.spin += (home - f.spin) * Math.min(1, dt * 3);
      if (Math.abs(f.spin - home) < 0.002) f.spin = 0;
    }
    f.tip *= Math.exp(-dt * 3);
    if (Math.abs(f.tip) < 0.002) f.tip = 0;
  }
  if (f.jump > 0) f.jump = Math.max(0, f.jump - dt / 0.75);
  // eyes go first
  const eye = (f.art.tall ? 1.4 : 2.2) * (f.art.size > 300 && !f.art.tall ? 1.3 : 1);
  const [gx, gy] = quiet() || !f.follow ? [0, 0] : [Math.tanh(yaw * 2.4) * eye, -Math.tanh(pitch * 3) * eye * 0.8];
  const k = Math.min(1, dt * 12);
  f.gaze[0] += (gx - f.gaze[0]) * k;
  f.gaze[1] += (gy - f.gaze[1]) * k;
}
const resting = (f: Figure) => quiet() && !f.held && !f.spin && !f.tip && !f.jump && Math.abs(f.vy) + Math.abs(f.vp) < 0.002;

function tick(now: number) {
  running = 0;
  const gap = now - before;
  before = now;
  if (gap < 200) pace += (gap - pace) * 0.1;
  if (pace > 24) quota = Math.max(2, quota * 0.94);
  else if (pace < 19) quota = Math.min(60, quota + 0.5);

  const live = [...figures].filter((f) => f.seen && f.canvas.isConnected);
  // whoever has waited longest goes first, big ones before small; the one under the pointer never waits
  live.sort((a, b) => Number(b.over || !!b.held) - Number(a.over || !!a.held) || a.drawn - b.drawn || b.width - a.width);
  let left = quota;
  let fresh = performance.now() + 9;
  let more = false;
  for (const f of live) {
    if (resting(f) && !f.dirty && !f.stale) continue;
    more = true;
    if (left < 1) break;
    // building a body takes longer than drawing one, so only a few in a frame
    if (f.stale && performance.now() > fresh) continue;
    left--;
    const dt = f.drawn ? Math.min(0.25, (now - f.drawn) / 1000) : 0.016;
    if (quiet() && !f.held) {
      // go straight to the resting pose
      if (!f.spin && !f.jump) {
        const [yaw, pitch] = aim(f, now);
        Object.assign(f, { yaw, pitch, vy: 0, vp: 0, gaze: [0, 0] });
      } else step(f, now, dt);
    } else step(f, now, dt);
    show(f, now);
  }
  prune(now);
  if (more || live.some((f) => !resting(f))) wake();
}
function show(f: Figure, now: number) {
  f.drawn = f.used = now;
  f.dirty = false;
  const ratio = Math.min(2, f.canvas.ownerDocument.defaultView?.devicePixelRatio ?? 1);
  const [w, h] = [Math.max(1, Math.round(f.width * ratio)), Math.max(1, Math.round(f.height * ratio))];
  if (failed || !start()) return flat(f, w, h);
  // drawn larger and scaled down, which smooths the edges
  const sharp = Math.min(2, Math.max(1, Math.sqrt(3.4e6 / (w * h))));
  if (paint(f, now, w, h, sharp)) hand(f.canvas, w, h, sharp);
}
/** Keep only the bodies used lately. */
function prune(now: number) {
  const kept = [...figures].filter((f) => f.loaded);
  if (kept.length <= LOADED) return;
  kept.sort((a, b) => a.used - b.used);
  for (const f of kept.slice(0, kept.length - LOADED)) if (!f.seen && now - f.used > 500) (unload(f), (f.stale = true));
}

/* ── Everything that reacts ── */

const docs = new WeakSet<Document>();
/** Follow the pointer over a whole page. A figure inside a frame follows the pointer in that frame. */
function listen(doc: Document) {
  if (docs.has(doc)) return;
  docs.add(doc);
  const win = doc.defaultView!;
  win.addEventListener('pointermove', (e) => {
    Object.assign(pointer, { x: e.clientX, y: e.clientY, on: true, at: performance.now(), doc });
    wake();
  }, { passive: true });
  doc.addEventListener('pointerleave', () => (pointer.on = false));
  win.addEventListener('pointerup', (e) => e.pointerType !== 'mouse' && (pointer.on = false));
  doc.addEventListener('visibilitychange', wake);
}
calm?.addEventListener('change', wake);

/** Stop or start every figure on the page. */
export function hold(still: boolean) {
  held = still;
  for (const f of figures) f.dirty = true;
  wake();
}
/** Point somewhere on behalf of a page that lies under something else, such as a preview. */
export function pointAt(doc: Document, x: number, y: number) {
  Object.assign(pointer, { x, y, on: true, at: performance.now(), doc });
  wake();
}

const byCanvas = new WeakMap<Element, Figure>();
const onScreen = new Map<Window, [IntersectionObserver, ResizeObserver]>();
function observers(win: Window & typeof globalThis) {
  let pair = onScreen.get(win);
  if (!pair) {
    onScreen.set(win, (pair = [
      new win.IntersectionObserver((list) => {
        for (const { target, isIntersecting } of list) {
          const f = byCanvas.get(target);
          if (f) f.seen = isIntersecting;
        }
        wake();
      }, { rootMargin: '120px' }),
      new win.ResizeObserver((list) => {
        for (const { target, contentRect } of list) {
          const f = byCanvas.get(target);
          if (f) Object.assign(f, { width: contentRect.width, height: contentRect.height, dirty: true });
        }
        wake();
      }),
    ]));
  }
  return pair;
}

/** Bring a canvas to life. */
export function mount(canvas: HTMLCanvasElement, options: SolidOptions): Solid {
  const full = (art: Art) => [0, 0, art.size, art.tall ?? art.size] as const;
  const f: Figure = {
    weight: 1, depth: 1, follow: 1, motion: true, drag: true, poke: true, colors: {}, ...options,
    room: options.room ?? (options.art.tall ? 0 : 0.06), view: options.view ?? full(options.art),
    canvas, loaded: null, stale: true, seen: false, over: false, dirty: true, used: 0, phase: Math.random() * 20,
    yaw: 0, pitch: 0, vy: 0, vp: 0, spin: 0, spinning: 0, tip: 0, held: null, jump: 0, gaze: [0, 0], width: canvas.clientWidth, height: canvas.clientHeight, drawn: 0,
  };
  const win = canvas.ownerDocument.defaultView as Window & typeof globalThis;
  const [seen, sized] = observers(win);
  figures.add(f);
  byCanvas.set(canvas, f);
  seen.observe(canvas);
  sized.observe(canvas);
  listen(canvas.ownerDocument);
  const off = new AbortController();
  const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) => canvas.addEventListener(type, fn, { signal: off.signal });
  const cursor = () => {
    canvas.style.touchAction = f.drag ? 'pan-y' : '';
    canvas.style.cursor = f.drag ? (f.held ? 'grabbing' : 'grab') : '';
  };
  cursor();
  on('pointerenter', () => (f.over = true));
  on('pointerleave', () => (f.over = false));
  on('pointerdown', (e) => {
    if (!f.drag || e.button) return;
    f.held = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0 };
    f.spinning = 0;
    canvas.setPointerCapture(e.pointerId);
    cursor();
    wake();
  });
  on('pointermove', (e) => {
    if (!f.held || f.held.id !== e.pointerId) return;
    const [dx, dy] = [e.clientX - f.held.x, e.clientY - f.held.y];
    const k = 3.4 / Math.max(120, f.width);
    f.spin += dx * k * (f.art.tall ? 0.3 : 1);
    f.tip = Math.max(-0.9, Math.min(0.9, f.tip + dy * k * 0.6 * (f.art.tall ? 0.3 : 1)));
    f.spinning = f.spinning * 0.6 + dx * k * 60 * 0.4;
    Object.assign(f.held, { x: e.clientX, y: e.clientY, moved: f.held.moved + Math.abs(dx) + Math.abs(dy) });
  });
  const let_go = (e: PointerEvent) => {
    if (!f.held || f.held.id !== e.pointerId) return;
    if (f.held.moved > 5) {
      // a drag is not a click
      canvas.addEventListener('click', (c) => c.stopPropagation(), { once: true, capture: true });
      setTimeout(() => canvas.dispatchEvent(new Event('settled')), 0);
    }
    if (f.art.tall) f.spinning = 0;
    f.held = null;
    cursor();
  };
  on('pointerup', let_go);
  on('pointercancel', let_go);
  const jump = () => {
    if (quiet()) return;
    f.jump = 1;
    wake();
  };
  on('click', () => f.poke && jump());
  return {
    set(next) {
      const old = { ...f };
      Object.assign(f, next);
      if (next.art) Object.assign(f, { view: next.view ?? full(next.art), room: next.room ?? (next.art.tall ? 0 : 0.06) });
      if (next.art || next.colors || ('ink' in next && next.ink !== old.ink) || ['look', 'weight', 'depth'].some((k) => old[k as 'look'] !== f[k as 'look'])) f.stale = true;
      f.dirty = true;
      cursor();
      wake();
    },
    poke: jump,
    still(size) {
      const out = document.createElement('canvas');
      const [w, h] = [size, Math.round((size * f.view[3]) / f.view[2])];
      if (failed || !paint(f, performance.now(), w, h, 1.5)) return null;
      hand(out, w, h, 1.5);
      return out;
    },
    stop() {
      off.abort();
      seen.unobserve(canvas);
      sized.unobserve(canvas);
      unload(f);
      figures.delete(f);
    },
  };
}
