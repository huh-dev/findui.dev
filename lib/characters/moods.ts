import { circle, ellipse, f, INK, line, moving, oval, rect, roundRect, SCREEN_LIGHT, shape, SKY, star, turning, WHITE, YELLOW } from './draw'
import type { Paint } from './sticker'

export const MOODS = [
  'happy',
  'angry',
  'laughing',
  'crying',
  'in-love',
  'furious',
  'shocked',
  'sleepy',
  'smug',
  'nervous',
  'dizzy',
  'cool',
  'sad',
  'winking',
  'starstruck',
  'suspicious',
] as const
export type Mood = (typeof MOODS)[number]

const MOUTH = '#5E1526'
const TONGUE = '#FF6B6B'
const IRIS = '#3B78D8'
const HEART = '#F0304E'
const SMOKE = '#D7D3DE'

type FaceOptions = {
  /** From the middle of the face to the middle of an eye. */
  gap?: number
  /** Brows and mouth. Light on a dark screen. */
  ink?: string
  /** Eyelids, a little darker than what the face sits on. */
  lid?: string
  /** From the eyes down to the mouth, in eye sizes. */
  drop?: number
  /** Where hearts, sleep and anger marks appear. */
  markX?: number
  markY?: number
}

type EyeOptions = {
  outline?: number
  /** Its share of the eye: small when scared or furious. */
  iris?: number
  /** Moves the iris sideways or down. */
  look?: number
  down?: number
}

/** An eye that blinks. The pupil moves up to --reach units towards the pointer. */
export function eyeball(x: number, y: number, size: number, { outline = size * 0.17, iris = 0.6, look = 0, down = 0 }: EyeOptions = {}) {
  const r = size * iris
  const [ix, iy] = [x + look, y + down]
  const pupil =
    circle(ix, iy, r, IRIS) + circle(ix, iy, r * 0.68, INK) + circle(ix - r * 0.3, iy - r * 0.38, r * 0.34, WHITE) + circle(ix + r * 0.36, iy + r * 0.36, r * 0.16, WHITE)
  return turning(
    'eye',
    x,
    y,
    `<circle cx="${f(x)}" cy="${f(y)}" r="${f(size)}" fill="${WHITE}" stroke="${INK}" stroke-width="${f(outline)}"/><g class="pupil" style="--reach:${f(size * (1 - iris) * 0.8)}">${pupil}</g>`,
  )
}

