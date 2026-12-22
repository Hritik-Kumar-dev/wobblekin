// How drawings move. A drawing is made of marks, and a mark can belong to moving parts: a tail in a
// cat, a cat in a scene. Everything is plain CSS inside the SVG, so it needs no script.

import type { Character, MotionId, Part } from './types.ts';

/**
 * One rule and one set of keyframes each. `--m` is the distance a part travels, in the drawing's own
 * units. Turning and stretching happen around the part's pivot, set as its transform-origin.
 */
interface Move {
  /** The animation shorthand, without its name. */
  run: string;
  frames: string;
  /** How many jumps a pixel drawing makes between two frames. */
  steps?: number;
}
const both = (from: string, to: string) => `from{transform:${from}}to{transform:${to}}`;
const swing = (deg: number) => both(`rotate(-${deg}deg)`, `rotate(${deg}deg)`);
const SOFT = 'ease-in-out infinite alternate';

export const MOVES: Record<MotionId, Move> = {
  // whole bodies
  breathe: { run: `1.8s ${SOFT}`, frames: both('none', 'scale(1.018,.97)') },
  hop: { run: '1.5s ease-in-out infinite', frames: '0%,50%,to{transform:none}8%{transform:scale(1.05,.92)}26%{transform:translateY(calc(var(--m)*-2.4)) scale(.98,1.04)}43%{transform:scale(1.04,.94)}' },
  waddle: { run: `.7s ${SOFT}`, frames: swing(2.6) },
  sway: { run: `2.6s ${SOFT}`, frames: swing(2.2) },
  tilt: { run: `1.7s ${SOFT}`, frames: swing(3.5) },
  float: { run: `2.4s ${SOFT}`, frames: both('translateY(var(--m)) rotate(-1.2deg)', 'translateY(calc(var(--m)*-1)) rotate(1.2deg)') },
  swim: { run: `2s ${SOFT}`, frames: both('translate(var(--m)) rotate(-1.6deg)', 'translate(calc(var(--m)*-1)) rotate(1.6deg)') },
  rumble: { run: '.32s linear infinite', frames: '0%,to{transform:none}30%{transform:translateY(calc(var(--m)*-.4))}65%{transform:translateY(calc(var(--m)*.12)) rotate(.4deg)}', steps: 1 },
  pulse: { run: `.9s ${SOFT}`, frames: both('none', 'scale(1.07)') },
  squish: { run: `.95s ${SOFT}`, frames: both('scale(.98,1.02)', 'scale(1.045,.94)') },
  spin: { run: '9s linear infinite', frames: 'to{transform:rotate(1turn)}', steps: 24 },
  // parts
  blink: { run: '4.4s linear infinite', frames: '0%,94%,to{transform:none}96.5%{transform:scaleY(.08)}', steps: 1 },
  wag: { run: `.42s ${SOFT}`, frames: swing(9) },
  swing: { run: `1.3s ${SOFT}`, frames: swing(5) },
  wave: { run: `.45s ${SOFT}`, frames: swing(12) },
  flap: { run: `.28s ${SOFT}`, frames: both('none', 'scaleX(.62)') },
  beat: { run: `.16s ${SOFT}`, frames: swing(11) },
  roll: { run: '1.6s linear infinite', frames: 'to{transform:rotate(1turn)}', steps: 8 },
  flicker: { run: `.22s ${SOFT}`, frames: both('scale(1.04,.92)', 'scale(.95,1.1)') },
  fall: { run: '1.1s linear infinite', frames: 'from{transform:translateY(calc(var(--m)*-.6));opacity:0}25%,60%{opacity:1}to{transform:translateY(var(--m));opacity:0}', steps: 4 },
  rise: { run: '2.8s linear infinite', frames: 'from{transform:translateY(calc(var(--m)*.6));opacity:0}25%,60%{opacity:1}to{transform:translateY(calc(var(--m)*-1));opacity:0}', steps: 4 },
  drift: { run: `3.4s ${SOFT}`, frames: both('translate(calc(var(--m)*-1))', 'translate(var(--m))') },
  look: { run: '4.8s ease-in-out infinite', frames: '0%,20%,to{transform:none}26%,48%{transform:translate(var(--m))}54%,78%{transform:translate(calc(var(--m)*-1))}84%{transform:none}', steps: 1 },
  twinkle: { run: `.8s ${SOFT}`, frames: 'from{transform:none}to{transform:scale(.7);opacity:.55}' },
  glow: { run: `1.1s ${SOFT}`, frames: 'from{opacity:1}to{opacity:.35}' },
};
/** The motions that suit a whole drawing, in the order the library offers them. */
export const BODY_MOTIONS = ['breathe', 'hop', 'waddle', 'sway', 'tilt', 'float', 'swim', 'pulse', 'squish', 'spin'] as const satisfies MotionId[];

