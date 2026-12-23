import type { Look } from './looks.ts';

// Two passes. The first writes down colour, lean and depth; the second reads them back to find
// edges, corners and shadows, and lights the result in the manner of one look.

const NOISE = `
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
// soft dents: smooth everywhere, unlike noise on a grid
vec3 dent(vec3 p) {
  p += 1.3 * sin(p.yzx * .7 + vec3(1.7, 4.1, .3));
  p += .8 * sin(p.zxy * 1.6 + vec3(2.3, .6, 5.2));
  return sin(p + vec3(0., 2., 4.)) * .5 + sin(p.yzx * 2.1 + 1.) * .25;
}
float fbm(vec3 p) { return noise(p) * .55 + noise(p * 2.1 + 3.) * .3 + noise(p * 4.3 + 8.) * .15; }`;

export const BODY = `#version 300 es
precision highp float;
layout(location = 0) in vec3 p;
layout(location = 1) in vec4 lean;
layout(location = 2) in vec4 tint;
layout(location = 3) in vec2 extra;
uniform sampler2D bones;
uniform vec4 pose;   // turn, nod, lean, twist
uniform vec4 frame;  // middle of the picture, half its width and height
uniform vec4 heart;  // what the body turns around, and half its height
uniform vec4 lens;   // distance, near, far, zoom
uniform vec4 jump;   // stretch across, stretch up, step up, spare
uniform float layers;
out vec3 vN; out vec3 vP; out vec3 vC; out float rim; out float fur;
flat out int kind; flat out float id;
void main() {
  int b = int(extra.x + .5);
  vec4 r0 = texelFetch(bones, ivec2(0, b), 0), r1 = texelFetch(bones, ivec2(1, b), 0), r2 = texelFetch(bones, ivec2(2, b), 0);
  kind = int(floor(lean.w * 127. + .5));
  vec3 n = normalize(lean.xyz);
  fur = layers > 1. ? float(gl_InstanceID) / (layers - 1.) : 1.;
  vec3 at = p;
  // fur grows out of the skin; markings and faces sit on top of it, not under it
  if (layers > 1.) at += kind == 0 ? n * fur * 4.2 + vec3(0., -1.4, 0.) * fur * fur : kind == 1 ? n * fur * 2.2 + vec3(0., -.8 * fur * fur, 2.9) : vec3(0., 0., 4.6);
  vP = p; vC = tint.rgb; id = floor(tint.a * 255. + .5); rim = extra.y;
  vec4 h = vec4(at, 1.);
  at = vec3(dot(r0, h), dot(r1, h), dot(r2, h));
  n = vec3(dot(r0.xyz, n), dot(r1.xyz, n), dot(r2.xyz, n));
  at -= heart.xyz;
  // squash from the feet
  at.y = (at.y + heart.w) * jump.y - heart.w; at.xz *= jump.x; at.y += jump.z;
  // the top turns further than the feet
  float a = pose.x + pose.w * clamp(at.y / heart.w, -1., 1.);
  mat3 turn = mat3(cos(a), 0., -sin(a), 0., 1., 0., sin(a), 0., cos(a));
  mat3 nod = mat3(1., 0., 0., 0., cos(pose.y), sin(pose.y), 0., -sin(pose.y), cos(pose.y));
  mat3 tip = mat3(cos(pose.z), sin(pose.z), 0., -sin(pose.z), cos(pose.z), 0., 0., 0., 1.);
  mat3 all = tip * nod * turn;
  at = all * at + heart.xyz; vN = all * n;
  float w = lens.x - at.z;
  float z = (w - lens.y) / (lens.z - lens.y); // even steps of depth
  gl_Position = vec4((at.xy - frame.xy) / frame.zw * lens.x * lens.w, (z * 2. - 1.) * w, w);
}`;

export const bodyPaint = (look: Look) => `#version 300 es
precision highp float;
in vec3 vN; in vec3 vP; in vec3 vC; in float rim; in float fur;
flat in int kind; flat in float id;
layout(location = 0) out vec4 color;
layout(location = 1) out vec4 lean;
layout(location = 2) out vec4 about;
${NOISE}
void main() {
  vec3 n = normalize(vN), c = vC;
  if (n.z < 0.) n.z *= .2; n = normalize(n);
  ${look.fur ? `
  if (kind < 2) {
    vec3 q = vP * 1.15;
    float strand = noise(q) * .6 + noise(q * 2.3 + 4.) * .4;
    float clump = noise(vP * .22);
    if (fur > .02 && strand < .30 + .42 * fur - .08 * clump) discard;
    n = normalize(n + (vec3(noise(q * .8 + 5.), noise(q * .8 + 9.), .5) - .5) * .6);
  } else if (fur < 1.) discard;` : ''}
  if (kind != 2 && kind != 3) { ${look.grain ?? ''} }
  color = vec4(c, float(kind) / 8.);
  lean = vec4(n * .5 + .5, 1.);
  about = vec4(id / 255., fur, rim, 1.);
}`;

