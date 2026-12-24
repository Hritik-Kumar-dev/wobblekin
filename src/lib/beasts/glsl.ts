// Shaders for the creatures. Surfaces are written down first (colour, lean, what they are made of and
// how they moved), then lit in high range. Each frame is a slightly different sample of the same
// picture: they are added up over time, which is what makes hair, feathers and shadows soft.

const TOOLS = `
precision highp float; precision highp sampler3D;
uniform sampler3D grain;
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) { vec3 i = floor(p), f = fract(p); return texture(grain, (i + f * f * (3. - 2. * f) + .5) / 64.).r; }
float fbm(vec3 p) { return noise(p) * .5 + noise(p * 2.03 + 3.1) * .27 + noise(p * 4.1 + 8.3) * .15 + noise(p * 8.2 + 1.7) * .08; }
float dither(vec2 p, float n) { return fract(52.9829189 * fract(dot(p + 5.588238 * n, vec2(.06711056, .00583715)))); }
void frameOf(vec3 n, out vec3 a, out vec3 b) { float s = n.z >= 0. ? 1. : -1., k = -1. / (s + n.z), m = n.x * n.y * k; a = vec3(1. + s * n.x * n.x * k, s * m, -s * n.x); b = vec3(m, s + n.y * n.y * k, -n.y); }`;

/** Joints of now and of a moment ago: three rows each. */
const BONES = `
layout(std140) uniform Bones { vec4 bone[768]; };
vec3 put(int set, float t, float fur, out vec3 n, out vec3 f) {
  vec4 a = vec4(0.), b = vec4(0.), c = vec4(0.);
  for (int i = 0; i < 4; i++) {
    int k = int(joints[i]) * 6 + set;
    a += pulls[i] * bone[k]; b += pulls[i] * bone[k + 1]; c += pulls[i] * bone[k + 2];
  }
  vec4 h = vec4(p, 1.);
  vec3 w = vec3(dot(a, h), dot(b, h), dot(c, h));
  n = normalize(lean.xyz); f = normalize(flowIn.xyz + 1e-5);
  n = normalize(vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n)));
  f = normalize(vec3(dot(a.xyz, f), dot(b.xyz, f), dot(c.xyz, f)));
  // loose ends: a slow swell and a quick flutter
  float flex = max(0., flowIn.w);
  float u = t * 2.1 + dot(p, vec3(2.3, 1.7, 2.9)), v = t * 5.3 + dot(p, vec3(7.1, 9.2, 5.3));
  w += flex * breeze * (n * (sin(u) * .11 + sin(v) * .035) + cross(n, f) * (cos(u * .83) * .06 + cos(v * 1.1) * .02));
  if (fur > 0.) w += (n * stand * (1. - .3 * fur) + f * (1. - stand * .6) * fur - vec3(0., .12, 0.) * fur) * tint.a * furry * fur;
  return w;
}`;
const CORNER = `
layout(location = 0) in vec3 p;
layout(location = 1) in vec2 uvIn;
layout(location = 2) in vec4 lean;
layout(location = 3) in vec4 tint;
layout(location = 4) in vec4 flowIn;
layout(location = 5) in uvec4 joints;
layout(location = 6) in vec4 pulls;
uniform mat4 lens, seenNow, seenThen;
uniform float time, then, shells, layer, furry, breeze, stand;`;

export const SKIN_V = `#version 300 es
precision highp float;
${CORNER}
out vec3 vN, vF, vG, vC, vP, vW, vNow, vThen; out vec4 uv;
flat out int matter;
${BONES}
void main() {
  matter = int(floor(lean.w * 127. + .5));
  float fur = matter == 3 && gl_InstanceID > 0 ? (float(gl_InstanceID) - 1. + layer) / max(1., shells - 1.) : 0.;
  vec3 n, f, w0 = put(3, then, fur, n, f), w = put(0, time, fur, n, f);
  vN = n; vF = f; vG = flowIn.xyz; vC = tint.rgb; vP = p; vW = w; uv = vec4(uvIn, tint.a, fur);
  vNow = (seenNow * vec4(w, 1.)).xyw; vThen = (seenThen * vec4(w0, 1.)).xyw;
  gl_Position = lens * vec4(w, 1.);
}`;

/** The outline of things that are cut out of a card: true where there is nothing. */
const SHAPES = `
float featherWide(float v) { return smoothstep(-.03, .22, v) * sqrt(max(0., 1. - pow(v, 7.))) * mix(1., .86, v); }
float lockWide(float v) { return pow(max(0., 1. - v), .6) * smoothstep(-.08, .12, v); }`;

/** What the key light sees: depth alone. */
export const SHADE_V = `#version 300 es
precision highp float;
${CORNER}
out vec4 uv; out vec3 vP; flat out int matter;
${BONES}
void main() {
  matter = int(floor(lean.w * 127. + .5));
  vec3 n, f, w = put(0, time, matter == 3 ? layer : 0., n, f);
  uv = vec4(uvIn, tint.a, 0.); vP = p;
  gl_Position = lens * vec4(w, 1.);
}`;
export const SHADE_F = `#version 300 es
${TOOLS}
in vec4 uv; in vec3 vP; flat in int matter;
uniform float tick;
${SHAPES}
void main() {
  if (matter == 2 && abs(uv.x) > featherWide(uv.y)) discard;
  if (matter == 4 && (abs(uv.x) > lockWide(uv.y) || dither(gl_FragCoord.xy, tick) > .72)) discard;
  // see-through things throw half a shadow
  if (matter == 6 && dither(gl_FragCoord.xy, tick) > mix(.8, .22, uv.y)) discard;
  if (matter == 7 && dither(gl_FragCoord.xy, tick) > .82) discard;
}`;