/** A face with one of 16 moods. `u` is the size of an eye, and everything else is measured in it. */
export function face(paint: Paint, mood: Mood, x: number, y: number, u: number, options: FaceOptions = {}) {
  const { gap = u * 1.75, ink = INK, lid = SCREEN_LIGHT, drop = 1.75, markX = x + gap + u * 1.7, markY = y - u * 2 } = options
  const left = x - gap
  const right = x + gap
  const lips = y + u * drop
  const thick = u * 0.3
  const both = (draw: (at: number, i: number) => string) => draw(left, 0) + draw(right, 1)

  const eye = (at: number, { size = u, ...rest }: EyeOptions & { size?: number } = {}) => eyeball(at, y, size, { outline: u * 0.17, ...rest })
  const brow = (at: number, tilt: number, height = 1.5, className = '') => {
    const top = y - u * height
    const path = line(`M${f(at - u * 0.95)} ${f(top)}q${f(u * 0.95)} ${f(-u * 0.45)} ${f(u * 1.9)} 0`, u * 0.4, ink, `transform="rotate(${tilt} ${f(at)} ${f(top)})"`)
    return className ? moving(className, path) : path
  }
  const lidOver = (at: number, path: string) => `<g clip-path="${paint.clip(oval(at, y, u * 1.06))}">${shape(path, lid)}</g>`
  /** An upper lid. `slope` above 0 falls to the right, `height` is how far above the middle it stops. */
  const upperLid = (at: number, slope: number, height = 0.1) => {
    const [from, to] = [y - u * (height + 0.75 * slope), y - u * (height - 0.75 * slope)]
    const bend = (to - from) * 0.12
    return (
      lidOver(at, `M${f(at - u * 1.3)} ${f(y - u * 1.4)}H${f(at + u * 1.3)}V${f(to)}L${f(at - u * 1.3)} ${f(from)}z`) +
      line(`M${f(at - u * 0.98)} ${f(from + bend)}L${f(at + u * 0.98)} ${f(to - bend)}`, u * 0.24)
    )
  }
  const lowerLid = (at: number) => lidOver(at, `M${f(at - u * 1.3)} ${f(y + u * 0.5)}H${f(at + u * 1.3)}V${f(y + u * 1.4)}H${f(at - u * 1.3)}z`)
  const curve = (path: string) => line(path, thick, ink)
  const blush = () => both((_, i) => ellipse(i ? right + u * 0.75 : left - u * 0.75, y + u * 1.25, u * 0.55, u * 0.34, '#FF8FA3').replace('/>', ' opacity=".85"/>'))
  const openMouth = (width: number, height: number) => {
    const [w, h] = [u * width, u * height]
    const path = `M${f(x - w)} ${f(lips - u * 0.1)}Q${f(x)} ${f(lips + u * 0.12)} ${f(x + w)} ${f(lips - u * 0.1)}Q${f(x + w * 0.95)} ${f(lips + h)} ${f(x)} ${f(lips + h)}T${f(x - w)} ${f(lips - u * 0.1)}z`
    const inside = ellipse(x, lips + h, w * 0.62, h * 0.5, TONGUE) + rect(x - w, lips - u * 0.3, w * 2, u * 0.52, u * 0.12, WHITE)
    return moving('lip', `${shape(path, MOUTH)}<g clip-path="${paint.clip(path)}">${inside}</g>`)
  }
  const teeth = (width: number, height: number) => {
    const [w, h] = [u * width, u * height]
    const top = lips - h * 0.35
    const path = roundRect(x - w, top, w * 2, h, h * 0.36)
    const gaps = [-0.5, 0, 0.5].map((at) => `M${f(x + w * at)} ${f(top)}v${f(h)}`).join('')
    return moving('lip', shape(path, WHITE) + line(`${path}M${f(x - w)} ${f(lips + h * 0.15)}h${f(w * 2)}${gaps}`, u * 0.16, ink === INK ? INK : '#8B8496'))
  }
  const heart = (at: number, middle: number, r: number) =>
    shape(
      `M${f(at)} ${f(middle + r)}C${f(at - r * 1.5)} ${f(middle)} ${f(at - r * 1.15)} ${f(middle - r * 1.15)} ${f(at)} ${f(middle - r * 0.3)}C${f(at + r * 1.15)} ${f(middle - r * 1.15)} ${f(at + r * 1.5)} ${f(middle)} ${f(at)} ${f(middle + r)}z`,
      HEART,
    ) + ellipse(at - r * 0.52, middle - r * 0.32, r * 0.2, r * 0.13, '#FFB3BF', -35)
  const water = (className: string, at: number, middle: number, r: number) =>
    moving(
      className,
      shape(`M${f(at)} ${f(middle - r * 1.5)}q${f(r * 1.6)} ${f(r * 2)} 0 ${f(r * 2.5)}q${f(-r * 1.6)} ${f(-r * 0.5)} 0 ${f(-r * 2.5)}z`, SKY) +
        circle(at - r * 0.18, middle + r * 0.3, r * 0.22, WHITE),
    )

  const draw: Record<Mood, () => string> = {
    happy: () => both((at) => eye(at)) + blush() + openMouth(1, 1.15),
    laughing: () =>
      both((at, i) => {
        const s = i ? -1 : 1
        return line(`M${f(at - s * u * 0.8)} ${f(y - u * 0.6)}L${f(at + s * u * 0.7)} ${f(y)}L${f(at - s * u * 0.8)} ${f(y + u * 0.6)}`, thick * 1.15, ink)
      }) +
      blush() +
      openMouth(1.35, 1.7) +
      water('tear', right + u * 1.25, y + u * 0.2, u * 0.34) +
      water('tear later', left - u * 1.25, y + u * 0.2, u * 0.34),
    angry: () =>
      both((at, i) => eye(at, { iris: 0.52 }) + upperLid(at, i ? -0.42 : 0.42) + brow(at, i ? -24 : 24, 1.12, 'brow')) +
      curve(`M${f(x - u * 0.95)} ${f(lips + u * 0.55)}q${f(u * 0.95)} ${f(-u * 0.95)} ${f(u * 1.9)} 0`),
    furious: () => {
      const vein = `M${f(markX - 4)} ${f(markY - 1.5)}q3 0 3 -3.5M${f(markX + 1.5)} ${f(markY - 5)}q0 3.5 3.5 3.5M${f(markX + 5)} ${f(markY + 1.5)}q-3.5 0 -3.5 3.5M${f(markX - 1)} ${f(markY + 5)}q0 -3.5 -3 -3.5`
      const puff = (side: number) =>
        `<g class="puff" style="--away:${side * 9}px">${circle(x + side * (gap + u * 2.5), y - u * 2.5, u * 0.42, SMOKE)}${circle(x + side * (gap + u * 3), y - u * 2.9, u * 0.55, SMOKE)}</g>`
      return (
        both((at, i) => eye(at, { iris: 0.36 }) + upperLid(at, i ? -0.6 : 0.6, 0) + brow(at, i ? -32 : 32, 1, 'brow')) +
        teeth(1.25, 1.15) +
        moving('vein', line(vein, 6.5, WHITE) + line(vein, 2.6, '#E3173A')) +
        puff(-1) +
        puff(1)
      )
    },
    sad: () =>
      both((at, i) => eye(at, { iris: 0.62, down: u * 0.1 }) + upperLid(at, i ? 0.32 : -0.32, 0.35) + brow(at, i ? 22 : -22)) +
      curve(`M${f(x - u * 0.75)} ${f(lips + u * 0.45)}q${f(u * 0.75)} ${f(-u * 0.8)} ${f(u * 1.5)} 0`),
    crying: () => {
      const stream = (at: number) =>
        shape(`M${f(at - u * 0.55)} ${f(y + u * 0.1)}h${f(u * 1.1)}l${f(u * 0.12)} ${f(u * 2.3)}q${f(-u * 0.67)} ${f(u * 0.7)} ${f(-u * 1.34)} 0z`, '#7DD3FA') +
        line(`M${f(at - u * 0.1)} ${f(y + u * 0.7)}v${f(u * 1.2)}`, u * 0.18, WHITE)
      const sob = `M${f(x - u * 0.95)} ${f(lips + u * 0.95)}Q${f(x - u * 0.9)} ${f(lips - u * 0.3)} ${f(x)} ${f(lips - u * 0.3)}T${f(x + u * 0.95)} ${f(lips + u * 0.95)}Q${f(x)} ${f(lips + u * 0.5)} ${f(x - u * 0.95)} ${f(lips + u * 0.95)}z`
      return (
        both(
          (at, i) =>
            moving(i ? 'stream later' : 'stream', stream(at)) +
            line(`M${f(at - u * 0.9)} ${f(y + u * 0.1)}q${f(u * 0.9)} ${f(u * 0.55)} ${f(u * 1.8)} 0`, thick * 1.15, ink) +
            brow(at, i ? 24 : -24, 1),
        ) + moving('lip', shape(sob, MOUTH) + ellipse(x, lips + u * 0.45, u * 0.45, u * 0.22, TONGUE))
      )
    },
    'in-love': () =>
      both((at) => moving('beat', heart(at, y, u * 1.12))) +
      blush() +
      openMouth(1, 1.2) +
      moving('float', heart(markX, markY, u * 0.45)) +
      moving('float later', heart(x - gap - u * 1.6, markY + 3, u * 0.34)),
    shocked: () =>
      both((at, i) => eye(at, { iris: 0.3, size: u * 1.16 }) + brow(at, i ? 10 : -10, 1.75, 'jump')) +
      moving('lip', ellipse(x, lips + u * 0.55, u * 0.6, u * 0.82, MOUTH) + ellipse(x, lips + u * 0.98, u * 0.38, u * 0.3, TONGUE)),
    sleepy: () => {
      const z = (i: number) => {
        const s = 5 - i
        const path = `M${f(markX - 3 + i * 7)} ${f(markY - i * 7)}h${s}l${-s} ${s}h${s}`
        return moving(i ? 'float later' : 'float', line(path, 6, WHITE) + line(path, 2.2))
      }
      const lashes = (at: number) =>
        line(`M${f(at - u * 0.6)} ${f(y + u * 0.55)}l${f(-u * 0.2)} ${f(u * 0.3)}M${f(at + u * 0.6)} ${f(y + u * 0.55)}l${f(u * 0.2)} ${f(u * 0.3)}`, thick * 0.7, ink)
      return (
        both((at) => line(`M${f(at - u * 0.9)} ${f(y)}q${f(u * 0.9)} ${f(u * 0.75)} ${f(u * 1.8)} 0`, thick * 1.1, ink) + lashes(at)) +
        ellipse(x, lips + u * 0.35, u * 0.34, u * 0.42, MOUTH) +
        moving('bubble', circle(x + u * 0.95, lips + u * 0.1, u * 0.6, '#BFE6FB') + circle(x + u * 0.75, lips - u * 0.12, u * 0.15, WHITE)) +
        z(0) +
        z(1)
      )
    },
    smug: () =>
      both((at, i) => eye(at, { look: u * 0.2 }) + upperLid(at, 0, 0.05) + (i ? brow(at, -14, 1.75, 'jump') : brow(at, 4, 1.15))) +
      curve(`M${f(x - u * 0.7)} ${f(lips + u * 0.35)}q${f(u)} ${f(u * 0.45)} ${f(u * 1.75)} ${f(-u * 0.7)}`) +
      curve(`M${f(x + u * 0.85)} ${f(lips - u * 0.6)}q${f(u * 0.4)} ${f(u * 0.1)} ${f(u * 0.4)} ${f(u * 0.45)}`),
    suspicious: () =>
      both((at, i) => eye(at, { iris: 0.52, look: u * 0.35 }) + upperLid(at, i ? -0.12 : 0.12, -0.02) + lowerLid(at) + (i ? brow(at, -6, 1.45) : brow(at, 12, 1))) +
      curve(`M${f(x - u * 0.7)} ${f(lips + u * 0.2)}q${f(u * 0.35)} ${f(-u * 0.35)} ${f(u * 0.7)} 0t${f(u * 0.7)} 0`),
    nervous: () =>
      both((at, i) => eye(at, { iris: 0.42 }) + brow(at, i ? 18 : -18, 1.55)) +
      teeth(1.05, 0.8) +
      water('sweat', x + gap + u * 1.35, y - u * 0.7, u * 0.5) +
      water('sweat later', x - gap - u * 1.45, y - u * 0.1, u * 0.36),
    dizzy: () => {
      const spiral = (at: number) => {
        const points = Array.from({ length: 27 }, (_, i) => `${f(at + Math.cos(i * 0.52) * ((u * 0.98 * i) / 26))} ${f(y + Math.sin(i * 0.52) * ((u * 0.98 * i) / 26))}`)
        return (
          `<circle cx="${f(at)}" cy="${f(y)}" r="${f(u * 1.12)}" fill="${WHITE}" stroke="${INK}" stroke-width="${f(u * 0.17)}"/>` +
          turning('spin fast', at, y, line(`M${points.join('L')}`, u * 0.2))
        )
      }
      return (
        both(spiral) +
        curve(`M${f(x - u)} ${f(lips + u * 0.3)}q${f(u * 0.33)} ${f(-u * 0.6)} ${f(u * 0.66)} 0t${f(u * 0.67)} 0t${f(u * 0.67)} 0`) +
        moving('orbit', [-1, 0, 1].map((i) => shape(star(x + i * u * 2.1, y - u * (i ? 2.5 : 2.9), u * 0.5), YELLOW)).join(''))
      )
    },
    cool: () => {
      const [from, to] = [left - u * 1.25, right + u * 1.25]
      const glasses = `M${f(from)} ${f(y - u * 0.85)}H${f(to)}V${f(y - u * 0.3)}Q${f(right + u * 1.1)} ${f(y + u)} ${f(right)} ${f(y + u)}Q${f(x + u * 0.45)} ${f(y + u)} ${f(x + u * 0.3)} ${f(y - u * 0.1)}H${f(x - u * 0.3)}Q${f(x - u * 0.45)} ${f(y + u)} ${f(left)} ${f(y + u)}Q${f(left - u * 1.1)} ${f(y + u)} ${f(from)} ${f(y - u * 0.3)}z`
      const glints = both((at) =>
        line(`M${f(at - u * 0.55)} ${f(y + u * 0.35)}l${f(u * 0.7)} ${f(-u * 0.75)}M${f(at - u * 0.05)} ${f(y + u * 0.45)}l${f(u * 0.45)} ${f(-u * 0.5)}`, u * 0.2, '#8FB9FF'),
      )
      // Ink glasses need an edge to show on a dark screen.
      const edge = ink === INK ? '' : line(`M${f(from)} ${f(y - u * 0.85)}H${f(to)}`, u * 0.2, '#8B8496')
      return moving('shades', shape(glasses, INK) + glints + edge) + curve(`M${f(x - u * 0.8)} ${f(lips + u * 0.25)}q${f(u)} ${f(u * 0.5)} ${f(u * 1.6)} ${f(-u * 0.5)}`)
    },
    winking: () =>
      eye(left) +
      line(`M${f(right - u * 0.85)} ${f(y + u * 0.25)}q${f(u * 0.85)} ${f(-u * 1.1)} ${f(u * 1.7)} 0`, thick * 1.15, ink) +
      brow(left, -6, 1.6) +
      blush() +
      curve(`M${f(x - u)} ${f(lips)}q${f(u)} ${f(u * 0.95)} ${f(u * 2)} 0`) +
      shape(`M${f(x + u * 0.05)} ${f(lips + u * 0.46)}h${f(u * 0.75)}v${f(u * 0.45)}a${f(u * 0.37)} ${f(u * 0.4)} 0 0 1 ${f(-u * 0.75)} 0z`, TONGUE),
    starstruck: () =>
      both((at) => {
        const path = star(at, y, u * 1.3)
        return moving('beat', shape(path, YELLOW) + line(path, u * 0.17) + ellipse(at - u * 0.25, y - u * 0.2, u * 0.22, u * 0.15, WHITE, -30))
      }) +
      blush() +
      openMouth(1.1, 1.35),
  }
  return draw[mood]()
}
