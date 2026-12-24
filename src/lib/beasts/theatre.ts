import type { Beast, Mood } from './beast.ts';
import { Dust } from './dust.ts';
import { DUST_F, DUST_V, FINISH, FLAT, FORM, GROW, LIGHT, PRINT, SETTLE, SHADE_F, SHADE_V, SHRINK, SKIN_F, SKIN_V } from './glsl.ts';
import { Pose } from './pose.ts';
import { Mesh, STRIDE, Skeleton, add, cross, dot, rgb, size, sub, times, unit } from './sculpt.ts';
import type { Made, Rgb, Steps, Vec } from './sculpt.ts';

export interface StageOptions {
  /** Which colouring, by number. */
  coat?: number;
  /** Paint the scene behind it. Without it the creature stands on your page. */
  backdrop?: boolean;
  /** Turn it by dragging. */
  drag?: boolean;
  /** How far the head follows the pointer, 1 is normal. */
  follow?: number;
  /** Move it across and up, as a share of half the canvas: room for words beside it. */
  shift?: [x: number, y: number];
  /** Come closer, 1 is the whole creature. */
  zoom?: number;
  /** Degrees to turn it by. */
  turn?: number;
  /**
   * Draw it as a print: `lines` cuts it like a banknote, `dots` prints it in two inks.
   * The inks are the canvas's own CSS: `color`, and `caret-color` for the second. Lay dots over the page with `mix-blend-mode: multiply`.
   */
  print?: 'lines' | 'dots';
  /** Room between two lines or dots, in pixels. */
  gap?: number;
  /** Called each time the creature you asked for is built and on the canvas. */
  ready?: () => void;
}
export interface Stage {
  show(beast: Beast, coat?: number): void;
  coat(n: number): void;
  act(): void;
  /** Stand still, or move again. */
  hold(still: boolean): void;
  set(options: Partial<StageOptions>): void;
  stop(): void;
}

type M4 = Float32Array;
const times4 = (a: M4, b: M4): M4 => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
const lensOf = (fov: number, wide: number, near: number, far: number, [x, y] = [0, 0]): M4 => {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([f / wide, 0, 0, 0, 0, f, 0, 0, -x, -y, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
};
const lookFrom = (e: Vec, at: Vec): M4 => {
  const z = unit(sub(e, at));
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
};
/** The view of a lamp so far away that its rays run side by side. */
const sunFrom = (dir: Vec, at: Vec, r: number): M4 => times4(new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -0.5 / r, 0, 0, 0, -1, 1]), lookFrom([at[0] + dir[0] * r * 2, at[1] + dir[1] * r * 2, at[2] + dir[2] * r * 2], at));
/** Numbers from 0 to 1 that fill the gaps between the ones before. */
const spread = (i: number, base: number) => { let [f, r] = [1, 0]; for (let k = i + 1; k > 0; k = Math.floor(k / base)) { f /= base; r += f * (k % base); } return r; };
function inverse(m: M4): M4 {
  const a = Array.from({ length: 4 }, (_, r) => [m[r], m[r + 4], m[r + 8], m[r + 12], ...[0, 1, 2, 3].map((c) => Number(c === r))]);
  for (let i = 0; i < 4; i++) {
    let p = i;
    for (let r = i + 1; r < 4; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]];
    const d = a[i][i];
    a[i] = a[i].map((v) => v / d);
    for (let r = 0; r < 4; r++) if (r !== i) { const k = a[r][i]; a[r] = a[r].map((v, c) => v - k * a[i][c]); }
  }
  const o = new Float32Array(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o[c * 4 + r] = a[r][c + 4];
  return o;
}

const LEVELS = [0.55, 0.7, 0.85, 1, 1.2];
const SHADES = 1536;
const STILL = 40;
interface Program { use: WebGLProgram; at: (name: string) => WebGLUniformLocation | null }
interface Loaded { beast: Beast; coat: number; vao: WebGLVertexArrayObject; buffers: WebGLBuffer[]; count: number; solid: number; pose: Pose; reach: number; middle: Vec; around: number; /** The joints a moment ago. */ then: Float32Array }