export const SKIN_F = `#version 300 es
${TOOLS}
in vec3 vN, vF, vG, vC, vP, vW, vNow, vThen; in vec4 uv;
flat in int matter;
uniform vec3 eyeAt;
uniform float time, heat, furFine, gloss, tick, pebble;
layout(location = 0) out vec4 color;   // colour, roughness
layout(location = 1) out vec4 lean;    // which way it faces, which way its hair lies, whether it is hair
layout(location = 2) out vec4 about;   // glow, lets light through, shine, room for light
layout(location = 3) out vec4 moved;
${SHAPES}
vec2 fold(vec2 v) { return (1. - abs(v.yx)) * vec2(v.x >= 0. ? 1. : -1., v.y >= 0. ? 1. : -1.); }
vec2 pack(float v) { float k = clamp(v * .5 + .5, 0., 1.) * 255.; return vec2(floor(k) / 255., fract(k)); }
/** Tilt the surface the way a height map says, in the units of the world. */
vec3 bump(vec3 n, float h) {
  vec3 a = dFdx(vW), b = dFdy(vW), r = cross(b, n), q = cross(n, a);
  float d = dot(a, r);
  vec3 g = (d < 0. ? -1. : 1.) * (dFdx(h) * r + dFdy(h) * q);
  return normalize(abs(d) * n - g + n * 1e-12);
}
/** Scales that lie like roof tiles. Returns the rim, a number for each scale, and the place on it. */
vec4 tiles(vec2 g) {
  float row = floor(g.x); g.y += .5 * mod(row, 2.);
  vec2 e = vec2(fract(g.x), fract(g.y) - .5);
  float arc = e.x - (1. - 4. * e.y * e.y) * .5;
  vec2 own = arc < 0. ? vec2(e.x + .5, e.y) : vec2(e.x - .5, e.y);
  return vec4(arc, hash(vec3(row + (arc < 0. ? 0. : 1.), floor(g.y + (arc < 0. ? 0. : .5)), 3.)), own);
}
void main() {
  vec3 n = normalize(vN), f = normalize(vF), c = vC, look = normalize(eyeAt - vW);
  float extra = uv.z, fur = uv.w;
  bool thin = matter == 2 || matter == 4 || matter == 6 || matter == 7;
  if (thin && dot(n, look) < 0.) n = -n;
  vec3 s = normalize(cross(n, f)), hair = f;
  float rough = .6, glow = 0., through = 0., shine = 0., open = 1., kind = 1.;
  if (matter == 3) {
    // hairs: grain smeared along the way they lie. The longer ones reach the outer layers.
    vec3 q = vP * furFine, g = normalize(vG) * 1.5;
    float k = 0.;
    for (int i = -2; i <= 2; i++) k += noise(q + g * float(i));
    k = clamp((k * .2 - .5) * 2.7 + .5, 0., 1.);
    float tuft = noise(vP * furFine * .13 + 5.);
    if (fur > 0. && k < .16 + .80 * fur - .16 * tuft) discard;
    float deep = mix(.68, 1., smoothstep(.7, .12, extra));
    c *= mix(deep, 1.08, smoothstep(0., .75, fur + (k - .5) * .35)) * (.88 + .20 * k);
    c = mix(c, c * vec3(1.10, 1.02, .90) + .02, smoothstep(.45, .9, tuft) * .35);
    n = normalize(n + s * (k - .5) * .55 + (noise(vP * 22.) - .5) * f * .25);
    hair = normalize(f + n * .22 + s * (k - .5) * .35);
    rough = .62; open = mix(.82, 1., fur); through = .30; kind = .67;
  } else if (matter == 1) {
    vec4 t = tiles(uv.xy);
    float soft = 1. - extra, rim = smoothstep(.13, .0, abs(t.x)), up = smoothstep(.5, -.05, length((t.zw - vec2(.18, 0.)) * vec2(.9, 1.25)));
    // each one a shallow dish with fine growth lines
    float rays = noise(vec3(atan(t.w, t.z + .55) * 26., t.y * 40., length(t.zw + vec2(.5, 0.)) * 3.));
    float rings = noise(vec3(length(t.zw + vec2(.5, 0.)) * 26., t.y * 40., 2.));
    n = bump(n, (up * .55 + (rays * .10 + rings * .08) * up - rim * .30) * .010 * soft * (1. + (1. - gloss) * .6));
    n = normalize(n + s * t.w * .30 * soft - f * (t.z - .2) * .28 * soft);
    c *= mix(1., (.74 + .42 * t.y) * (.90 + .16 * rays), soft);
    c *= 1. - mix(.52, .30, gloss) * rim * soft;
    c = mix(c, c * vec3(1.12, 1.04, .86) + .05 * gloss, up * soft * .6);
    rough = mix(mix(.40, .24, gloss) + .14 * t.y * gloss, .46, extra); shine = mix(.10, .62, gloss) * soft + .05; open = 1. - .35 * rim * soft;
  } else if (matter == 11) {
    // a snake's back: long lozenges, each standing free of the next where the skin is stretched
    float belly = smoothstep(.60, .72, extra), free = smoothstep(.0, .5, extra) * (1. - belly);
    vec2 g = uv.xy, a = vec2(floor(g.x), 0.), pick = vec2(0.); float best = 9., second = 9.;
    for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
      float row = a.x + float(i), col = floor(g.y - .5 * mod(row, 2.)) + float(j);
      vec2 o = g - vec2(row + .5, col + .5 + .5 * mod(row, 2.));
      float d = abs(o.x) * .62 + abs(o.y) * .98 + .22 * length(o);
      if (d < best) { second = best; best = d; pick = o; a.y = hash(vec3(row, col, 1.)); } else if (d < second) second = d;
    }
    float gap = second - best, seam = smoothstep(mix(.03, .20, free), mix(.17, .34, free), gap);
    float ridge = smoothstep(.12, .0, abs(pick.y)) * smoothstep(.55, .1, abs(pick.x));
    // broad plates underneath, one behind the other
    float band = fract(uv.x * .5), lip = smoothstep(.0, .10, band) * smoothstep(1., .93, band);
    float h = mix(seam * .8 + ridge * .10, lip * .7 + band * .35, belly);
    n = bump(n, h * .0062);
    vec3 skin = mix(c * .34, vec3(.80, .74, .62) * .5, free * .45);
    c = mix(mix(skin, c * (.80 + .36 * a.y) * (1. + .12 * ridge), seam), c * mix(.55, 1.02, lip), belly);
    float side = smoothstep(.5, .0, length(pick));
    c *= mix(.92 + .12 * side, 1., belly);
    rough = mix(.62, .30, mix(seam, lip, belly)); shine = .12; open = mix(.55, 1., mix(seam, lip, belly));
  } else if (matter == 2) {
    float side = abs(uv.x), v = uv.y, w = featherWide(v);
    // barbs leave the quill at an angle and come apart here and there
    float barb = v * 46. - side * 11. + extra * 7.;
    float split = noise(vec3(v * 15. - side * 3.8, sign(uv.x) * 3. + extra * 31., extra * 19.));
    float ragged = noise(vec3(barb * 1.7, extra * 40., 9.)) * .07;
    if (side > w * (1. - ragged - .62 * smoothstep(.66, .86, split) * smoothstep(.15, .6, v))) discard;
    // lines finer than a pixel fade out
    float far = 1. - smoothstep(.25, .7, fwidth(barb)), line = sin(barb * 6.2831) * far;
    float down = smoothstep(.34, .05, v);
    n = normalize(n + s * sign(uv.x) * (side * .42 - .12) + f * line * .13);
    c *= .93 + .10 * line + (noise(vec3(barb * .45, extra * 50., sign(uv.x))) - .5) * .20;
    c *= mix(.58, 1.06, smoothstep(0., .5, v));
    float quill = smoothstep(.085, .03, side) * (1. - v * .75);
    c = mix(c, mix(c * .45, c * .8 + .22, .55), quill * .8);
    hair = normalize(f * .55 + s * sign(uv.x) * .85);
    rough = .44; through = .42; shine = .08; open = mix(.55, 1., smoothstep(0., .6, v)) * (1. - .25 * down); kind = .67;
    if (heat <= 0.) {
      // the colour is in the build of the feather, so it turns from gold through green to blue
      float turn = 1. - max(0., dot(n, look)), green = smoothstep(.02, .16, c.g - max(c.r, c.b * .55));
      c = mix(c, vec3(c.r * .45, c.g * .88, c.g * .62 + c.b * .6), green * smoothstep(.15, .85, turn + (v - .5) * .3));
      c += green * vec3(.10, .07, 0.) * smoothstep(.35, .0, turn);
      shine = .08 + green * .35; rough = .40 - green * .08;
    } else {
      float burn = smoothstep(.55, 1.12, v + (fbm(vec3(vP.xy * 5., v * 3. - time * 1.6)) - .5) * .9);
      glow = heat * (burn * burn * .42 + quill * .10 * (.6 + .4 * sin(time * 3. + v * 9.)));
      c = mix(c, mix(vec3(1., .26, .03), vec3(1., .74, .22), burn), burn * .45 * step(.5, heat));
    }
  } else if (matter == 4) {
    // a lock is many hairs: each ends where it likes
    float v = uv.y, w = lockWide(v), e = abs(uv.x) / max(.02, w);
    if (e > 1.) discard;
    float k = noise(vec3(uv.x * 4.5 + extra * 53., v * .9, extra * 37.)) * .45 + noise(vec3(uv.x * 11. + extra * 91., v * 1.3, extra * 17.)) * .55;
    if (k < mix(.26, .54, v * v) + .26 * e * e) discard;
    c *= mix(.62, 1.08, smoothstep(0., .7, v)) * (.60 + .80 * k);
    c = mix(c, c * vec3(1.16, 1.05, .86) + .015, smoothstep(.55, .75, k) * v);
    n = normalize(n + s * (uv.x * .55 + (k - .5) * 1.1));
    hair = normalize(f + s * (k - .5) * .5);
    rough = .42; through = .42; open = mix(.55, 1., smoothstep(0., .8, v)); kind = .67;
  } else if (matter == 5) {
    // the iris sits behind a clear dome, so it slides under it as the eye turns
    vec3 a = normalize(cross(vec3(0., 1., 0.), f)), b = cross(f, a);
    float up = dot(n, f);
    vec3 in_ = refract(-look, n, .75);
    vec2 q = uv.xy + vec2(dot(in_, a), dot(in_, b)) / max(.35, -dot(in_, f)) * .16 * step(0., up);
    float r = length(q), t = atan(q.y, q.x);
    float slit = length(q * vec2(mix(1., 2.7, extra), mix(1., .86, extra)));
    float pupil = smoothstep(mix(.235, .30, extra), mix(.205, .27, extra), slit);
    float fibre = noise(vec3(cos(t) * 9., sin(t) * 9., r * 3.)) * .5 + noise(vec3(cos(t) * 27., sin(t) * 27., r * 2.)) * .5;
    float ring = smoothstep(.36, .20, r);
    vec3 iris = c * c * (.38 + 1.25 * fibre) + c * vec3(.42, .30, .16) * ring * (.4 + fibre);
    iris *= mix(1., .16, smoothstep(.40, .555, r)) * mix(1.25, .62, smoothstep(-.45, .45, q.y));
    vec3 white = mix(vec3(.50, .42, .36), vec3(.20, .11, .09), smoothstep(.6, 1., r));
    c = sqrt(mix(mix(iris, white, smoothstep(.55, .60, r)), vec3(.003), max(pupil, smoothstep(.045, .0, abs(r - .565)) * .8)));
    // light gathers on the side away from the lamp
    glow = (1. - max(pupil, smoothstep(.48, .56, r))) * smoothstep(.2, -.45, q.y) * .10;
    n = normalize(mix(n, n + f * .35, smoothstep(.62, .3, length(uv.xy))));
    rough = .045; shine = .04;
  } else if (matter == 6) {
    float v = uv.y, rays = 4. + extra * 26.;
    // rays that fork on their way out, with film between them
    float x = uv.x * rays, fork = smoothstep(.45, .75, v);
    float one = abs(fract(x) - .5) * 2., two = abs(fract(x * 2.) - .5) * 2.;
    float ray = smoothstep(.70, .96, mix(one, two, fork)), joint = smoothstep(.75, 1., abs(fract(v * 26. + floor(x) * .37) - .5) * 2.);
    float tear = noise(vec3(floor(x * 2.) * 1.7 + extra * 20., 2.5, 4.)), side = abs(uv.x);
    if (v > .975 - .022 * tear * (1. - ray) - .10 * side * side * side || side > .995) discard;
    float veil = mix(.97, .30, smoothstep(.02, .85, v)) + .40 * ray;
    if (dither(gl_FragCoord.xy, tick) > veil) discard;
    c = mix(c, c * 1.10 + .10, ray * .5) * (1. - .16 * ray * joint);
    n = bump(n, ray * .0035 + noise(vP * vec3(9., 30., 30.)) * .003);
    rough = .28; through = .9; shine = .06; kind = .33;
  } else if (matter == 7) {
    // a wing's skin: veins that branch, wrinkles that run between the bones
    vec3 q = vP * 4.6 + (noise(vP * 9.) - .5) * 1.1;
    float run = uv.x * 3. + (noise(vec3(uv.y * 2.4, uv.x * 2., 3.)) - .5) * 1.3, branch = uv.x * 8. + uv.y * 1.6 + (noise(vec3(uv.y * 5., uv.x * 5., 8.)) - .5) * 2.;
    float vein = 1. - smoothstep(.02, .10, abs(fract(run) - .5)), twig = (1. - smoothstep(.03, .14, abs(fract(branch) - .5))) * smoothstep(.1, .4, uv.y);
    float web = max(vein * .7, twig * .45), crease = noise(vec3(uv.x * 34., uv.y * 2.2, 5.)) * .6 + noise(vec3(uv.x * 90., uv.y * 5., 2.)) * .4;
    c *= mix(1., .74, web * .8) * (.80 + .34 * noise(vP * 3.1 + 9.)) * (.92 + .16 * crease);
    n = bump(n, web * .0050 + crease * .0042 + noise(vP * 60.) * .0011 + noise(q * 2.) * .004);
    rough = .46; through = .85 - .4 * web; shine = .05;
  } else if (matter == 9) {
    float ridge = noise(vec3(uv.x * 30., 1., 1.)) * .6 + noise(vec3(uv.x * 83., 4., 1.)) * .4, chip = noise(vP * vec3(90., 30., 90.));
    c *= .66 + .38 * ridge + .16 * chip;
    n = bump(n, ridge * .0040 + chip * .0010);
    rough = .30 + .22 * chip; shine = .05; through = .15;
  } else if (matter == 10) {
    // hide: a plate for every cell, large ones among small, wherever the surface goes
    vec3 q = vP * pebble + (noise(vP * pebble * .22) - .5) * 1.6, id = floor(q), to = vec3(0.); float a = 9., b = 9., who = 0.;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = id + vec3(x, y, z), o = g + .5 + (vec3(hash(g), hash(g + 7.), hash(g + 13.)) - .5) * .85 - q;
      float d = length(o) - hash(g + 21.) * .22;
      if (d < a) { b = a; a = d; to = o; who = hash(g + 3.); } else if (d < b) b = d;
    }
    float gap = smoothstep(.02, .26, b - a), soft = 1. - extra, fine = noise(vP * pebble * 5.);
    n = bump(n, (gap * .30 - dot(to, to) * .22 + fine * .035) / pebble * soft);
    c *= mix(1., (.34 + .66 * gap) * (.76 + .42 * who) * (.92 + .16 * fine), soft);
    c = mix(c, c * 1.12 + .035, smoothstep(.55, .05, length(to)) * soft * .7);
    rough = mix(.62, .38, gap); shine = .06; open = mix(1., .5 + .5 * gap, soft);
  } else if (matter == 8) {
    glow = extra; rough = .5;
  } else {
    // bare skin: leathery when dry, slick when wet
    float cob = (1. - smoothstep(0., .30, abs(noise(vP * 120.) - .5))) * (1. - extra * .8), fine = noise(vP * 210.);
    c *= (.88 + .20 * fine) * (1. - .25 * cob);
    n = bump(n, (fine * .5 - cob * .8) * .0016);
    rough = mix(.62, .20, extra); shine = .05; through = .25;
  }
  vec2 o = n.xy / (abs(n.x) + abs(n.y) + abs(n.z));
  if (n.z < 0.) o = fold(o);
  vec3 a, b;
  frameOf(n, a, b);
  color = vec4(c, rough);
  lean = vec4(o * .5 + .5, atan(dot(hair, b), dot(hair, a)) / 6.2831853 + .5, kind);
  about = vec4(glow, through, shine, open);
  vec2 m = (vNow.xy / vNow.z - vThen.xy / vThen.z) * .5;
  moved = vec4(pack(m.x), pack(m.y));
}`;

