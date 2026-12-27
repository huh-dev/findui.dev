/** Every picture has the same shape. The small one is sharp in a tile on a phone or a laptop. */
export const PICTURE = { width: 1080, height: 720, small: 720 } as const

/** The addresses of one picture, without the size. Null when that theme has not been taken. */
export type LibraryPicture = { light: string | null; dark: string | null }

/** The widths Next.js asks for do not match ours exactly. It asks for 750 for a tile that is 652 wide, and then the small one is enough. */
const SMALL_UP_TO = 750

export const pictureUrl = (address: string, width: number = PICTURE.width) => `${address}-${width <= SMALL_UP_TO ? PICTURE.small : PICTURE.width}.webp`
