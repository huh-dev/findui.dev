/** Every picture has the same shape. The small one is sharp in a tile on a phone or a laptop. */
export const PICTURE = { width: 1080, height: 720, small: 720 } as const

/** The addresses of one picture, without the size. Null when that theme has not been taken. */
export type LibraryPicture = { light: string | null; dark: string | null }

export const pictureUrl = (address: string, width: number = PICTURE.width) => `${address}-${width <= PICTURE.small ? PICTURE.small : PICTURE.width}.webp`