export const FLAT = `#version 300 es
out vec2 at;
void main() { at = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(at * 2. - 1., 0., 1.); }`;

export const LIGHT = `#version 300 es
${TOOLS}
in vec2 at;
uniform sampler2D colors, leans, abouts, depths, shades;
uniform mat4 lens, back, sun;
uniform vec3 eyeAt, keyDir, keyTone, rimDir, rimTone, skyHigh, skyLow, skyGlow, lampAt, lampTone, earth;
uniform vec4 frame;     // pixels wide and high, height of the floor, whether there is a backdrop
uniform vec3 feet[8];
uniform vec2 sunny;     // how deep the light's view is, and how wide
uniform float time, reach, water, tick, soil, bokeh;
out vec4 result;
vec3 placeAt(vec2 uv, float d) { vec4 h = back * vec4(vec3(uv, d) * 2. - 1., 1.); return h.xyz / h.w; }
vec3 room(vec3 r, float rough) {
  vec3 c = mix(skyLow, skyHigh, smoothstep(-.6, .8, r.y)) * 1.15;
  c = mix(c, c + skyGlow * .5, smoothstep(.35, .0, abs(r.y)));
  // big soft lamps, blurred by how rough the surface is
  float k = max(0., dot(r, keyDir)), m = max(0., dot(r, rimDir));
  c += keyTone * smoothstep(.90 - rough * .8, .985, k) * mix(2.6, .30, rough);
  c += rimTone * smoothstep(.86 - rough * .8, .98, m) * mix(1.4, .25, rough);
  // under water light comes from everywhere
  return water > 0. ? mix(c, vec3(dot(c, vec3(.4))) * vec3(1.12, 1.06, 1.) + .06, .75) : c;
}
/** How much of the key light arrives: soft where what is in the way is far off, and thinned out by hair. */
float sunlight(vec3 p, vec3 n, bool hair, float turn) {
  vec3 u = (sun * vec4(p + n * .010 * reach, 1.)).xyz * .5 + .5;
  if (any(lessThan(u, vec3(0.))) || any(greaterThan(u, vec3(1.)))) return 1.;
  float z = u.z - .0016, sum = 0., many = 0.;
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 2.399963 + turn, r = sqrt((float(i) + .5) / 6.) * .055 / sunny.y;
    float e = textureLod(shades, u.xy + vec2(cos(a), sin(a)) * r, 0.).r;
    if (e < z) { sum += e; many++; }
  }
  if (many < .5) return 1.;
  float wide = clamp((z - sum / many) * sunny.x * .11, .004, .07) / sunny.y, lit = 0.;
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.399963 + turn * 1.7, r = sqrt((float(i) + .5) / 12.) * wide;
    float e = textureLod(shades, u.xy + vec2(cos(a), sin(a)) * r, 0.).r;
    lit += hair ? exp(-max(0., z - e) * sunny.x * 17.) : step(z, e);
  }
  return lit / 12.;
}
float ripples(vec2 p) {
  float a = 0.; mat2 m = mat2(.8, -.6, .6, .8);
  for (int i = 0; i < 3; i++) { p = m * p * 1.4; a += abs(sin(p.x + sin(p.y * 1.3 + time * .7) + time * .5)); }
  return pow(1. - a / 3., 4.) * 5.;
}
/** The place it lives, far out of focus. */
vec3 backdrop(vec2 uv) {
  vec2 q = (uv - vec2(.5, .52)) * vec2(frame.x / frame.y, 1.);
  float r = length(q);
  if (water > 0.) {
    vec3 c = mix(skyLow, skyHigh, smoothstep(.0, 1., uv.y)) * .55 + skyGlow * exp(-r * r * 6.5) * .5;
    float beam = fbm(vec3(q.x * 3.2 + q.y * 1.3, time * .12, 1.)) * smoothstep(-.6, .6, q.y);
    c += skyHigh * beam * beam * 1.9;
    float weed = noise(vec3(q.x * 3.1 + sin(q.y * 3. + time * .3) * .12, q.y * .7, 4.));
    return c * mix(1., .42, smoothstep(.52, .74, weed) * smoothstep(.25, -.5, q.y));
  }
  float leaf = fbm(vec3(q * 1.5 + 3., 2.)), far = fbm(vec3(q.x * 2.6, q.y * 5.2, 6.));
  vec3 c = mix(skyLow * .7 + skyGlow * .20, skyHigh * .8, smoothstep(-.42, .55, q.y + (leaf - .5) * .5));
  c = mix(c, skyGlow * .85, smoothstep(.40, .72, far) * smoothstep(.42, -.18, abs(q.y + .06)) * .8);
  c *= mix(.55, 1.18, smoothstep(.30, .66, leaf));
  c += skyGlow * exp(-r * r * 5.) * .22;
  // points of light swell into discs
  for (int k = 0; k < 2; k++) {
    float size = k == 0 ? 3.7 : 7.; vec2 g = q * size + float(k) * 7.3 + floor(skyHigh.xy * 61.), id = floor(g), e = fract(g) - .5;
    float h = hash(vec3(id, float(k) + 2.)), h2 = hash(vec3(id, float(k) + 5.));
    vec2 o = e - (vec2(h, h2) - .5) * .45; float d = length(o), wide = mix(.16, .30, h2);
    float disc = smoothstep(wide, wide - .11, d) * (.7 + .3 * smoothstep(wide * .4, wide, d));
    c += mix(skyGlow, skyHigh + rimTone * .3, h2) * disc * smoothstep(.66, 1., h) * bokeh * (.7 + .3 * sin(time * .4 + h * 40.)) * smoothstep(-.32, .12, q.y);
  }
  return max(c, 0.);
}
float bumps(vec2 g) {
  if (soil < 1.5) return fbm(vec3(g * 3.2, 1.)) * .05 + fbm(vec3(g * 21., 2.)) * .016 + smoothstep(.74, .95, noise(vec3(g * 26., 7.))) * .012;
  if (soil < 2.5) return fbm(vec3(g * 1.7, 1.)) * .10 + noise(vec3(g * 9., 2.)) * .012 + noise(vec3(g * 60., 5.)) * .003;
  float crack = abs(noise(vec3(g * 1.9 + fbm(vec3(g * 6., 8.)) * .5, 3.)) - .5) * 2.;
  return fbm(vec3(g * 3.1, 1.)) * .10 + smoothstep(0., .10, crack) * .014 + fbm(vec3(g * 17., 2.)) * .026;
}
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  float d = texelFetch(depths, px, 0).r, turn = dither(gl_FragCoord.xy, tick) * 6.2831853;
  vec3 p = placeAt(at, d), ray = normalize(p - eyeAt);
  if (d >= 1.) {
    bool scene = frame.w > .5;
    vec3 c = scene ? backdrop(at) : vec3(0.);
    float a = frame.w;
    if (frame.z > -90. && ray.y < -.01) {
      // the ground, close by sharp and lit like everything else, further off lost in the blur
      vec3 g = eyeAt + ray * (frame.z - eyeAt.y) / ray.y;
      float far = length(g.xz), fade = exp(-far * far * .16), under = 0.;
      for (int i = 0; i < 8; i++) { vec2 o = (g.xz - feet[i].xy) / max(.001, feet[i].z); under += step(.002, feet[i].z) * exp(-dot(o, o) * 1.8) * .55; }
      float open = 1. - min(.88, under), lit = sunlight(g, vec3(0., 1., 0.), false, turn);
      if (scene) {
        float e = .012, h = bumps(g.xz);
        vec3 n = normalize(vec3(h - bumps(g.xz + vec2(e, 0.)), e, h - bumps(g.xz + vec2(0., e))));
        float grit = noise(vec3(g.xz * 90., 1.)), stain = fbm(vec3(g.xz * 1.3, 9.));
        vec3 tone = earth * mix(.62, 1.3, stain) * (.80 + .40 * grit) * (.72 + 5. * h);
        vec3 lamp = lampAt - g;
        vec3 floorTone = tone * (keyTone * max(0., dot(n, keyDir)) * lit * 1.5 + (skyHigh * .8 + skyLow * .5 + skyGlow * .25) * open);
        floorTone += tone * lampTone * max(0., dot(n, normalize(lamp))) / (.25 + dot(lamp, lamp)) * 1.4;
        if (soil > 1.5 && soil < 2.5) floorTone += keyTone * lit * step(.985, hash(floor(vec3(g.xz * 240., 1.)))) * .7;
        if (soil > 2.5) floorTone += room(reflect(ray, n), .45) * .05 * open;
        c = mix(c, floorTone, smoothstep(.02, .55, fade));
      } else a = max(under * .75, (1. - lit) * .42) * smoothstep(.05, .5, fade);
    }
    result = vec4(c, a);
    return;
  }
  vec4 raw = texelFetch(colors, px, 0), what = texelFetch(abouts, px, 0), leaned = texelFetch(leans, px, 0);
  vec3 c = raw.rgb * raw.rgb; // painted colours to light
  float rough = raw.a;
  vec2 o = leaned.xy * 2. - 1.;
  vec3 n = vec3(o, 1. - abs(o.x) - abs(o.y));
  float under = max(0., -n.z); n.x += n.x >= 0. ? -under : under; n.y += n.y >= 0. ? -under : under;
  n = normalize(n);
  bool hairy = leaned.a > .5 && leaned.a < .9;
  vec3 v = -ray;
  float nv = max(dot(n, v), 0.02);
  // creases gather shade
  float unitPx = frame.y * lens[1][1] * .5 / length(p - eyeAt), ao = 0., wide = .24 * reach;
  for (int i = 0; i < 12; i++) {
    float t = (float(i) + .5) / 12., a = float(i) * 2.399963 + turn;
    ivec2 q = clamp(px + ivec2(vec2(cos(a), sin(a)) * t * wide * unitPx), ivec2(0), ivec2(frame.xy) - 1);
    float e = texelFetch(depths, q, 0).r;
    if (e >= 1.) continue;
    vec3 w = placeAt((vec2(q) + .5) / frame.xy, e) - p;
    float len = length(w) + 1e-4;
    ao += max(0., dot(n, w) / len - .10) * smoothstep(wide * 2., wide * .3, len);
  }
  ao = clamp(1. - ao / 12. * 2.3, 0., 1.) * what.a;
  // the ground throws some light back up
  vec3 bounce = frame.z > -90. ? earth * (keyTone * .30 + skyHigh * .3) : water > 0. ? mix(vec3(dot(skyHigh, vec3(.55))) * vec3(1.1, 1.02, .92), skyHigh, .15) : skyLow;
  float shade = sunlight(p, n, hairy, turn), through = what.g, nl = dot(n, keyDir);
  vec3 sky = mix(mix(skyLow, bounce, water > 0. ? 1. : .6), water > 0. ? mix(skyHigh, bounce, .4) : skyHigh, n.y * .5 + .5), col;
  if (hairy) {
    vec3 a, b;
    frameOf(n, a, b);
    float w = (leaned.z - .5) * 6.2831853;
    vec3 t = a * cos(w) + b * sin(w), h = normalize(keyDir + v), h2 = normalize(rimDir + v);
    float tl = dot(t, keyDir), across = sqrt(max(0., 1. - tl * tl)), lit = clamp((nl + .40) / 1.40, 0., 1.);
    lit = lit * mix(1., across, .55) * shade;
    col = c * (keyTone * lit * 1.9 + (sky * .95 + skyGlow * .15) * ao);
    // two glints for each hair: a sharp one off its skin, and a tinted one from inside
    float g1 = dot(normalize(t - n * .10), h), g2 = dot(normalize(t + n * .16), h);
    float s1 = pow(max(0., 1. - g1 * g1), 46.), s2 = pow(max(0., 1. - g2 * g2), 11.);
    col += keyTone * lit * (s1 * (.05 + c * .22) + s2 * c * .55) * (1. - rough * .5) * 1.5;
    // sun behind it sets the edges alight
    float g3 = dot(t, h2), halo = pow(1. - nv, 2.2) * smoothstep(-.4, .6, dot(n, rimDir));
    float thru = pow(clamp(dot(ray, rimDir), 0., 1.), 3.);
    col += rimTone * (c * 1.25 + .035) * (halo * 1.35 + thru * through * 1.2 + pow(max(0., 1. - g3 * g3), 20.) * .16 * max(0., dot(n, rimDir))) * mix(.35, 1., ao);
    col += room(reflect(ray, n), .6) * (what.b * c * .9 + .015) * ao;
  } else {
    float wrap = mix(.10, .5, through), lit = clamp((nl + wrap) / (1. + wrap), 0., 1.) * mix(1., shade, .96);
    col = c * (keyTone * lit * 1.8 + (sky * .90 + skyGlow * .15) * ao);
    // light that comes through from behind
    float behind = pow(clamp(dot(ray, normalize(rimDir - n * .25)), 0., 1.), 2.) + max(0., dot(-n, keyDir)) * .5;
    col += c * mix(vec3(1.), normalize(c + .02) * 1.6, .8) * through * (rimTone * behind * .9 + keyTone * max(0., -nl) * .55);
    // a rim that lifts it off the backdrop
    float edge = pow(1. - nv, 3.6) * smoothstep(-.35, .7, dot(n, rimDir));
    col += rimTone * (c * 1.1 + .05) * edge * 1.3 * mix(.4, 1., ao);
    // shine
    vec3 h = normalize(keyDir + v);
    float al = rough * rough, a2 = al * al, nh = max(dot(n, h), 0.), dd = nh * nh * (a2 - 1.) + 1.;
    float spec = a2 / (3.14159 * dd * dd) * .25 / mix(nv, 1., .5);
    vec3 f0 = mix(vec3(.04), c, min(1., what.b * 1.6)), fresnel = f0 + (1. - f0) * pow(1. - nv, 5.) * (1. - rough * .85);
    col += keyTone * min(spec, 16.) * f0 * lit * 3.4 * shade;
    col += room(reflect(ray, n), rough) * fresnel * mix(ao, 1., .25 * step(rough, .1));
  }
  // the creature's own lamp: fire, a glowing throat, a lantern
  vec3 toLamp = lampAt - p; float l2 = dot(toLamp, toLamp);
  col += c * lampTone * (max(0., dot(n, toLamp / sqrt(l2 + 1e-4))) * .8 + .2 + through * .3) / (.12 + l2 / (reach * reach)) * ao;
  if (water > 0.) col += c * keyTone * ripples(p.xz * 5. + p.y * 2.) * max(0., n.y + .2) * .55;
  col += c * what.r * 2.2;
  result = vec4(col, 1.);
}`;

