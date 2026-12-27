/** Shared pieces for the characters. Everything is an SVG string, so the page and the outline used by the physics draw the same thing. */
export const INK = '#17151A'
export const WHITE = '#FFFFFF'
export const ORANGE = '#FF5B3A'
export const YELLOW = '#FFC93C'
export const BLUE = '#2F7DF6'
export const GREEN = '#1FA971'
export const PINK = '#FF9EC4'
export const SKY = '#5CC4F2'
export const PAPER = '#FFF6E6'
export const STEEL = '#B9C0CF'
export const SCREEN = '#2A2633'
export const SCREEN_LIGHT = '#3B3647'
export const GREY = '#8E8996'
const PALETTE = [ORANGE, YELLOW, BLUE, GREEN, PINK, SKY] as const

export type Random = () => number
export type Colors = { main: string; second: string }

export function hash(text: string) {
  let h = 2166136261
  for (const char of text) h = Math.imul(h ^ (char.codePointAt(0) ?? 0), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  return (h ^ (h >>> 13)) >>> 0
}

/** The same text always gives the same row of numbers from 0 to 1. */
export function randomFrom(text: string): Random {
  let state = hash(text)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pick<T>(random: Random, list: readonly T[]): T {
  return list[Math.floor(random() * list.length)] as T
}

/** Blue and sky are too close to tell apart in one drawing. */
const tooClose = (a: string, b: string) => a === b || (a === BLUE && b === SKY) || (a === SKY && b === BLUE)

export function pickColors(random: Random): Colors {
  const main = pick(random, PALETTE)
  const second = pick(
    random,
    PALETTE.filter((color) => !tooClose(color, main)),
  )
  return { main, second }
}

/** `amount` from -1 (black) through 0 (unchanged) to 1 (white). */
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const channel = (v: number) =>
    Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount)
      .toString(16)
      .padStart(2, '0')
  return `#${channel(n >> 16)}${channel((n >> 8) & 255)}${channel(n & 255)}`
}

/** One decimal is enough, and it keeps the SVG small. */
export const f = (n: number) => String(Math.round(n * 10) / 10)

export const circle = (x: number, y: number, r: number, fill: string) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}"/>`

export function ellipse(x: number, y: number, rx: number, ry: number, fill: string, tilt = 0) {
  const turn = tilt ? ` transform="rotate(${tilt} ${f(x)} ${f(y)})"` : ''
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}"${turn}/>`
}

export const rect = (x: number, y: number, width: number, height: number, r: number, fill: string) =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(width)}" height="${f(height)}" rx="${f(r)}" fill="${fill}"/>`

export const shape = (path: string, fill: string) => `<path d="${path}" fill="${fill}"/>`

/** `extra` goes on the element as it is, for a class or a dash pattern. */
export const line = (path: string, width: number, color = INK, extra = '') =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${f(width)}" stroke-linecap="round" stroke-linejoin="round"${extra && ` ${extra}`}/>`

/** A part that moves on its own. The class names are the ones in motion.ts. `order` staggers parts of the same kind. */
export const moving = (className: string, content: string, order?: number) => `<g class="${className}"${order === undefined ? '' : ` style="--i:${order}"`}>${content}</g>`

/** The same, turning around a point of the drawing instead of its own middle. */
export const turning = (className: string, x: number, y: number, content: string) => `<g class="${className}" style="transform-origin:${f(x)}px ${f(y)}px">${content}</g>`

/* Paths, for the shapes the painter shades. */
export function roundRect(x: number, y: number, width: number, height: number, radius = 0) {
  const r = Math.min(radius, width / 2, height / 2)
  const [right, bottom] = [x + width, y + height]
  return `M${f(x + r)} ${f(y)}H${f(right - r)}Q${f(right)} ${f(y)} ${f(right)} ${f(y + r)}V${f(bottom - r)}Q${f(right)} ${f(bottom)} ${f(right - r)} ${f(bottom)}H${f(x + r)}Q${f(x)} ${f(bottom)} ${f(x)} ${f(bottom - r)}V${f(y + r)}Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)}z`
}

export const oval = (x: number, y: number, rx: number, ry = rx) => `M${f(x - rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0z`

export function star(x: number, y: number, radius: number) {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const r = i % 2 ? radius / 2 : radius
    return `${f(x + Math.cos(angle) * r)} ${f(y + Math.sin(angle) * r)}`
  })
  return `M${points.join('L')}z`
}
