import type { Build } from './model.ts';

export type SolidId = 'clay' | 'comic' | 'toy' | 'plush' | 'balloon' | 'paper' | 'brick' | 'sketch';
export interface Look {
  label: string;
  build: Build;
  fat: number;
  /** One ink colour; fills are ignored. */
  mono?: boolean;
  /** Has a drawn line, so ink and line weight matter. */
  inked?: boolean;
  /** Layers of fur. */
  fur?: number;
  ink?: string;
  /** What the light does, in GLSL. See shaders.ts for what it can use. */
  paint: string;
  /** Roughens the surface before it is lit. */
  grain?: string;
}

/** The three-dimensional styles. Each is a way to build the body and a way to light it. */
export const SOLIDS: Record<SolidId, Look> = {
  clay: {
    label: 'Clay', build: 'puff', fat: 1,
    grain: `
      vec3 a = dent(vP * .085), b = dent(vP * .42 + 7.);
      n = normalize(n + vec3(a.xy * .13 + b.xy * .05, 0.));
      c *= 1. + .025 * a.z + .02 * b.z;`,
    paint: `
      vec3 tone = pow(c, vec3(.92));
      float lit = smoothstep(-.35, 1., dot(n, L)) * mix(.42, 1., shade);
      vec3 col = tone * mix(vec3(.60, .54, .68), vec3(1.13, 1.09, 1.03), lit);
      col *= mix(vec3(.50, .40, .50), vec3(1.), ao);
      col += tone * .16 * pow(1. - max(n.z, 0.), 2.5);
      col += pow(max(dot(n, H), 0.), eye ? 60. : 12.) * (eye ? .7 : .10) * shade;`,
  },
  comic: {
    label: 'Comic', build: 'puff', fat: 1, inked: true,
    paint: `
      float d = dot(n, L) * .5 + .5;
      d *= mix(.55, 1., shade) * mix(.7, 1., ao);
      vec3 dark = c * mix(vec3(.62, .52, .80), vec3(.50, .36, .66), .4);
      // printed dots carry the light into the shadow
      vec2 g = mat2(.7071, -.7071, .7071, .7071) * px / dots;
      float r = length(fract(g) - .5);
      float tone = smoothstep(.62, .40, d);
      float dotted = smoothstep(.06, -.06, r - tone * .72);
      vec3 col = mix(c, dark, max(dotted, step(d, .36)));
      col = mix(col, min(c * 1.08 + .10, 1.), smoothstep(.925, .935, d) * .7);
      if (!eye) col = mix(col, vec3(1.), smoothstep(.982, .987, dot(n, H)) * step(.6, shade) * .92);
      if (eye) col = c + smoothstep(.93, .95, dot(n, H)) * .85;
      if (line) col = ink;`,
  },
  toy: {
    label: 'Toy', build: 'puff', fat: 1.04,
    paint: `
      vec3 tone = c * c;
      float lit = max(dot(n, L), 0.) * shade;
      vec3 sky = mix(vec3(.42, .36, .46), vec3(.86, .92, 1.), n.y * .5 + .5);
      vec3 col = tone * (lit * vec3(.95, .9, .82) + sky * .62 * mix(.35, 1., ao));
      col += tone * vec3(1., .55, .45) * .10 * smoothstep(.0, -.6, dot(n, L));
      float f = .045 + .55 * pow(1. - max(n.z, 0.), 5.);
      vec3 r = reflect(vec3(0., 0., -1.), n);
      col += studio(r) * f * mix(.3, 1., ao) + pow(max(dot(n, H), 0.), 190.) * 1.6 * shade;
      col += windowed(r) * .42;
      col = sqrt(col);`,
  },
  plush: {
    label: 'Plush', build: 'puff', fat: 1.08, fur: 12,
    paint: `
      vec3 tone = c;
      if (eye || line) {
        vec3 r = reflect(vec3(0., 0., -1.), n);
        c = tone * (.45 + .5 * max(dot(n, L), 0.)) + windowed(r) * (eye ? .8 : .1);
      }
      float lit = smoothstep(-.55, 1., dot(n, L)) * mix(.5, 1., shade);
      vec3 col = eye ? c : tone * mix(vec3(.58, .52, .66), vec3(1.14, 1.10, 1.05), lit) * mix(.55, 1., ao);
      if (!eye) col *= mix(.58, 1.10, fur);
      if (!eye) col += (tone * .5 + .2) * .55 * pow(1. - max(n.z, 0.), 2.2) * fur;`,
  },
  balloon: {
    label: 'Balloon', build: 'puff', fat: 1.18,
    grain: `
      // the foil gathers towards its seam
      float w = smoothstep(.55, 1., rim);
      n = normalize(n + vec3(dent(vP * .035).xy * .07 + dent(vP * .16 + 4.).xy * .20 * w, 0.));`,
    paint: `
      vec3 tone = c * c;
      vec3 r = reflect(vec3(0., 0., -1.), n);
      float k = r.y * .5 + .5;
      // a bright room, a dark horizon and a warm floor
      vec3 room = mix(vec3(.20, .16, .24), vec3(.95, .80, .72), smoothstep(.42, .0, k));
      room = mix(room, vec3(.55, .62, .78), smoothstep(.42, .62, k));
      room = mix(room, vec3(1.5), smoothstep(.70, .92, k));
      float f = pow(1. - max(n.z, 0.), 4.);
      vec3 col = mix(tone, vec3(1.), f * .5) * room * 1.25 + tone * .30 * max(dot(n, L), 0.);
      col += windowed(r) * .95 + pow(max(dot(n, H), 0.), 90.) * .9;
      col *= mix(.38, 1., ao) * mix(.72, 1., shade);
      if (line) col = c * c * (.4 + .6 * max(dot(n, L), 0.)) + windowed(r) * .2;
      col = sqrt(col / (1. + col * .18));`,
  },
  paper: {
    label: 'Paper', build: 'card', fat: 1,
    grain: `
      float f = noise(vec3(vP.xy * 1.4, 1.)) * .6 + noise(vec3(vP.x * 3.1, vP.y * 2.3, 4.)) * .4;
      n = normalize(n + vec3(f - .5, noise(vec3(vP.yx * 1.7, 9.)) - .5, 0.) * .22);
      c *= .955 + .09 * f;
      if (kind == 5) c = mix(c, vec3(1.), .55);`,
    paint: `
      vec3 col = c * mix(vec3(.62, .60, .74), vec3(1.05, 1.04, 1.01), mix(.35, 1., shade) * smoothstep(-.3, .75, dot(n, L)));
      col *= mix(vec3(.66, .62, .72), vec3(1.), ao);`,
  },
  brick: {
    label: 'Voxel', build: 'brick', fat: 1,
    grain: `
      // every brick a slightly different batch, with a worn edge
      vec3 q = (vP - vec3(-24., 24., 2.2727273)) / 4.5454545 + .5;
      vec3 e = abs(fract(q) - .5) * (1. - abs(n));
      c *= .955 + .09 * hash(floor(q - n * .5));
      c = mix(c, c * 1.12 + .05, smoothstep(.40, .47, max(e.x, max(e.y, e.z))));`,
    paint: `
      vec3 face = vec3(.80, .98, .92);
      float lit = dot(abs(n) * face, vec3(1.)) * (n.y < -.3 ? .72 : n.x > .3 ? .80 : 1.);
      vec3 col = c * mix(vec3(.62, .56, .76), vec3(1.10, 1.07, 1.03), clamp(lit, 0., 1.) * mix(.45, 1., shade));
      col *= mix(vec3(.55, .50, .66), vec3(1.), ao);`,
  },
  sketch: {
    label: 'Sketch', build: 'puff', fat: 1, mono: true, inked: true, ink: '#1b1a1d',
    paint: `
      float v = dot(c, vec3(.299, .587, .114));
      float d = (dot(n, L) * .55 + .5) * mix(.45, 1., shade) * mix(.45, 1., ao) * mix(.42, 1.05, smoothstep(.12, .62, v));
      if (v < .28) d *= .3;
      // strokes follow the form a little, and wander like a hand
      vec2 at = px / unit + n.xy * 5. + 1.2 * vec2(noise(vec3(px / unit * .05, 1.)), noise(vec3(px / unit * .05, 5.)));
      float s = hatch(at, .72, 3.6, smoothstep(.74, .40, d));
      s = max(s, hatch(at, -.55, 3.9, smoothstep(.46, .18, d)));
      s = max(s, hatch(at, .08, 3.3, smoothstep(.24, .06, d)));
      vec3 col = mix(vec3(1.), ink, s * .82);
      if (eye) col = mix(ink, vec3(1.), smoothstep(.94, .96, dot(n, H)));
      if (line) col = ink;`,
  },
};