export const FLAT = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2. - 1., 0., 1.); }`;

export const light = (look: Look) => `#version 300 es
precision highp float;
uniform sampler2D colors, leans, abouts, depths;
uniform vec4 lens;
uniform vec4 view;   // pixels wide and high, pixels to a unit, line weight in pixels
uniform vec3 toLight;
uniform vec3 ink;
out vec4 result;
${NOISE}
float distanceAt(ivec2 q) { return texelFetch(depths, clamp(q, ivec2(0), ivec2(view.xy) - 1), 0).r; }
// height above the middle of the scene, in the drawing's own units
float high(float d) { return lens.x - mix(lens.y, lens.z, d); }
float hatch(vec2 p, float angle, float gap, float much) {
  if (much <= 0.) return 0.;
  float along = p.x * cos(angle) + p.y * sin(angle), over = p.y * cos(angle) - p.x * sin(angle);
  float row = floor(over / gap);
  float f = abs(fract(over / gap) - .5) * 2.;
  float ends = noise(vec3(along * .11, row * 1.7, 2.));
  return smoothstep(0., .22, much * .62 * (.6 + .8 * ends) - f * .62 + .05);
}
vec3 studio(vec3 r) { return mix(vec3(.30, .24, .32), vec3(1., 1.02, 1.08), smoothstep(-.5, .8, r.y)); }
float windowed(vec3 r) {
  // a soft square lamp up on the left, a thin one low on the right
  vec2 a = abs((r.xy - vec2(-.50, .56)) * mat2(.96, .28, -.28, .96));
  float one = smoothstep(.25, .17, a.x) * smoothstep(.20, .13, a.y) * step(-.2, r.z + .4);
  vec2 b = abs((r.xy - vec2(.80, -.22)) * mat2(.94, -.34, .34, .94));
  return one + .35 * smoothstep(.10, .03, b.x) * smoothstep(.42, .28, b.y);
}
void main() {
  ivec2 q = ivec2(gl_FragCoord.xy);
  vec2 px = gl_FragCoord.xy;
  float unit = view.z;
  float dots = max(3.4 * unit, 5.);
  float d0 = distanceAt(q);
  bool empty = d0 >= 1.;
  vec4 about = texelFetch(abouts, q, 0);
  float edge = 0.;
  ${look.inked ? `
  // ink wherever one form ends and another begins, heavier on the side away from the light
  float mine = empty ? 0. : about.r;
  float w = view.w;
  vec2 shift = vec2(-.22, .22) * w;
  ${look.mono ? 'vec2 wander = (vec2(noise(vec3(px / unit * .09, 1.)), noise(vec3(px / unit * .09, 7.))) - .5) * 2.6 * unit; w *= .55 + .9 * noise(vec3(px / unit * .045, 3.));' : 'vec2 wander = vec2(0.);'}
  for (int i = 0; i < 16; i++) {
    float a = float(i) * .3926991;
    for (int j = 1; j <= 2; j++) {
      ivec2 o = clamp(ivec2(px + shift + wander + vec2(cos(a), sin(a)) * w * float(j) * .5), ivec2(0), ivec2(view.xy) - 1);
      float other = texelFetch(depths, o, 0).r >= 1. ? 0. : texelFetch(abouts, o, 0).r;
      ${look.mono ? 'if (i == 0 && j == 1) mine = texelFetch(depths, clamp(ivec2(px + wander), ivec2(0), ivec2(view.xy) - 1), 0).r >= 1. ? 0. : texelFetch(abouts, clamp(ivec2(px + wander), ivec2(0), ivec2(view.xy) - 1), 0).r;' : ''}
      if (abs(other - mine) > .001) edge = 1.;
    }
  }` : ''}
  if (empty) { result = vec4(ink, 1.) * edge; return; }
  vec4 raw = texelFetch(colors, q, 0);
  vec3 c = raw.rgb;
  int kind = int(raw.a * 8. + .5);
  bool eye = kind == 2, line = kind == 4;
  vec3 n = normalize(texelFetch(leans, q, 0).xyz * 2. - 1.);
  float fur = about.g, rim = about.b;
  vec3 L = normalize(toLight), H = normalize(L + vec3(0., 0., 1.));
  float z0 = high(d0);
  // corners and creases gather shade
  float spin = fract(52.9829189 * fract(dot(px, vec2(.06711056, .00583715))));
  float ao = 0.;
  float wide = 15. * unit;
  for (int i = 0; i < 12; i++) {
    float t = (float(i) + .5) / 12.;
    float a = float(i) * 2.399963 + spin * 6.2831853;
    vec2 o = vec2(cos(a), sin(a)) * t * wide;
    float d = distanceAt(ivec2(px + o));
    if (d >= 1.) continue;
    vec3 v = vec3(o / unit, high(d) - z0);
    float len = length(v) + .001;
    ao += max(0., dot(n, v) / len - .12) * smoothstep(34., 6., len);
  }
  ao = clamp(1. - ao / 12. * 2.1, 0., 1.);
  // walk towards the light and see whether something is in the way
  float shade = 1.;
  for (int i = 0; i < 14; i++) {
    float t = (float(i) + .35 + spin) / 14.;
    vec3 v = L * t * t * 46. + n * .9;
    float d = distanceAt(ivec2(px + v.xy * unit));
    if (d >= 1.) continue;
    float over = high(d) - (z0 + v.z);
    if (over > .5 && over < 30.) shade = min(shade, smoothstep(.55, 1.3, t));
  }
  if (kind == 3) { result = vec4(1.); return; }
  ${look.paint}
  col = clamp(col, 0., 1.);
  result = vec4(mix(col, ink, line ? 0. : edge), 1.);
}`;