/** Add this frame to the ones before it, each spot followed back to where it was. */
export const SETTLE = `#version 300 es
precision highp float;
in vec2 at;
uniform sampler2D fresh, past, depths, moves, leans;
uniform mat4 back, seenNow, seenThen;
uniform vec3 eyeAt;
uniform vec4 frame;
uniform vec2 share;    // how much of the new picture to take, and whether everything stands still
out vec4 result;
float top(vec3 c) { return max(c.r, max(c.g, c.b)); }
vec4 squash(vec4 c) { return vec4(c.rgb / (1. + top(c.rgb)), c.a); }
vec4 before(vec2 uv) {
  // a sharp curve through sixteen texels, in five looks
  vec2 size = vec2(textureSize(past, 0)), p = uv * size, c = floor(p - .5) + .5, f = p - c;
  vec2 a = f * (-.5 + f * (1. - .5 * f)), b = 1. + f * f * (-2.5 + 1.5 * f), d = f * (.5 + f * (2. - 1.5 * f)), e = f * f * (-.5 + .5 * f), m = b + d;
  vec2 u = (c - 1.) / size, v = (c + d / m) / size, w = (c + 2.) / size;
  vec4 r = textureLod(past, vec2(v.x, u.y), 0.) * m.x * a.y + textureLod(past, vec2(u.x, v.y), 0.) * a.x * m.y + textureLod(past, v, 0.) * m.x * m.y
    + textureLod(past, vec2(w.x, v.y), 0.) * e.x * m.y + textureLod(past, vec2(v.x, w.y), 0.) * m.x * e.y;
  return max(r / (m.x * a.y + a.x * m.y + m.x * m.y + e.x * m.y + m.x * e.y), 0.);
}
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy), last = ivec2(frame.xy) - 1, near = px;
  vec4 now = squash(texelFetch(fresh, px, 0)), one = vec4(0.), two = vec4(0.);
  float d = 2., veil = 0.;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) {
    ivec2 q = clamp(px + ivec2(x, y), ivec2(0), last);
    vec4 c = squash(texelFetch(fresh, q, 0));
    one += c; two += c * c;
    float e = texelFetch(depths, q, 0).r;
    if (e < d) { d = e; near = q; }
    veil += step(abs(texelFetch(leans, q, 0).a - .33), .1);
  }
  // fins are drawn as dots, so many for how thick they are: smear those together
  now = mix(now, one / 9., min(.85, veil * .3));
  vec2 way = vec2(0.);
  if (d < 1.) { vec4 m = texelFetch(moves, near, 0); way = vec2(m.x * 255. + m.y, m.z * 255. + m.w) / 255. * 2. - 1.; way = abs(way.x) + abs(way.y) < 1e-4 ? vec2(0.) : way; }
  else if (frame.z > -90.) {
    vec4 h = back * vec4(at * 2. - 1., 1., 1.); vec3 ray = normalize(h.xyz / h.w - eyeAt);
    if (ray.y < -.01) { vec4 g = vec4(eyeAt + ray * (frame.z - eyeAt.y) / ray.y, 1.), a = seenNow * g, b = seenThen * g; way = (a.xy / a.w - b.xy / b.w) * .5; }
  }
  vec2 from = at - way;
  float take = share.x;
  if (any(lessThan(from, vec2(0.))) || any(greaterThan(from, vec2(1.)))) take = 1.;
  vec4 old = squash(before(from));
  if (share.y < .5) {
    // what is no longer there may not linger
    one /= 9.; vec4 wide = sqrt(max(two / 9. - one * one, 0.)) * 1.35 + .002;
    old = clamp(old, one - wide, one + wide);
    take = max(take, min(.35, length(way * frame.xy) * .006));
  }
  vec4 c = mix(old, now, take);
  result = vec4(c.rgb / max(1e-3, 1. - top(c.rgb)), c.a);
}`;

