/**
 * How the characters move, as CSS. CharacterStyles puts it on the page.
 * Nothing here applies when someone asks for reduced motion.
 */
type Motion = {
  /** The animation shorthand without its name. `mix` is the character's own offset, so a crowd never moves in step. */
  timing: string
  frames: string
  /** The point it grows or turns from. The middle when left out. */
  origin?: string
  /** Anything else the rule needs. */
  also?: string
}

const mix = 'var(--delay,0s)'
const turn = (by: string) => `calc(var(--i,0)*${by})`

/** The whole icon acts out its mood. The names are the ones in moods.ts. Nothing swings faster than about once a second: in a pile that looks like twitching. */
const BODIES: Readonly<Record<string, Motion>> = {
  'is-happy': { timing: `1.1s ${mix} infinite ease-in-out`, frames: '50%{transform:translateY(-6%) scale(.98,1.03)}0%,100%{transform:scale(1.03,.97)}' },
  'is-laughing': { timing: `.8s ${mix} infinite ease-in-out`, frames: '25%{transform:rotate(-3deg) translateY(-3%)}75%{transform:rotate(3deg) translateY(-3%)}' },
  'is-angry': {
    timing: `2.4s ${mix} infinite ease-in-out`,
    frames: '0%,40%,100%{transform:none}55%{transform:translateX(-2%) rotate(-2.5deg)}70%{transform:translateX(2%) rotate(2.5deg)}85%{transform:translateX(-1%) rotate(-1deg)}',
  },
  'is-furious': {
    timing: `1.1s ${mix} infinite ease-in-out`,
    frames: '0%,100%{transform:rotate(-2deg) scale(1.02,.98)}50%{transform:translateY(-3%) rotate(2deg) scale(.99,1.03)}',
  },
  'is-sad': { timing: `3.2s ${mix} infinite ease-in-out`, frames: '0%,100%{transform:rotate(-2deg)}50%{transform:rotate(-4deg) scale(1.03,.95)}' },
  'is-crying': { timing: `.9s ${mix} infinite ease-in-out`, frames: '0%,100%{transform:none}30%{transform:scale(.98,1.03)}60%{transform:scale(1.03,.95)}' },
  'is-in-love': { timing: `.95s ${mix} infinite ease-in-out`, frames: '0%,45%,100%{transform:none}25%{transform:scale(1.06)}60%{transform:scale(1.04)}' },
  'is-starstruck': { timing: `.95s ${mix} infinite ease-in-out`, frames: '0%,45%,100%{transform:none}25%{transform:scale(1.06)}60%{transform:scale(1.04)}' },
  'is-shocked': {
    timing: `1.9s ${mix} infinite ease-in-out`,
    frames: '0%,22%,100%{transform:none}5%{transform:scale(1.06,.9)}11%{transform:translateY(-10%) scale(.95,1.07)}18%{transform:scale(1.04,.95)}',
  },
  'is-sleepy': { timing: `3.4s ${mix} infinite ease-in-out`, frames: '50%{transform:scale(1.03,1.05) rotate(2deg)}' },
  'is-nervous': { timing: `1s ${mix} infinite ease-in-out`, frames: '0%,100%{transform:translateX(-1.4%) rotate(-1deg)}50%{transform:translateX(1.4%) rotate(1deg)}' },
  'is-dizzy': { timing: `2.2s ${mix} infinite ease-in-out`, frames: '0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}' },
  'is-cool': { timing: `1.3s ${mix} infinite ease-in-out`, frames: '0%,100%{transform:rotate(-2deg)}50%{transform:translateY(2%) rotate(3deg) scale(1.02,.97)}' },
  'is-smug': { timing: `3.4s ${mix} infinite ease-in-out`, frames: '0%,20%,100%{transform:none}45%,75%{transform:rotate(5deg)}' },
  'is-suspicious': { timing: `3.4s ${mix} infinite ease-in-out`, frames: '0%,20%,100%{transform:none}45%,75%{transform:rotate(-5deg)}' },
  'is-winking': { timing: `1.8s ${mix} infinite ease-in-out`, frames: '0%,30%,100%{transform:none}45%,65%{transform:rotate(-6deg) scale(1.03)}' },
}

/** Parts that turn around a point their own markup sets. */
const PINNED: Readonly<Record<string, Motion>> = {
  eye: { timing: `5.2s ${mix} infinite`, frames: '0%,95%,100%{transform:scaleY(1)}97.5%{transform:scaleY(.08)}' },
  spin: { timing: '9s infinite linear', frames: 'to{transform:rotate(360deg)}' },
  leg: { timing: '.5s infinite alternate ease-in-out', frames: 'from{transform:rotate(-13deg)}to{transform:rotate(13deg)}' },
}