/** Where a whole body turns or stretches from. Anything else uses its middle. */
const FEET: MotionId[] = ['breathe', 'hop', 'waddle', 'sway', 'squish', 'wave', 'rumble'];
const HUNG = new Set(['sloth', 'spider', 'garland']);

const BY_GROUP: Record<string, MotionId | null> = {
  Animals: 'breathe', Birds: 'breathe', Bugs: 'breathe', 'Sea life': 'swim', Plants: 'sway', Food: 'squish', Characters: 'breathe', Monsters: 'breathe', People: 'breathe',
  Faces: 'tilt', Hands: 'tilt', Places: 'breathe', Vehicles: 'rumble', 'Weather and sky': 'float', Objects: 'tilt', Marks: 'pulse',
  Scenes: null, 'Hero scenes': null, 'Section scenes': null, 'Footer scenes': null,
};
const lists: [MotionId, string][] = [
  ['hop', 'bunny frog kangaroo runner-dog hamster robin chick grin giggle party football'],
  ['waddle', 'penguin panda otter pig crab robot dinosaur turtle pigeon ostrich zombie mummy'],
  ['sway', 'sloth spider coral seahorse skeleton garland umbrella tornado flamingo sailboat clock yogi'],
  ['float', 'bee butterfly dragonfly firefly bat hummingbird ghost fairy witch astronaut super-kid stargazer jellyfish balloon plane ufo submarine rocket planet paper-plane angel moon'],
  ['breathe', 'shell starfish clam hedgehog cactus mushroom bonsai succulent'],
  ['squish', 'slime octopus pufferfish melting snail caterpillar'],
  ['swim', 'mermaid duck swan'],
  ['wave', 'wave high-five'],
  ['pulse', 'big-heart bolt bulb star smitten starstruck heart-hands fist thumbs-up snowflake sun chat'],
  ['spin', 'asterisk swirl burst'],
  ['drift', 'arrow-long arrow-fat divider-wave underline-wave point'],
  ['look', 'cursor magnifier'],
];
const BY_ID = new Map(lists.flatMap(([motion, ids]) => ids.split(' ').map((id): [string, MotionId] => [id, motion])));

/** How this drawing moves as a whole, or null when only its parts do. */
export const bodyMotion = ({ id, group }: Pick<Character, 'id' | 'group'>): MotionId | null => BY_ID.get(id) ?? BY_GROUP[group] ?? null;

/** The same for a drawing that stands in a scene. Things on a table stay on the table. */
export const standingMotion = (c: Pick<Character, 'id' | 'group'>): MotionId => {
  const motion = bodyMotion(c) ?? 'breathe';
  return motion === 'tilt' || motion === 'spin' || motion === 'look' ? 'breathe' : motion;
};

/** A part that carries a whole drawing standing in this box. */
export function bodyPart(motion: MotionId, box: { x0: number; x1: number; y0: number; y1: number }, id = '', delay = 0): Part {
  const y = HUNG.has(id) ? box.y0 : FEET.includes(motion) ? box.y1 : (box.y0 + box.y1) / 2;
  return { motion, x: (box.x0 + box.x1) / 2, y, m: Math.max(box.x1 - box.x0, box.y1 - box.y0) * 0.022, delay };
}

const TRAVELS = new Set<MotionId>((Object.keys(MOVES) as MotionId[]).filter((k) => MOVES[k].frames.includes('--m')));
const n1 = (n: number) => +n.toFixed(1);

/** The opening tag of a part. `cell` turns artboard units into the units of a pixel grid. */
export function open({ motion, x, y, m, delay, back, who }: Part, cell = 1): string {
  const css = [`transform-origin:${n1(x / cell)}px ${n1(y / cell)}px`];
  if (delay) css.push(`animation-delay:${+delay.toFixed(2)}s`);
  if (back) css.push('animation-direction:alternate-reverse');
  if (cell !== 1) css.push(`animation-timing-function:steps(${MOVES[motion].steps ?? 2})`);
  if (TRAVELS.has(motion)) css.push(`--m:${+(m / cell).toFixed(2)}px`);
  return `<g class="wm-${motion}"${who ? ` data-who="${who}"` : ''} style="${css.join(';')}">`;
}

/** The rules for every motion used in this markup, or for all of them. They are the same wherever they are pasted. */
export function motionCss(markup?: string): string {
  const used = (Object.keys(MOVES) as MotionId[]).filter((k) => !markup || markup.includes(`class="wm-${k}"`));
  if (!used.length) return '';
  return `${used.map((k) => `@keyframes wm-${k}{${MOVES[k].frames}}.wm-${k}{animation:wm-${k} ${MOVES[k].run}}`).join('')}@media(prefers-reduced-motion:reduce){[class^=wm-]{animation:none}}`;
}