export const DUST_V = `#version 300 es
precision highp float;
layout(location = 0) in vec4 at;     // place, size
layout(location = 1) in vec4 tone;   // colour, strength
layout(location = 2) in vec4 more;   // kind, age 0 to 1, seed, turn
layout(location = 3) in vec4 way;    // speed, stretch
uniform mat4 lens, eye;
out vec2 q; out vec4 vTone; out vec4 vMore; out float depth;
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  float c = cos(more.w), s = sin(more.w);
  vec2 o = mat2(c, s, -s, c) * q;
  vec3 right = vec3(eye[0][0], eye[1][0], eye[2][0]), up = vec3(eye[0][1], eye[1][1], eye[2][1]);
  if (way.w > 0.) {
    // streaks point the way they fly
    vec2 d = vec2(dot(way.xyz, right), dot(way.xyz, up)); float l = length(d);
    vec2 u = l > .0001 ? d / l : vec2(0., 1.);
    o = u * q.y * (1. + way.w * l) + vec2(-u.y, u.x) * q.x;
  }
  vec3 w = at.xyz + (right * o.x + up * o.y) * at.w;
  if (more.x > 1.5 && more.x < 2.5) { float k = cos(more.w * 1.7 + more.z * 9.); w = at.xyz + (right * o.x * k + up * o.y + cross(right, up) * o.x * sin(more.w * 1.7 + more.z * 9.)) * at.w; }
  if (more.x > 5.5 && more.x < 6.5) w = at.xyz + vec3(o.x, 0., o.y) * at.w;
  gl_Position = lens * vec4(w, 1.);
  depth = gl_Position.z / gl_Position.w * .5 + .5;
  vTone = tone; vMore = more;
}`;

