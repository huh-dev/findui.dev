import { revalidatePath } from 'next/cache'
import { hasLibrary } from '@/lib/catalog'
import { forbid, refuse, withDatabase } from '@/lib/catalog/http'
import { PARTS, savePicture, THEMES } from '@/lib/catalog/pictures'
import { hasBucket } from '@/lib/media'

const MOST_BYTES = 10_000_000

/** ?library=id&part=1&theme=light with the picture as the body. Part 1 is the cover. A picture that is there already is replaced. */
export async function PUT(request: Request) {
  const no = forbid(request)
  if (no) return no
  if (!hasBucket()) return refuse(503, 'The SPACES_ settings or MEDIA_PUBLIC_URL are not set on the server')
  const params = new URL(request.url).searchParams
  const id = params.get('library') ?? ''
  const part = PARTS.find((one) => one === (params.get('part') ?? '1'))
  const theme = THEMES.find((one) => one === params.get('theme'))
  if (!part) return refuse(400, `part: must be one of ${PARTS.join(', ')}`)
  if (!theme) return refuse(400, `theme: must be one of ${THEMES.join(', ')}`)
  if (Number(request.headers.get('content-length')) > MOST_BYTES) return refuse(413, `The most is ${MOST_BYTES} bytes`)
  const file = Buffer.from(await request.arrayBuffer())
  if (file.length > MOST_BYTES) return refuse(413, `The most is ${MOST_BYTES} bytes`)
  return withDatabase(async () => {
    if (!(await hasLibrary(id))) return refuse(404, `No library "${id}"`)
    const result = await savePicture(id, part, theme, file).catch((error: unknown) => {
      console.error('The picture was not saved', error)
      return null
    })
    if (!result) return refuse(502, 'The bucket or the database did not take the picture, so try again')
    if (!result.ok) return refuse(422, result.error)
    revalidatePath('/library')
    return Response.json({ picture: result.picture })
  })
}