const PARTS: Readonly<Record<string, Motion>> = {
  // The face
  brow: { timing: '.8s infinite ease-in-out', frames: '50%{transform:translateY(12%)}' },
  jump: { timing: '1.9s infinite ease-out', frames: '0%,24%,100%{transform:none}10%{transform:translateY(-55%)}' },
  lip: { timing: '.5s infinite alternate ease-in-out', frames: 'from{transform:scale(1.03,.86)}to{transform:scale(.97,1.08)}' },
  tear: { timing: '.9s infinite ease-in', frames: '0%{transform:scale(.3);opacity:0}30%{opacity:1}100%{transform:translateY(190%);opacity:0}' },
  stream: { timing: '.5s infinite alternate ease-in-out', origin: '50% 0', frames: 'from{transform:scaleY(.86)}to{transform:scaleY(1.14)}' },
  sweat: { timing: '1.5s infinite ease-in', frames: '0%{transform:translateY(-40%) scale(.5);opacity:0}25%{opacity:1}100%{transform:translateY(130%);opacity:0}' },
  beat: { timing: '.95s infinite ease-in-out', frames: '0%,100%{transform:none}30%{transform:scale(1.2)}' },
  vein: { timing: '.5s infinite ease-in-out', frames: '0%,100%{transform:none}30%{transform:scale(1.2)}' },
  float: { timing: '2.2s infinite ease-out', frames: '0%{transform:translateY(40%) scale(.5);opacity:0}25%{opacity:1}100%{transform:translateY(-130%) scale(1.15);opacity:0}' },
  bubble: { timing: '3.4s infinite ease-in-out', origin: '0 50%', frames: '0%,100%{transform:scale(.35)}50%{transform:scale(1.2)}' },
  orbit: { timing: '1.4s infinite ease-in-out', frames: '0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg) translateY(-12%)}' },
  puff: { timing: '.9s infinite ease-out', frames: '0%{transform:scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(var(--away),-9px) scale(1.2);opacity:0}' },
  shades: { timing: '3.9s infinite ease-in-out', frames: '0%,70%,100%{transform:none}78%,88%{transform:translateY(30%) rotate(-3deg)}' },
  // The icons
  type: { timing: `4s ${turn('.35s')} infinite steps(9)`, origin: '0 50%', frames: '0%{transform:scaleX(0)}35%,92%{transform:none}100%{transform:scaleX(0)}' },
  caret: { timing: '1s infinite steps(1)', frames: '50%{opacity:0}' },
  dash: { timing: '1s infinite linear', frames: 'to{stroke-dashoffset:-26}' },
  scribble: { timing: '2.6s infinite ease-in-out', also: 'stroke-dasharray:100', frames: '0%{stroke-dashoffset:100}55%,85%{stroke-dashoffset:0}100%{stroke-dashoffset:-100}' },
  blob: { timing: `2.4s ${turn('.18s')} infinite ease-in-out`, frames: '50%{transform:scale(1.16,1.1)}' },
  lift: { timing: '1.8s infinite ease-in-out', frames: '50%{transform:translateY(5px)}' },
  cursor: { timing: '2.6s infinite ease-in-out', frames: '0%,100%{transform:none}40%,70%{transform:translate(-5px,-6px)}55%{transform:translate(-5px,-6px) scale(.84)}' },
  squeeze: { timing: '1.1s infinite ease-in-out', frames: '50%{transform:translateX(var(--by,-3px))}' },
  wiggle: { timing: '.7s infinite alternate ease-in-out', origin: '50% 100%', frames: 'from{transform:rotate(-7deg)}to{transform:rotate(7deg)}' },
  key: { timing: `1.8s ${turn('.2s')} infinite ease-out`, frames: '0%,14%,100%{transform:none}7%{transform:translateY(2.5px) scale(.93)}' },
  steam: {
    timing: `2.4s ${turn('-.8s')} infinite ease-in-out`,
    frames: '0%{transform:translateY(5px) scaleY(.7);opacity:0}45%{opacity:1}100%{transform:translateY(-6px);opacity:0}',
  },
  led: { timing: `1.2s ${turn('.19s')} infinite steps(1)`, frames: '50%{opacity:.25}' },
  flame: { timing: '.36s infinite alternate ease-in-out', origin: '50% 0', frames: 'from{transform:scale(.92,.82)}to{transform:scale(1.06,1.12)}' },
  slide: { timing: '3s infinite ease-in-out', frames: '0%,20%,100%{transform:none}50%,75%{transform:translateX(-22px)}' },
  rise: { timing: '1.3s infinite ease-in-out', frames: '50%{transform:translateY(-4px)}' },
}

/** Words added to a part to change its rule. */
const VARIANTS = '.ch .later{animation-delay:-.6s}.ch .fast{animation-duration:1.3s}.ch .back{animation-direction:alternate-reverse}.ch .right{--by:3px}'

/** A small, own origin instead of the whole drawing's. */
const boxed = (origin = '50% 50%') => `transform-box:fill-box;transform-origin:${origin};`

function rule(selector: string, name: string, { timing, frames, also }: Motion, box = '') {
  return `${selector}{${box}animation:ch-${name} ${timing}${also ? `;${also}` : ''}}@keyframes ch-${name}{${frames}}`
}

function motionCss() {
  const rules = [
    ...Object.entries(BODIES).map(([name, motion]) => rule(`.ch.${name}`, name, motion, boxed('50% 88%'))),
    ...Object.entries(PINNED).map(([name, motion]) => rule(`.ch .${name}`, name, motion)),
    ...Object.entries(PARTS).map(([name, motion]) => rule(`.ch .${name}`, name, motion, boxed(motion.origin))),
  ]
  return `@media (prefers-reduced-motion:no-preference){${rules.join('')}${VARIANTS}}`
}

/** For the page: size, the eyes that follow the pointer (--look-x and --look-y come from use-gaze, from -1 to 1), and all motion. */
export const PAGE_CSS =
  'svg.ch{display:block;width:100%;height:100%;overflow:visible}' +
  '.ch .pupil{transform:translate(calc(var(--look-x,0)*var(--reach)*1px),calc(var(--look-y,0)*var(--reach)*1px))}' +
  '@media (prefers-reduced-motion:no-preference){.ch .pupil{transition:transform 180ms ease-out}}' +
  motionCss()