export const DUST_F = `#version 300 es
${TOOLS}
in vec2 q; in vec4 vTone; in vec4 vMore; in float depth;
uniform sampler2D depths;
uniform mat4 back;
uniform vec3 keyTone;
uniform float time;
out vec4 result;
float deep(float d) { vec4 h = back * vec4(0., 0., d * 2. - 1., 1.); return -h.z / h.w; }
void main() {
  int kind = int(vMore.x + .5);
  float age = vMore.y, seed = vMore.z, r = length(q);
  if (r > 1. && kind != 2) discard;
  float behind = texelFetch(depths, ivec2(gl_FragCoord.xy), 0).r;
  if (depth > behind) discard;
  float soft = clamp((deep(behind) - deep(depth)) * 7., 0., 1.);
  vec3 c = vTone.rgb; float a = vTone.a;
  if (kind == 0) {
    // a tongue of flame, eaten away as it ages
    vec2 u = q * vec2(1.35 + .9 * max(q.y, 0.), .95);
    u.x += (noise(vec3(q.y * 2.2 - time * 2.6, seed * 50., 1.)) - .5) * .7 * (q.y * .5 + .5);
    float n = fbm(vec3(u.x * 2.1, u.y * 1.3 - time * 2.4, seed * 40.));
    float body = 1. - length(u) + (n - .5) * .85 - age * .45;
    float f = smoothstep(.0, .75, body) * smoothstep(1., .7, r);
    float core = smoothstep(.42, 1., body);
    vec3 col = mix(c * vec3(1., .42, .22), c, f) + core * mix(c, vec3(1., .92, .7), .7) * 1.5;
    result = vec4(col * f * a * soft * (1. - age) * 1.25, 0.);
  } else if (kind == 1) {
    float f = exp(-r * r * 9.) + .35 * exp(-r * r * 60.);
    result = vec4(c * f * a * 3.5, 0.);
  } else if (kind == 2) {
    float w = (1. - q.y * q.y) * (.52 + .20 * q.y);
    if (abs(q.x) > w) discard;
    float k = (.62 + .38 * (q.y * .5 + .5)) * (1. - .28 * exp(-abs(q.x) * 14.));
    result = vec4(c * c * k * (keyTone * .85 + .25), 1.) * a;
  } else if (kind == 3) {
    float rim = pow(r, 5.) * (1. - smoothstep(.93, 1., r));
    float shine = smoothstep(.20, .05, length(q - vec2(-.38, .42))) + .4 * smoothstep(.12, .03, length(q - vec2(.42, -.40)));
    vec3 film = .6 + .4 * cos(6.2831 * (vec3(0., .33, .67) + q.y * .6 + seed));
    result = vec4((c * film * rim * 1.1 + shine * 1.6 + c * .05) * a, .10 * a);
  } else if (kind == 4) {
    float f = exp(-r * r * 5.) * soft * a;
    result = vec4(c * f, f * .6);
  } else if (kind == 5) {
    float n = fbm(vec3(q * 1.5, seed * 30. + time * .15));
    float f = smoothstep(1., .1, r + (n - .5) * .9) * a * soft;
    result = vec4(c * f, f);
  } else if (kind == 6) {
    float f = exp(-pow((r - .86) * 13., 2.)) + .22 * smoothstep(.4, .86, r) * step(r, .86);
    result = vec4(c * f * a * (1. - age), 0.);
  } else {
    vec2 u = abs(q);
    float f = exp(-r * r * 26.) + .8 * exp(-u.x * 26. - u.y * 2.6) + .8 * exp(-u.y * 26. - u.x * 2.6);
    result = vec4(c * f * a * 2.2 * (1. - smoothstep(.7, 1., r)), 0.);
  }
}`;

