import { revalidatePath } from 'next/cache'
import { save } from '@/lib/catalog'
import { getListed } from '@/lib/catalog/browse'
import { refuse, withDatabase } from '@/lib/catalog/http'
import { PARTS, replacePictures } from '@/lib/catalog/pictures'
import { hasBucket } from '@/lib/media'
import { refuseStrangers } from '@/lib/owner/session'

const MOST_BYTES = 12_000_000
const PICTURE = /^data:image\/webp;base64,([a-z0-9+/=]+)$/i

function readPicture(value: unknown) {
  const [, content] = (typeof value === 'string' && PICTURE.exec(value)) || []
  return content ? Buffer.from(content, 'base64') : null
}

/** Puts a library in the catalog, after the owner has checked it. One that is there already is replaced. */
export async function POST(request: Request) {
  const no = await refuseStrangers(request)
  if (no) return no
  if (Number(request.headers.get('content-length')) > MOST_BYTES) return refuse(413, 'The pictures are too large')
  const { library, pictures } = (await request.json().catch(() => ({}))) as { library?: { id?: unknown }; pictures?: unknown }
  if (!library || !Array.isArray(pictures) || pictures.length > PARTS.length) return refuse(400, `Send a library and at most ${PARTS.length} pictures`)
  const files = pictures.map((one: { light?: unknown; dark?: unknown } | null) => ({ light: readPicture(one?.light), dark: readPicture(one?.dark) }))
  if (files.some(({ light }) => !light)) return refuse(400, 'One of the pictures cannot be read')
  if (files.length > 0 && !hasBucket()) return refuse(503, 'The SPACES_ settings or MEDIA_PUBLIC_URL are not set on the server')
  return withDatabase(async () => {
    const result = await save({ frameworks: [], libraries: [library] })
    if (!result.ok) return refuse(422, ...result.errors)
    const id = String(library.id)
    revalidatePath('/docs')
    // Without new pictures the ones it has stay.
    const problem = files.length > 0 ? await replacePictures(id, files) : null
    if (problem) return refuse(502, `It is in the library, but without the new pictures: ${problem}. Add it again to try once more.`)
    return Response.json(await getListed(id))
  })
}
