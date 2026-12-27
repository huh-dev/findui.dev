import { line, shade, shape, WHITE } from './draw'

export type Paint = ReturnType<typeof stickerPaint>

type Bevel = { shadow: number; light: number; lightness: number; darkness: number }
const BODY: Bevel = { shadow: 2.2, light: 5, lightness: 0.42, darkness: -0.24 }
const PART: Bevel = { shadow: 1.1, light: 2.2, lightness: 0.4, darkness: -0.22 }

const moved = (by: number, content: string) => `<g transform="translate(${by} ${by})">${content}</g>`

/**
 * Paints one sticker: flat colour with a light and a dark edge, an ink outline, and a white border cut around all of it.
 * `id` has to differ between different drawings on a page, because SVG clip paths are looked up by id.
 */
export function stickerPaint(id: string) {
  let defs = ''
  let clips = 0
  let turn = ''
  const borders: { path: string; width: number; turn: string }[] = []

  const clip = (path: string) => {
    const name = `${id}c${clips++}`
    defs += `<clipPath id="${name}"><path d="${path}"/></clipPath>`
    return `url(#${name})`
  }

  const bevel = (path: string, color: string, { shadow, light, lightness, darkness }: Bevel) => {
    const inside = clip(path)
    const middle = moved(Math.round((shadow + light) * 10) / 10, shape(path, color))
    const lit = moved(-light, `${shape(path, shade(color, lightness))}<g clip-path="${inside}">${middle}</g>`)
    return `${shape(path, shade(color, darkness))}<g clip-path="${inside}">${lit}</g>`
  }

  /** Adds a path to the white border. With a `width` the path is a line of that width. */
  const border = (path: string, width = 0) => {
    borders.push({ path, width, turn })
  }

  const cutOut = (color: string, width: number) =>
    `<g stroke="${color}" stroke-linejoin="round" stroke-linecap="round">${borders
      .map((b) => `<path d="${b.path}" fill="${b.width ? 'none' : color}" stroke-width="${width + b.width}"${b.turn && ` transform="${b.turn}"`}/>`)
      .join('')}</g>`

  return {
    clip,
    border,
    /** A big shape. It is part of the white border unless it turns inside it. */
    body(path: string, color: string, { bordered = true } = {}) {
      if (bordered) border(path)
      return bevel(path, color, BODY) + line(path, 3.6)
    },
    /** A smaller piece on top, with a thinner outline. */
    part(path: string, color: string, { bordered = false } = {}) {
      if (bordered) border(path)
      return bevel(path, color, PART) + line(path, 2.4)
    },
    /** A glint on something shiny. */
    shine: (path: string, width = 4) => line(path, width * 0.8, WHITE, 'opacity=".85"'),
    /** Everything drawn inside gets the SVG transform, and so does its border. */
    transformed(transform: string, draw: () => string) {
      turn = transform
      const content = draw()
      turn = ''
      return `<g transform="${transform}">${content}</g>`
    },
    finish: (content: string) => `<defs>${defs}</defs>${cutOut('#CFC9BF', 13.5)}${cutOut(WHITE, 11.5)}${content}`,
  }
}
