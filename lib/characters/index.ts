import { hash, pick, pickColors, randomFrom } from './draw'
import { CODE_ICONS } from './icons/code'
import { DESIGN_ICONS } from './icons/design'
import { DEVELOPER_ICONS } from './icons/developer'
import type { Icon } from './icons/types'
import { MOODS } from './moods'
import { stickerPaint } from './sticker'

/** What the drawings show. The characters only decorate this site. */
export const KINDS = ['design', 'code', 'developer'] as const
export type Kind = (typeof KINDS)[number]

const ICONS: Readonly<Record<Kind, readonly Icon[]>> = { design: DESIGN_ICONS, code: CODE_ICONS, developer: DEVELOPER_ICONS }

export type Character = { name: string; className: string; svg: string }

/** The drawing is 120 wide, plus its white border and some air. */
export const VIEW_BOX = '-12 -16 146 146'

/** The same kind and name always give the same character. Case and outer spaces do not count. */
export function characterFor(kind: Kind, name: string): Character {
  const seed = `${name.trim().toLowerCase()}/${kind}`
  const random = randomFrom(seed)
  const icon = pick(random, ICONS[kind])
  const colors = pickColors(random)
  const mood = pick(random, MOODS)
  const paint = stickerPaint(`s${hash(seed)}`)
  return { name: name.trim(), className: `is-${mood}`, svg: paint.finish(icon.draw(paint, colors, mood)) }
}

/** The drawing without motion, for measuring its shape. */
export const stillSvg = ({ svg }: Character) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW_BOX}" width="128" height="128">${svg}</svg>`
