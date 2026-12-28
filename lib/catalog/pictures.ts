import 'server-only'
import { createHash } from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import sharp from 'sharp'
import { getPool, inTransaction } from '@/lib/db'
import { mediaUrl, putMedia } from '@/lib/media'
import { PICTURE, type LibraryPicture } from './picture-sizes'

export const PARTS = ['1', '2', '3'] as const
export const THEMES = ['light', 'dark'] as const

const FORMATS: readonly string[] = ['png', 'jpeg', 'webp']
/** Smaller than this looks blurry in a tile. */
const LEAST_WIDTH = 480
const MOST_PIXELS = 40_000_000

type Row = { id: string; theme: (typeof THEMES)[number]; path: string; part: number }

/** The pictures of every library that has some, with the cover first. */
export async function getPictures(): Promise<ReadonlyMap<string, readonly LibraryPicture[]>> {
  const [rows] = await getPool().query<(Row & RowDataPacket)[]>('SELECT library_id AS id, part, theme, path FROM library_pictures ORDER BY library_id, part')
  const all = new Map<string, Map<number, LibraryPicture>>()
  for (const { id, part, theme, path } of rows) {
    const parts = all.get(id) ?? new Map<number, LibraryPicture>()
    parts.set(part, { ...(parts.get(part) ?? { light: null, dark: null }), [theme]: mediaUrl(path) })
    all.set(id, parts)
  }
  return new Map([...all].map(([id, parts]) => [id, [...parts.values()]]))
}

/** Gives a picture the shape of the others. What is missing at the sides takes the colour of its corner. Says what is wrong when it cannot be used. */
async function prepare(file: Buffer) {
  const image = sharp(file, { limitInputPixels: MOST_PIXELS })
  const { format, width } = await image.metadata().catch(() => ({ format: undefined, width: 0 }))
  if (!format || !FORMATS.includes(format)) return `The body must be a picture in ${FORMATS.join(', ')}`
  if (width < LEAST_WIDTH) return `The picture is ${width} wide, the least is ${LEAST_WIDTH}`
  try {
    const [r, g, b] = await image.clone().extract({ left: 0, top: 0, width: 1, height: 1 }).flatten({ background: '#fff' }).toColourspace('srgb').raw().toBuffer()
    const full = await image
      .resize(PICTURE.width, PICTURE.height, { fit: 'contain', background: { r, g, b } })
      .flatten({ background: { r, g, b } })
      .png()
      .toBuffer()
    const [large, small] = await Promise.all([
      sharp(full).webp({ quality: 82 }).toBuffer(),
      sharp(full).resize(PICTURE.small).webp({ quality: 80 }).toBuffer(),
    ])
    return { large, small }
  } catch {
    return 'The picture is damaged or too large'
  }
}

/** Puts one picture in the bucket, and says where it is. The name has its content in it, so a new picture never replaces an old file. */
async function store(id: string, part: string, theme: string, { large, small }: { large: Buffer; small: Buffer }) {
  const path = `libraries/${id}/${part}-${theme}-${createHash('sha256').update(large).digest('hex').slice(0, 12)}`
  await Promise.all([
    putMedia(`${path}-${PICTURE.width}.webp`, large, 'image/webp'),
    putMedia(`${path}-${PICTURE.small}.webp`, small, 'image/webp'),
  ])
  return path
}

/** Puts one picture in the bucket and points the library at it. The old file stays, because a page that is open can still ask for it. */
export async function savePicture(id: string, part: string, theme: string, file: Buffer) {
  const files = await prepare(file)
  if (typeof files === 'string') return { ok: false, error: files } as const
  const path = await store(id, part, theme, files)
  await getPool().query('INSERT INTO library_pictures (library_id, part, theme, path) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE path = VALUES(path)', [id, Number(part), theme, path])
  return { ok: true, picture: `${mediaUrl(path)}-${PICTURE.width}.webp` } as const
}

/** Gives a library these pictures and no others, with the cover first. Says what went wrong, and then it keeps the ones it had. */
export async function replacePictures(id: string, pictures: readonly Readonly<Record<(typeof THEMES)[number], Buffer | null>>[]) {
  const wanted = pictures.flatMap((picture, i) => THEMES.flatMap((theme) => (picture[theme] ? [{ part: String(i + 1), theme, file: picture[theme] }] : [])))
  try {
    const rows = await Promise.all(
      wanted.map(async ({ part, theme, file }) => {
        const files = await prepare(file)
        if (typeof files === 'string') throw new Error(files)
        return [id, Number(part), theme, await store(id, part, theme, files)]
      }),
    )
    await inTransaction(async (db) => {
      await db.query('DELETE FROM library_pictures WHERE library_id = ?', [id])
      await db.query('INSERT INTO library_pictures (library_id, part, theme, path) VALUES ?', [rows])
    })
    return null
  } catch (error) {
    console.error('The pictures were not saved', error)
    return 'the bucket or the database did not take them'
  }
}