export const SHRINK = `#version 300 es
precision highp float;
in vec2 at; uniform sampler2D from; uniform float first; out vec4 result;
vec3 pick(vec2 o) { vec3 c = textureLod(from, at + o, 0.).rgb; return first > .5 ? min(c, vec3(24.)) : c; }
void main() {
  vec2 s = 1. / vec2(textureSize(from, 0));
  vec3 c = pick(vec2(0.)) * 4.;
  c += pick(s * vec2(1.)) + pick(s * vec2(-1., 1.)) + pick(s * vec2(1., -1.)) + pick(s * vec2(-1.));
  c /= 8.;
  if (first > .5) { float b = max(c.r, max(c.g, c.b)); c *= smoothstep(1.05, 3.2, b); }
  result = vec4(c, 1.);
}`;
export const GROW = `#version 300 es
precision highp float;
in vec2 at; uniform sampler2D from; out vec4 result;
vec3 pick(vec2 o) { return textureLod(from, at + o, 0.).rgb; }
void main() {
  vec2 s = 1. / vec2(textureSize(from, 0));
  vec3 c = pick(s * vec2(2., 0.)) + pick(s * vec2(-2., 0.)) + pick(s * vec2(0., 2.)) + pick(s * vec2(0., -2.));
  c += 2. * (pick(s) + pick(-s) + pick(s * vec2(1., -1.)) + pick(s * vec2(-1., 1.)));
  result = vec4(c / 12., 1.);
}`;
export const FINISH = `#version 300 es
${TOOLS}
in vec2 at; uniform sampler2D from, bloom; uniform vec4 frame; uniform float time, haze; out vec4 result;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main() {
  vec2 uv = at, s = 1. / vec2(textureSize(from, 0));
  // hot air bends what is behind it
  if (haze > 0.) { vec3 b = textureLod(bloom, uv, 0.).rgb; float k = min(1., b.r * .7) * haze; uv += (vec2(noise(vec3(at * 34., time * 3.)), noise(vec3(at * 34. + 9., time * 3.))) - .5) * .006 * k; }
  vec4 c = textureLod(from, uv, 0.);
  // a little sharper, without halos round the bright spots
  vec3 round_ = min(textureLod(from, uv + vec2(s.x, 0.), 0.).rgb, 4.) + min(textureLod(from, uv - vec2(s.x, 0.), 0.).rgb, 4.) + min(textureLod(from, uv + vec2(0., s.y), 0.).rgb, 4.) + min(textureLod(from, uv - vec2(0., s.y), 0.).rgb, 4.);
  c.rgb = max(c.rgb + clamp((min(c.rgb, 4.) - round_ * .25) * .55, -c.rgb * .4, c.rgb * .4), 0.);
  vec3 raw = (c.rgb + textureLod(bloom, at, 0.).rgb * .15) * .92;
  // bright orange should stay orange: half of the curve goes by the strongest colour, not by each
  float most = max(raw.r, max(raw.g, raw.b)) + 1e-5;
  vec3 col = mix(film(raw), raw / most * film(vec3(most)).r, .55);
  col = mix(vec3(dot(col, vec3(.3, .59, .11))), col, .94);
  col = sqrt(col);
  col = mix(col, col * col * (3. - 2. * col), .26);
  if (frame.w > .5) {
    vec2 q = at - .5;
    col *= 1. - dot(q, q) * .60;
    col += (hash(vec3(gl_FragCoord.xy, floor(time * 24.))) - .5) * .016;
    result = vec4(col, 1.);
  } else {
    float a = clamp(max(c.a, max(col.r, max(col.g, col.b)) * 1.1 - .03), 0., 1.);
    result = vec4(min(col, vec3(a)), a);
  }
}`;

/** How far away things are, softly and without hair: the shape that engraved lines wrap around. */
export const FORM = `#version 300 es
precision highp float;
in vec2 at; uniform sampler2D depths, past; uniform vec3 range; out vec4 result;
void main() {
  vec2 s = 1. / vec2(textureSize(depths, 0)), sum = vec2(0.);
  for (int i = 0; i < 16; i++) {
    float z = textureLod(depths, at + (vec2(i & 3, i >> 2) - 1.5) * 2. * s, 0.).r;
    if (z < 1.) sum += vec2(2. * range.x * range.y / (range.y + range.x - (z * 2. - 1.) * (range.y - range.x)), 1.);
  }
  result = mix(textureLod(past, at, 0.), vec4(sum / 16., 0., 1.), range.z);
}`;