/** Put a creature on a canvas. Returns null when the browser has no WebGL 2. */
export function stage(canvas: HTMLCanvasElement, options: StageOptions = {}): Stage | null {
  const g = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })!;
  if (!g) return null;
  const o = { backdrop: true, drag: true, follow: 1, ...options };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const off = new AbortController();
  const on = (el: EventTarget, type: string, fn: (e: PointerEvent) => void) => el.addEventListener(type, fn as EventListener, { signal: off.signal, passive: true });

  let programs = new Map<string, Program>();
  interface Target { frame: WebGLFramebuffer; map: WebGLTexture; w: number; h: number }
  let targets: { w: number; h: number; body: WebGLFramebuffer; textures: WebGLTexture[]; hdr: Target; past: [Target, Target]; bloom: Target[]; form: [Target, Target] | null } | null = null;
  let shades: Target | null = null;
  let grain: WebGLTexture | null = null;
  let bones: WebGLBuffer | null = null;
  const joints = new Float32Array(768 * 4);
  let blank: WebGLVertexArrayObject | null = null;
  let dustBuffer: WebGLBuffer | null = null;
  let dustVao: WebGLVertexArrayObject | null = null;
  let now: Loaded | null = null;
  let held = false;
  let seen = true;
  let raf = 0;
  let last = 0;
  let clock = 0;
  // how many pixels to draw for each one on screen: changed in steps, so the picture can settle
  let level = 3;
  let most = LEVELS.length - 1;
  let steady = 0;
  let pace = 16;
  // frames since the picture last started afresh, and since everything stood still
  let count = 0;
  let still = 0;
  let before: { lens: M4; time: number } | null = null;
  let announced = false;
  // a creature in the making, built a little at a time so that the page never stalls
  let making: { beast: Beast; coat: number; mesh: Mesh; skeleton: Skeleton; steps: Steps<Made>; timer: number } | null = null;
  const dust = new Dust();
  const mood: Mood = { t: 0, dt: 0, x: 0, y: 0, vx: 0, vy: 0, since: 1e6, act: 0 };
  const mouse = { x: 0, y: 0, at: -1e9 };
  const hand = { down: false, x: 0, y: 0, moved: 0, spin: 0, speed: 0, tip: 0, id: 0 };
  const quiet = () => held || calm.matches;
  /** Bright colours need these. A context that was lost and came back has to be asked again. */
  const floats = () => {
    g.getExtension('OES_texture_float_linear');
    return !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float');
  };
  const float = floats();

  function program(key: string, vertex: string, fragment: string): Program {
    const known = programs.get(key);
    if (known) return known;
    const use = g.createProgram();
    for (const [type, text] of [[g.VERTEX_SHADER, vertex], [g.FRAGMENT_SHADER, fragment]] as const) {
      const s = g.createShader(type)!;
      g.shaderSource(s, text);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) console.error(`${key}: ${g.getShaderInfoLog(s)}`);
      g.attachShader(use, s);
    }
    g.linkProgram(use);
    const block = g.getUniformBlockIndex(use, 'Bones');
    if (block !== g.INVALID_INDEX) g.uniformBlockBinding(use, block, 0);
    g.useProgram(use);
    g.uniform1i(g.getUniformLocation(use, 'grain'), 7);
    const places = new Map<string, WebGLUniformLocation | null>();
    const made = { use, at: (name: string) => {
      if (!places.has(name)) places.set(name, g.getUniformLocation(use, name));
      return places.get(name)!;
    } };
    programs.set(key, made);
    return made;
  }
  const texture = (format: number, w: number, h: number, soft = false) => {
    const t = g.createTexture()!;
    g.bindTexture(g.TEXTURE_2D, t);
    g.texStorage2D(g.TEXTURE_2D, 1, format, w, h);
    for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, soft ? g.LINEAR : g.NEAREST);
    for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
    return t;
  };
  const frameOf = (maps: [number, WebGLTexture][]) => {
    const f = g.createFramebuffer()!;
    g.bindFramebuffer(g.FRAMEBUFFER, f);
    for (const [a, t] of maps) g.framebufferTexture2D(g.FRAMEBUFFER, a, g.TEXTURE_2D, t, 0);
    g.drawBuffers(maps.filter(([a]) => a !== g.DEPTH_ATTACHMENT).map(([a]) => a));
    return f;
  };
  function room(w: number, h: number) {
    if (targets && targets.w === w && targets.h === h) return targets;
    clear();
    count = 0;
    const textures = [texture(g.RGBA8, w, h), texture(g.RGB10_A2, w, h), texture(g.RGBA8, w, h), texture(g.RGBA8, w, h), texture(g.DEPTH_COMPONENT24, w, h)];
    const plain = (format: number, a: number, b: number): Target => { const map = texture(format, a, b, true); return { map, frame: frameOf([[g.COLOR_ATTACHMENT0, map]]), w: a, h: b }; };
    const deep = () => plain(float ? g.RGBA16F : g.RGBA8, w, h);
    const bloom: Target[] = [];
    for (let i = 1, [a, b] = [w >> 1, h >> 1]; i <= 6 && Math.min(a, b) > 6; i++, a >>= 1, b >>= 1) bloom.push(plain(float ? g.R11F_G11F_B10F : g.RGBA8, a, b));
    return (targets = { w, h, textures, bloom, form: null, hdr: deep(), past: [deep(), deep()], body: frameOf([...textures.slice(0, 4).map((t, i): [number, WebGLTexture] => [g.COLOR_ATTACHMENT0 + i, t]), [g.DEPTH_ATTACHMENT, textures[4]]]) });
  }
  function clear() {
    if (!targets) return;
    for (const t of targets.textures) g.deleteTexture(t);
    g.deleteFramebuffer(targets.body);
    for (const t of [targets.hdr, ...targets.past, ...targets.bloom, ...(targets.form ?? [])]) {
      g.deleteTexture(t.map);
      g.deleteFramebuffer(t.frame);
    }
    targets = null;
  }
  /** Things every frame needs that never change. */
  function basics() {
    if (!shades) {
      const map = texture(g.DEPTH_COMPONENT24, SHADES, SHADES);
      shades = { map, frame: frameOf([[g.DEPTH_ATTACHMENT, map]]), w: SHADES, h: SHADES };
      bones = g.createBuffer();
      g.bindBuffer(g.UNIFORM_BUFFER, bones);
      g.bufferData(g.UNIFORM_BUFFER, joints.byteLength, g.DYNAMIC_DRAW);
      g.bindBufferBase(g.UNIFORM_BUFFER, 0, bones);
    }
    g.activeTexture(g.TEXTURE7);
    if (!grain) {
      // a block of static that the shaders make fur, veins and dirt from
      const n = 64;
      const bits = new Uint8Array(n ** 3);
      for (let i = 0, s = 7; i < bits.length; i++) { s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; bits[i] = (s ^ (s >>> 13)) >>> 11; }
      grain = g.createTexture();
      g.bindTexture(g.TEXTURE_3D, grain);
      g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
      g.texImage3D(g.TEXTURE_3D, 0, g.R8, n, n, n, 0, g.RED, g.UNSIGNED_BYTE, bits);
      for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_3D, k, g.LINEAR);
    } else g.bindTexture(g.TEXTURE_3D, grain);
    return shades;
  }
  const give = (p: Program, name: string, unit: number, t: WebGLTexture) => {
    g.activeTexture(g.TEXTURE0 + unit);
    g.bindTexture(g.TEXTURE_2D, t);
    g.uniform1i(p.at(name), unit);
  };
  const full = () => {
    blank ??= g.createVertexArray();
    g.bindVertexArray(blank);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };

  function load(beast: Beast, coat: number) {
    if (making) clearTimeout(making.timer);
    const [mesh, skeleton] = [new Mesh(), new Skeleton()];
    function* make(): Steps<Made> {
      yield* beast.build(mesh, skeleton, beast.coats[coat].colors);
      return yield* mesh.packed();
    }
    const mine = { beast, coat, mesh, skeleton, steps: make(), timer: 0 };
    making = mine;
    const work = () => {
      const until = performance.now() + 14;
      while (performance.now() < until) {
        const step = mine.steps.next();
        if (!step.done) continue;
        making = null;
        return place(mine, step.value);
      }
      mine.timer = window.setTimeout(work);
    };
    work();
  }
  function place({ beast, coat, mesh, skeleton }: NonNullable<typeof making>, made: Made) {
    if (now) {
      g.deleteVertexArray(now.vao);
      for (const b of now.buffers) g.deleteBuffer(b);
    }
    announced = false;
    if (beast !== now?.beast) {
      Object.assign(mood, { since: 1e6, act: 0 });
      if (quiet()) clock = 1.4; // a good moment to stand still in
    }
    const vao = g.createVertexArray()!;
    g.bindVertexArray(vao);
    const buffers = [g.createBuffer()!, g.createBuffer()!];
    g.bindBuffer(g.ARRAY_BUFFER, buffers[0]);
    g.bufferData(g.ARRAY_BUFFER, made.points, g.STATIC_DRAW);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, buffers[1]);
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, made.tris, g.STATIC_DRAW);
    ([[3, g.FLOAT, false, 0], [2, g.FLOAT, false, 12], [4, g.BYTE, true, 20], [4, g.UNSIGNED_BYTE, true, 24], [4, g.BYTE, true, 28], [4, g.UNSIGNED_BYTE, false, 32], [4, g.UNSIGNED_BYTE, true, 36]] as const).forEach(([n, type, norm, at], i) => {
      g.enableVertexAttribArray(i);
      if (i === 5) g.vertexAttribIPointer(i, n, type, STRIDE, at);
      else g.vertexAttribPointer(i, n, type, norm, STRIDE, at);
    });
    g.bindVertexArray(null);
    // about as wide as it is, for shadows and creases
    let reach = 0;
    const [lo, hi]: [Vec, Vec] = [[9, 9, 9], [-9, -9, -9]];
    for (const c of mesh.corners) {
      reach = Math.max(reach, Math.abs(c.at[0]) * 0.5, Math.abs(c.at[1]) * 0.7);
      for (const i of [0, 1, 2] as const) [lo[i], hi[i]] = [Math.min(lo[i], c.at[i]), Math.max(hi[i], c.at[i])];
    }
    const pose = new Pose(skeleton);
    now = { beast, coat, vao, buffers, count: made.count, solid: made.solid, pose, reach: Math.min(1.2, Math.max(0.6, reach)), middle: times(add(lo, hi), 0.5), around: size(sub(hi, lo)) * 0.5 * 1.06, then: new Float32Array(pose.skin.length) };
    before = null;
    count = 0;
    dust.specks = [];
    again();
  }

  function draw(dt: number) {
    if (!now || g.isContextLost()) return;
    const { beast, pose } = now;
    const { scene, colors } = beast.coats[now.coat];
    const ratio = Math.min(2, devicePixelRatio || 1);
    const [cw, ch] = [Math.max(2, Math.round(canvas.clientWidth * ratio)), Math.max(2, Math.round(canvas.clientHeight * ratio))];
    if (canvas.width !== cw || canvas.height !== ch) [canvas.width, canvas.height] = [cw, ch];
    const sharp = LEVELS[level];
    const k = Math.min(sharp, Math.max(0.55, Math.sqrt(2.4e6 / (cw * ch))));
    const [W, H] = [Math.max(16, Math.round((cw * k) / 8) * 8), Math.max(16, Math.round((ch * k) / 8) * 8)];
    const t = room(W, H);

    // the pose, then whatever it stirs up
    pose.clear();
    beast.pose(pose, mood);
    pose.solve();
    dust.share = Math.max(0.35, Math.min(1, 26 / pace));
    const lamp = beast.effects(dust, pose, mood, colors);
    if (dt) dust.step(dt, clock);

    // the camera drifts with the pointer and turns with the hand
    const v = beast.view;
    const wide = cw / ch;
    const turn = ((v.turn + (o.turn ?? 0) + mood.x * -5) * Math.PI) / 180 - hand.spin;
    const tip = Math.max(-0.35, Math.min(1.1, ((v.tip + mood.y * 3) * Math.PI) / 180 + hand.tip));
    const far = (v.far * Math.max(1, 1.02 / wide)) / (o.zoom ?? 1);
    const eye: Vec = [v.at[0] + Math.sin(turn) * Math.cos(tip) * far, v.at[1] + Math.sin(tip) * far, v.at[2] + Math.cos(turn) * Math.cos(tip) * far];
    const look = lookFrom(eye, v.at);
    // every frame looks through a slightly different corner of its pixels
    const nth = count % (still ? 64 : 16);
    const [near, away] = [far * 0.25, far * 3.5];
    const [sx, sy] = o.shift ?? [0, 0];
    const seenNow = times4(lensOf(0.56, wide, near, away, [sx, sy]), look);
    const view = lensOf(0.56, wide, near, away, [sx + (spread(nth, 2) * 2 - 1) / W, sy + (spread(nth, 3) * 2 - 1) / H]);
    const lens = times4(view, look);
    const back = inverse(lens);
    before ??= { lens: seenNow, time: clock };
    if (!count) now.then.set(pose.skin);
    const key = unit(scene.keyFrom ?? [-0.55, 0.75, 0.62]);
    // lamps stay with the camera, so the face is always lit
    const lit = (d: Vec): Vec => {
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      return [d[0] * c + d[2] * s, d[1], d[2] * c - d[0] * s];
    };
    const [kd, rd] = [lit(unit([key[0] + mood.x * 0.25, key[1] + mood.y * 0.15, key[2]])), lit(unit(scene.rimFrom ?? [0.7, 0.45, -0.75]))];
    const linear = (c: Rgb, s = 1): Vec => rgb(c).map((n) => n * n * s) as Vec;
    const three = (p: Program, name: string, c: Vec) => g.uniform3f(p.at(name), c[0], c[1], c[2]);

    const shade = basics();
    for (let i = 0; i * 12 < pose.skin.length; i++) {
      joints.set(pose.skin.subarray(i * 12, i * 12 + 12), i * 24);
      joints.set(now.then.subarray(i * 12, i * 12 + 12), i * 24 + 12);
    }
    g.bindBuffer(g.UNIFORM_BUFFER, bones);
    g.bufferSubData(g.UNIFORM_BUFFER, 0, joints.subarray(0, pose.skin.length * 2));
    const { solid, count: all, vao } = now;
    const { fur } = beast;
    const layers = fur ? Math.max(6, Math.round(fur.layers * Math.min(1, 0.4 + 0.6 * sharp))) : 1;
    const body = (p: Program, view: M4, layer: number, stack: number) => {
      g.uniformMatrix4fv(p.at('lens'), false, view);
      g.uniform1f(p.at('time'), clock);
      g.uniform1f(p.at('breeze'), 1 + mood.act * 1.6 + Math.min(1, Math.abs(mood.vx) * 0.5));
      g.uniform1f(p.at('shells'), stack);
      g.uniform1f(p.at('layer'), layer);
      g.uniform1f(p.at('furry'), fur?.long ?? 0);
      g.uniform1f(p.at('stand'), fur?.stand ?? 0.4);
      g.uniform1f(p.at('tick'), nth);
      g.bindVertexArray(vao);
      // fur is drawn many times over, everything else once
      if (solid) g.drawElements(g.TRIANGLES, solid, g.UNSIGNED_INT, 0);
      if (all > solid) g.drawElementsInstanced(g.TRIANGLES, all - solid, g.UNSIGNED_INT, solid * 4, stack);
    };
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    g.depthMask(true);
    g.disable(g.BLEND);

    // what the key light sees
    const round = now.around;
    const sun = sunFrom(kd, pose.where(pose.bones.joints[0].name, now.middle), round);
    g.bindFramebuffer(g.FRAMEBUFFER, shade.frame);
    g.viewport(0, 0, SHADES, SHADES);
    g.clearBufferfv(g.DEPTH, 0, [1]);
    g.enable(g.POLYGON_OFFSET_FILL);
    g.polygonOffset(1.5, 2);
    const dark = program('shade', SHADE_V, SHADE_F);
    g.useProgram(dark.use);
    body(dark, sun, 0.55, 1);
    g.disable(g.POLYGON_OFFSET_FILL);

    g.bindFramebuffer(g.FRAMEBUFFER, t.body);
    g.viewport(0, 0, W, H);
    for (let i = 0; i < 4; i++) g.clearBufferfv(g.COLOR, i, [0, 0, 0, 0]);
    g.clearBufferfv(g.DEPTH, 0, [1]);
    const skin = program('skin', SKIN_V, SKIN_F);
    g.useProgram(skin.use);
    g.uniformMatrix4fv(skin.at('seenNow'), false, seenNow);
    g.uniformMatrix4fv(skin.at('seenThen'), false, before.lens);
    g.uniform1f(skin.at('then'), before.time);
    three(skin, 'eyeAt', eye);
    g.uniform1f(skin.at('heat'), beast.heat ?? 0);
    g.uniform1f(skin.at('gloss'), beast.gloss ?? 0);
    g.uniform1f(skin.at('pebble'), beast.pebble ?? 34);
    g.uniform1f(skin.at('furFine'), fur?.fine ?? 1);
    body(skin, lens, (count * 0.618034) % 1, layers);

    g.disable(g.DEPTH_TEST);
    g.bindFramebuffer(g.FRAMEBUFFER, t.hdr.frame);
    const light = program('light', FLAT, LIGHT);
    g.useProgram(light.use);
    ['colors', 'leans', 'abouts', 'depths', 'shades'].forEach((name, i) => give(light, name, i, i < 3 ? t.textures[i] : i < 4 ? t.textures[4] : shade.map));
    g.uniformMatrix4fv(light.at('sun'), false, sun);
    g.uniform2f(light.at('sunny'), round * 4, round * 2);
    g.uniform1f(light.at('tick'), nth);
    g.uniform1f(light.at('soil'), ['earth', 'snow', 'rock'].indexOf(scene.ground?.kind ?? 'earth') + 1);
    g.uniform1f(light.at('bokeh'), scene.lights ?? 0.4);
    three(light, 'earth', linear(scene.ground?.color ?? scene.low));
    g.uniformMatrix4fv(light.at('lens'), false, lens);
    g.uniformMatrix4fv(light.at('back'), false, back);
    three(light, 'eyeAt', eye);
    three(light, 'keyDir', kd);
    three(light, 'rimDir', rd);
    const bright = scene.bright ?? 1;
    three(light, 'keyTone', linear(scene.key, bright));
    three(light, 'rimTone', linear(scene.rim, 1.3 * bright));
    three(light, 'skyHigh', linear(scene.high));
    three(light, 'skyLow', linear(scene.low));
    three(light, 'skyGlow', linear(scene.glow));
    three(light, 'lampAt', lamp?.at ?? [0, 0, 0]);
    three(light, 'lampTone', lamp?.tone ?? [0, 0, 0]);
    g.uniform4f(light.at('frame'), W, H, scene.floor ?? -100, Number(o.backdrop));
    const feet = new Float32Array(24);
    beast.feet?.forEach(([joint, w], i) => {
      const p = pose.where(joint);
      const up = Math.max(0, p[1] - (scene.floor ?? 0));
      feet.set([p[0], p[2], w * (1 + up * 0.6)], i * 3);
    });
    g.uniform3fv(light.at('feet'), feet);
    g.uniform1f(light.at('time'), clock);
    g.uniform1f(light.at('reach'), now.reach);
    g.uniform1f(light.at('water'), Number(!!scene.water));
    full();

    // add it to the frames before
    const [past, next] = count % 2 ? t.past : [t.past[1], t.past[0]];
    g.bindFramebuffer(g.FRAMEBUFFER, next.frame);
    const settle = program('settle', FLAT, SETTLE);
    g.useProgram(settle.use);
    [t.hdr.map, past.map, t.textures[4], t.textures[3], t.textures[1]].forEach((map, i) => give(settle, ['fresh', 'past', 'depths', 'moves', 'leans'][i], i, map));
    g.uniformMatrix4fv(settle.at('back'), false, back);
    g.uniformMatrix4fv(settle.at('seenNow'), false, seenNow);
    g.uniformMatrix4fv(settle.at('seenThen'), false, before.lens);
    three(settle, 'eyeAt', eye);
    g.uniform4f(settle.at('frame'), W, H, scene.floor ?? -100, Number(o.backdrop));
    g.uniform2f(settle.at('share'), still ? 1 / Math.min(count + 1, still + 8) : Math.max(1 / (count + 1), 0.075), Number(still > 6));
    full();
    g.bindFramebuffer(g.READ_FRAMEBUFFER, next.frame);
    g.bindFramebuffer(g.DRAW_FRAMEBUFFER, t.hdr.frame);
    g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST);
    g.bindFramebuffer(g.FRAMEBUFFER, t.hdr.frame);
    now.then.set(pose.skin);
    before = { lens: seenNow, time: clock };
    count++;

    // fire, dust, bubbles
    const specks = dust.pack();
    if (dust.count && o.print !== 'lines') {
      const p = program('dust', DUST_V, DUST_F);
      g.useProgram(p.use);
      if (!dustVao) {
        dustVao = g.createVertexArray();
        dustBuffer = g.createBuffer();
        g.bindVertexArray(dustVao);
        g.bindBuffer(g.ARRAY_BUFFER, dustBuffer);
        g.bufferData(g.ARRAY_BUFFER, dust.data.byteLength, g.DYNAMIC_DRAW);
        for (let i = 0; i < 4; i++) {
          g.enableVertexAttribArray(i);
          g.vertexAttribPointer(i, 4, g.FLOAT, false, 64, i * 16);
          g.vertexAttribDivisor(i, 1);
        }
      }
      g.bindVertexArray(dustVao);
      g.bindBuffer(g.ARRAY_BUFFER, dustBuffer);
      g.bufferSubData(g.ARRAY_BUFFER, 0, specks);
      give(p, 'depths', 0, t.textures[4]);
      g.uniformMatrix4fv(p.at('lens'), false, seenNow);
      g.uniformMatrix4fv(p.at('eye'), false, look);
      g.uniformMatrix4fv(p.at('back'), false, inverse(lensOf(0.56, wide, near, away)));
      three(p, 'keyTone', linear(scene.key, bright));
      g.uniform1f(p.at('time'), clock);
      g.enable(g.BLEND);
      g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, dust.count);
    }

    // everything bright spills over
    g.disable(g.BLEND);
    const shrink = program('shrink', FLAT, SHRINK);
    g.useProgram(shrink.use);
    let from = t.hdr.map;
    t.bloom.forEach((b, i) => {
      g.bindFramebuffer(g.FRAMEBUFFER, b.frame);
      g.viewport(0, 0, b.w, b.h);
      give(shrink, 'from', 0, from);
      g.uniform1f(shrink.at('first'), Number(!i));
      full();
      from = b.map;
    });
    const grow = program('grow', FLAT, GROW);
    g.useProgram(grow.use);
    g.enable(g.BLEND);
    g.blendFunc(g.ONE, g.ONE);
    for (let i = t.bloom.length - 1; i > 0; i--) {
      const b = t.bloom[i - 1];
      g.bindFramebuffer(g.FRAMEBUFFER, b.frame);
      g.viewport(0, 0, b.w, b.h);
      give(grow, 'from', 0, t.bloom[i].map);
      full();
    }
    g.disable(g.BLEND);
    if (o.print) print(t, { cw, ch, ratio, near, away, far, lens: seenNow, at: pose.where(pose.bones.joints[0].name, now.middle) });
    else {
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.viewport(0, 0, cw, ch);
      const finish = program('finish', FLAT, FINISH);
      g.useProgram(finish.use);
      give(finish, 'from', 0, t.hdr.map);
      give(finish, 'bloom', 1, t.bloom[0].map);
      g.uniform4f(finish.at('frame'), cw, ch, 0, Number(o.backdrop));
      g.uniform1f(finish.at('time'), clock);
      g.uniform1f(finish.at('haze'), beast.heat ?? 0);
      full();
    }
    if (!announced && count > 5) {
      announced = true;
      options.ready?.();
    }
  }
  /** What the stylesheet says the inks are, whatever way it says it. */
  let mixed = { said: '', inks: [[0, 0, 0], [0, 0, 0]] };
  function inks() {
    const { color, caretColor } = getComputedStyle(canvas);
    const said = `${color}|${caretColor}`;
    if (said !== mixed.said) {
      const pot = Object.assign(document.createElement('canvas'), { width: 2, height: 1 }).getContext('2d', { willReadFrequently: true })!;
      [color, caretColor].forEach((c, i) => { pot.fillStyle = c; pot.fillRect(i, 0, 1, 1); });
      const [r, gr, b, , r2, g2, b2] = [...pot.getImageData(0, 0, 2, 1).data].map((n) => n / 255);
      mixed = { said, inks: [[r, gr, b], [r2, g2, b2]] };
    }
    return mixed.inks;
  }
  interface Press { cw: number; ch: number; ratio: number; near: number; away: number; far: number; lens: M4; at: Vec }
  function print(t: NonNullable<typeof targets>, { cw, ch, ratio, near, away, far, lens, at }: Press) {
    const lines = o.print === 'lines';
    if (lines) {
      const one = () => { const [a, b] = [Math.max(4, t.w >> 2), Math.max(4, t.h >> 2)]; const map = texture(float ? g.RGBA16F : g.RGBA8, a, b, true); return { map, frame: frameOf([[g.COLOR_ATTACHMENT0, map]]), w: a, h: b }; };
      const fresh = !t.form;
      t.form ??= [one(), one()];
      t.form.reverse();
      const [next, past] = t.form;
      const form = program('form', FLAT, FORM);
      g.useProgram(form.use);
      g.bindFramebuffer(g.FRAMEBUFFER, next.frame);
      g.viewport(0, 0, next.w, next.h);
      give(form, 'depths', 0, t.textures[4]);
      give(form, 'past', 1, past.map);
      g.uniform3f(form.at('range'), near, away, fresh ? 1 : 0.16);
      full();
    }
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(0, 0, cw, ch);
    const p = program('print', FLAT, PRINT);
    g.useProgram(p.use);
    give(p, 'from', 0, t.hdr.map);
    give(p, 'bloom', 1, t.bloom[0].map);
    if (t.form) give(p, 'form', 2, t.form[0].map);
    give(p, 'depths', 3, t.textures[4]);
    // the lines hang on the creature, not on the glass
    const w = lens[3] * at[0] + lens[7] * at[1] + lens[11] * at[2] + lens[15];
    const [x, y] = [0, 1].map((i) => (lens[i] * at[0] + lens[i + 4] * at[1] + lens[i + 8] * at[2] + lens[i + 12]) / w);
    g.uniform4f(p.at('frame'), cw, ch, ratio, 0);
    g.uniform4f(p.at('ground'), (x * 0.5 + 0.5) * cw, (y * 0.5 + 0.5) * ch, far, ch / ratio / (2 * Math.tan(0.28) * far));
    g.uniform2f(p.at('kind'), lines ? 1 : 2, o.gap ?? (lines ? 4.5 : 5));
    inks().forEach((c, i) => g.uniform3f(p.at(i ? 'inkB' : 'inkA'), c[0], c[1], c[2]));
    full();
  }
  function tick(at: number) {
    raf = 0;
    if (!now || !seen || (making && making.beast !== now.beast)) return;
    const gap = last ? at - last : 16;
    last = at;
    const dt = quiet() ? 0 : Math.min(0.05, gap / 1000);
    if (gap < 250) pace += (gap - pace) * 0.06;
    // draw fewer pixels when the device cannot keep up
    steady = pace > 23 ? Math.min(0, steady) - 1 : pace < 17.6 ? Math.max(0, steady) + 1 : 0;
    if (steady < -24 && level > 0) {
      most = --level;
      [steady, pace] = [0, 16];
    } else if (steady > 240 && level < most) [level, steady] = [level + 1, 0];
    clock += dt;
    let [x, y] = [0, 0];
    if (!quiet()) {
      if (at - mouse.at < 7000) {
        const b = canvas.getBoundingClientRect();
        x = Math.max(-1, Math.min(1, (mouse.x - b.left - b.width / 2) / (b.width * 0.42)));
        y = Math.max(-1, Math.min(1, -(mouse.y - b.top - b.height * 0.45) / (b.height * 0.45)));
      } else [x, y] = [Math.sin(clock * 0.43) * 0.6, Math.sin(clock * 0.31 + 1) * 0.35];
      x *= o.follow;
      y *= o.follow;
      // heads have weight: a soft spring that settles without a wobble
      mood.vx += ((x - mood.x) * 26 - mood.vx * 8.5) * dt;
      mood.vy += ((y - mood.y) * 26 - mood.vy * 8.5) * dt;
      mood.x += mood.vx * dt;
      mood.y += mood.vy * dt;
      mood.since += dt;
      const s = mood.since / now.beast.lasts;
      mood.act = s < 1 ? Math.min(1, s * 5) * Math.min(1, (1 - s) * 3) : 0;
    } else Object.assign(mood, { x: 0.15, y: 0.05, vx: 0, vy: 0, act: 0 });
    mood.t = clock;
    mood.dt = dt;
    if (!hand.down) {
      hand.spin += hand.speed * dt;
      hand.speed *= Math.exp(-dt * 2.4);
      hand.tip *= Math.exp(-dt * 0.8);
      if (Math.abs(hand.speed) < 0.4) {
        const home = Math.round(hand.spin / (Math.PI * 2)) * Math.PI * 2;
        hand.spin += (home - hand.spin) * Math.min(1, dt * 0.9);
      }
    }
    still = quiet() && !hand.down ? still + 1 : 0;
    draw(dt);
    // once everything stands still, the picture gets finer for a moment and then rests
    if (still < STILL) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const again = () => { still = 0; wake(); };
  const start = () => {
    if (quiet()) return;
    mood.since = 0;
    wake();
  };

  on(window, 'pointermove', (e) => { Object.assign(mouse, { x: e.clientX, y: e.clientY, at: performance.now() }); });
  on(canvas, 'pointerdown', (e) => {
    if (e.button) return;
    Object.assign(hand, { down: true, x: e.clientX, y: e.clientY, moved: 0, speed: 0, id: e.pointerId });
    if (o.drag) {
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    }
    wake();
  });
  on(canvas, 'pointermove', (e) => {
    if (!hand.down || e.pointerId !== hand.id) return;
    const [dx, dy] = [e.clientX - hand.x, e.clientY - hand.y];
    hand.moved += Math.abs(dx) + Math.abs(dy);
    if (!o.drag) return;
    const s = 4.4 / Math.max(300, canvas.clientWidth);
    hand.spin += dx * s;
    hand.tip = Math.max(-0.5, Math.min(0.8, hand.tip + dy * s * 0.6));
    hand.speed = hand.speed * 0.6 + dx * s * 60 * 0.4;
    Object.assign(hand, { x: e.clientX, y: e.clientY });
  });
  const drop = (e: PointerEvent) => {
    if (!hand.down || e.pointerId !== hand.id) return;
    hand.down = false;
    canvas.style.cursor = o.drag ? 'grab' : '';
    if (e.type === 'pointerup' && hand.moved < 6) start();
  };
  on(canvas, 'pointerup', drop);
  on(canvas, 'pointercancel', drop);
  canvas.style.touchAction = o.drag ? 'pan-y' : '';
  canvas.style.cursor = o.drag ? 'grab' : '';
  const watch = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    last = 0;
    if (seen) again();
  });
  watch.observe(canvas);
  const sized = new ResizeObserver(again);
  sized.observe(canvas);
  on(calm, 'change', again);
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault(), { signal: off.signal });
  canvas.addEventListener('webglcontextrestored', () => {
    floats();
    programs = new Map();
    targets = shades = grain = bones = blank = dustBuffer = dustVao = null;
    const last = making ?? now;
    now = null;
    if (last) load(last.beast, last.coat);
  }, { signal: off.signal });

  return {
    show: (beast, coat = 0) => load(beast, coat),
    coat: (n) => { const one = making ?? now; if (one) load(one.beast, n); },
    act: start,
    hold(on) { held = on; last = 0; again(); },
    set(next) { Object.assign(o, next); canvas.style.cursor = o.drag ? 'grab' : ''; count = 0; again(); },
    stop() {
      off.abort();
      watch.disconnect();
      sized.disconnect();
      cancelAnimationFrame(raf);
      if (making) clearTimeout(making.timer);
      making = null;
      // the canvas keeps its context, so that it can be used again
      if (now) for (const b of now.buffers) g.deleteBuffer(b);
      for (const p of programs.values()) g.deleteProgram(p.use);
      clear();
      if (shades) {
        g.deleteTexture(shades.map);
        g.deleteFramebuffer(shades.frame);
      }
      g.deleteTexture(grain);
      g.deleteBuffer(bones);
      now = shades = grain = bones = null;
    },
  };
}
