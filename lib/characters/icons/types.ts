import { oval, roundRect, shape, moving, type Colors } from '../draw'
import type { Mood } from '../moods'
import type { Paint } from '../sticker'

/** Every icon is drawn in a box from 0 to 120. */
export type Icon = { title: string; draw: (paint: Paint, colors: Colors, mood: Mood) => string }

type Token = readonly [width: number, color: string, indent?: number]

/** Lines of code as coloured bars. Each line types itself. */
export function codeLines(x: number, y: number, lines: readonly (readonly Token[])[], { height = 4.4, step = 9 } = {}) {
  return lines
    .map((tokens, i) => {
      let at = x
      const bars = tokens.map(([width, color, indent = 0]) => {
        at += indent
        const bar = shape(roundRect(at, y + i * step, width, height, height / 2), color)
        at += width + 3
        return bar
      })
      return moving('type', bars.join(''), i)
    })
    .join('')
}

/** The three buttons of a window. */
export const windowButtons = (x: number, y: number) => ['#FF5F57', '#FEBC2E', '#28C840'].map((color, i) => shape(oval(x + i * 10, y, 3.2), color)).join('')
