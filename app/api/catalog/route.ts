import { revalidatePath } from 'next/cache'
import { getForFramework, getOverview, remove, save, type Result } from '@/lib/catalog'
import { forbid, refuse, withDatabase } from '@/lib/catalog/http'
import { readSearch } from '@/lib/catalog/search'
import { getSkillVersion } from '@/lib/skill-version'

/** Per list and call. */
const MOST = 100
const MOST_BYTES = 500_000

/** Saves, then lets the pages that show the catalog build themselves again on the next visit. */
const answer = (job: () => Promise<Result>) =>
  withDatabase(async () => {
    const result = await job()
    if (!result.ok) return refuse(422, ...result.errors)
    revalidatePath('/library')
    revalidatePath('/docs')
    return Response.json(result.saved)
  })

/** The version comes first, so an agent sees it even when the rest is cut off. */
const withVersion = (found: object) => Response.json({ skillVersion: getSkillVersion(), ...found })

/** Open to everyone: every framework, or with ?framework=vue the libraries that work in it. role, finish, covers and looks narrow those down. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const id = params.get('framework')
  const { search, errors } = readSearch(params)
  if (errors.length > 0) return refuse(400, ...errors)
  if (id === null && params.size > 0) return refuse(400, 'Add the framework too, such as ?framework=vue&covers=tables')
  return withDatabase(async () => {
    if (id === null) return withVersion(await getOverview())
    const found = await getForFramework(id, search)
    return found ? withVersion(found) : refuse(404, `No framework "${id}". Open /api/catalog for all of them`)
  })
}

export async function POST(request: Request) {
  const no = forbid(request)
  if (no) return no
  const text = await request.text()
  if (text.length > MOST_BYTES) return refuse(413, `The most is ${MOST_BYTES} characters per call`)
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return refuse(400, 'The body is not valid JSON')
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return refuse(400, 'Send { "frameworks": [], "libraries": [] }')
  const { frameworks = [], libraries = [], ...rest }: { frameworks?: unknown; libraries?: unknown } = body
  if (!Array.isArray(frameworks) || !Array.isArray(libraries) || Object.keys(rest).length > 0 || frameworks.length + libraries.length === 0)
    return refuse(400, 'Send { "frameworks": [], "libraries": [] } with at least one entry')
  if (frameworks.length > MOST || libraries.length > MOST) return refuse(413, `The most is ${MOST} of each per call`)
  return answer(() => save({ frameworks, libraries }))
}

/** ?library=id or ?framework=id */
export async function DELETE(request: Request) {
  const no = forbid(request)
  if (no) return no
  const params = new URL(request.url).searchParams
  const library = params.get('library')
  const framework = params.get('framework')
  if (library && !framework) return answer(() => remove('library', library))
  if (framework && !library) return answer(() => remove('framework', framework))
  return refuse(400, 'Send either ?library=id or ?framework=id')
}
