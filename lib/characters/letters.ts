import { f, hash, line, pickColors, randomFrom } from './draw'
import { GLYPHS } from './glyphs'
import { eyeball } from './moods'
import { stickerPaint } from './sticker'

const TOP = 16
const GLYPH_HEIGHT = 78
/** Room on both sides for the eyes and the outline. */
const SIDE = 6

/** Letters outside the drawn set lose their accent first (É becomes E), then fall back to a question mark. */
function glyphFor(name: string) {
  const letter = (Array.from(name)[0] ?? '?').toUpperCase()
  const plain = letter.normalize('NFD')[0] ?? '?'
  const [glyph] = [GLYPHS[letter], GLYPHS[plain], GLYPHS['?']].filter((g) => g !== undefined)
  if (!glyph) throw new Error('The question mark glyph is missing')
  return glyph
}

/** One letter on legs, drawn to its own width so letters can stand side by side in a word. */
export function letterFor(key: string) {
  const random = randomFrom(`${key}/letters`)
  const { main } = pickColors(random)
  const paint = stickerPaint(`l${hash(key)}`)
  const glyph = glyphFor(key)
  const eyeSize = 10 + random() * 3
  const legLength = Math.round(15 + random() * 6)
  const foot = TOP + GLYPH_HEIGHT
  const legs = glyph.legs.map((x) => `M${f(x + SIDE)} ${foot - 8}V${foot + legLength}h7`).join('')
  paint.border(legs, 6.5)
  const letter = paint.transformed(`translate(${SIDE} ${TOP})`, () => paint.body(glyph.path, main))
  const [x1, y1, x2, y2] = glyph.eyes
  const lift = TOP - eyeSize * 0.15
  const eyes = [
    [x1, y1],
    [x2, y2],
  ] as const
  return {
    width: glyph.width + SIDE * 2,
    height: foot + legLength + 6,
    svg: paint.finish(line(legs, 6.5) + letter + eyes.map(([x, y]) => eyeball(x + SIDE, y + lift, eyeSize, { outline: 3 })).join('')),
  }
}