/** The same picture, printed: cut in lines like a banknote, or as dots in two inks. */
export const PRINT = `#version 300 es
${TOOLS}
in vec2 at; uniform sampler2D from, bloom, form, depths; uniform vec4 frame, ground; uniform vec3 inkA, inkB; uniform vec2 kind; out vec4 result;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
vec4 seen(vec2 uv) {
  vec4 c = textureLod(from, uv, 0.); vec2 s = 1.2 / vec2(textureSize(from, 0));
  vec3 round_ = min(textureLod(from, uv + vec2(s.x, 0.), 0.).rgb, 4.) + min(textureLod(from, uv - vec2(s.x, 0.), 0.).rgb, 4.) + min(textureLod(from, uv + vec2(0., s.y), 0.).rgb, 4.) + min(textureLod(from, uv - vec2(0., s.y), 0.).rgb, 4.);
  vec3 col = sqrt(film(max(c.rgb + clamp((min(c.rgb, 4.) - round_ * .25) * 1.5, -c.rgb * .7, c.rgb * .7), 0.) * .92 + textureLod(bloom, uv, 0.).rgb * .12));
  return vec4(col, clamp(max(c.a, max(col.r, max(col.g, col.b)) * 1.1 - .03), 0., 1.));
}
/** One set of lines: how much of this spot is ink. */
float cut(float p, float wide) { float w = min(fwidth(p) * 1.1, 1.2), d = abs(fract(p) - .5) * 2.; return mix(clamp((wide - d) / (w * 2.) + .5, 0., 1.) * step(.004, wide), wide, smoothstep(.55, 1.1, w)); }
/** One screen of dots, turned. */
float dots(vec2 p, float a, float much) {
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * p; float v = (cos(q.x * 6.28318) + cos(q.y * 6.28318)) * .25 + .5, w = fwidth(q.x) * 3.;
  return smoothstep(-w, w, much * (1. + 2. * w) - w - v) * step(.012, much);
}
void main() {
  // measured in the page's own pixels
  vec2 px = (gl_FragCoord.xy - ground.xy) / frame.z;
  float gap = kind.y;
  if (kind.x < 1.5) {
    vec4 c = seen(at);
    vec2 t = 1.4 / vec2(textureSize(form, 0)), sum = vec2(0.);
    for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) sum += textureLod(form, at + vec2(x, y) * t, 0.).rg * exp(-float(x * x + y * y) * .3);
    float deep = sum.y > .001 ? (ground.z - sum.x / sum.y) * ground.w * step(textureLod(depths, at, 0.).r, .99999) : 0.;
    // every part of it gets its own light and dark, or a dark coat would be one flat patch
    const vec3 Y = vec3(.3, .59, .11);
    float near = dot(c.rgb, Y), wide = 0., much = 0., hand = noise(vec3(px * .045, 2.)) - .5;
    for (int i = 0; i < 12; i++) {
      float r = sqrt((float(i) + .5) / 12.) * 26. * frame.z, k = float(i) * 2.39996;
      vec4 o = textureLod(from, at + vec2(cos(k), sin(k)) * r / frame.xy, 0.);
      float w = smoothstep(.1, .7, o.a); wide += sqrt(dot(film(o.rgb * .92), Y)) * w; much += w;
    }
    wide = much > .01 ? wide / much : near;
    float lit = clamp(mix(near, .5 + (near - wide) * 1.9, .42) + (near - wide) * .5, 0., 1.);
    // light ink on a dark ground is scratched out of it instead
    bool scratch = dot(inkA, Y) > .5;
    float tone = clamp(scratch ? lit * 1.06 : (1. - lit) * 1.02, 0., 1.);
    tone = mix(tone, smoothstep(0., 1., tone), .55) * smoothstep(.1, .7, c.a);
    float a = (px.y + px.x * .22 + deep * .6) / gap + hand * .5, b = (px.x * .8 - px.y * .72 + deep * .4) / gap + hand * .4, d = (px.x * .95 + px.y * .62 - deep * .3) / gap;
    // in the light the lines break up, in the dark others cross them
    float dash = smoothstep(-.1, .1, fract((px.x - px.y * .2) / gap * .32 + hash(vec3(floor(a), 1., 1.))) - (1. - tone * 6.5));
    float ink = cut(a, smoothstep(.03, .8, tone) * .82) * mix(dash, 1., smoothstep(.1, .17, tone));
    ink = max(ink, cut(b, smoothstep(.46, .95, tone) * .66));
    ink = max(ink, cut(d, smoothstep(.7, 1., tone) * .8));
    ink = max(ink, smoothstep(.94, .985, tone));
    ink *= .93 + .07 * noise(vec3(px * .6, 5.));
    result = vec4(inkA * ink, ink);
  } else {
    // two inks, each on its own plate and never quite in line
    vec2 off = vec2(1.6, -1.1) * frame.z / frame.xy * gap * .45;
    vec4 one = seen(at), two = seen(at + off);
    vec3 la = log(max(inkA, .02)), lb = log(max(inkB, .02));
    float aa = dot(la, la), bb = dot(lb, lb), ab = dot(la, lb), det = max(aa * bb - ab * ab, 1e-3);
    vec3 x = log(max(pow(one.rgb, vec3(.8)), .015)), y = log(max(pow(two.rgb, vec3(.62)), .015));
    float a = (dot(x, la) * bb - dot(x, lb) * ab) / det, b = (dot(y, lb) * aa - dot(y, la) * ab) / det;
    a = clamp(a * .92, 0., 1.) * smoothstep(.1, .8, one.a); b = clamp(b * .78, 0., 1.) * smoothstep(.1, .8, two.a);
    // sparks are light, and light cannot be printed: they go down as solid ink
    float spark = 1. - smoothstep(.0, .6, textureLod(from, at + off, 0.).a);
    b = mix(b, smoothstep(.12, .6, max(two.r, max(two.g, two.b))), spark); a *= 1. - spark;
    // on dark paper the first ink is a light one: it prints the lights, and the other stays out of the shadows
    bool scratch = dot(inkA, vec3(.3, .59, .11)) > .5;
    if (scratch) { a = smoothstep(.5, 1.05, dot(one.rgb, vec3(.3, .59, .11))) * smoothstep(.1, .8, one.a) * .9; b = smoothstep(.05, .75, max(two.r, max(two.g, two.b))) * smoothstep(.1, .8, max(two.a, spark)); }
    vec2 p = px / gap;
    float ga = noise(vec3(px * .9, 3.)), gb = noise(vec3(px * .9, 9.)), wide = noise(vec3(px * .02, 1.));
    a = dots(p, .26, a) * (.9 + .1 * wide) * (1. - smoothstep(.86, .95, ga) * .5);
    b = dots(p, 1.31, b) * (.9 + .1 * wide) * (1. - smoothstep(.86, .95, gb) * .5);
    float bare = (1. - a) * (1. - b);
    result = vec4(scratch ? inkA * a + inkB * b * (1. - a) : mix(vec3(1.), inkA, a) * mix(vec3(1.), inkB, b) - bare, 1. - bare);
  }
}`;
