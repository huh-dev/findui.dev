import { FEATURED, getCatalog } from '@/lib/catalog'
import { getForCheck, saveHealth } from '@/lib/catalog/health'
import { forbid, refuse, withDatabase } from '@/lib/catalog/http'

const MOST_BYTES = 500_000

const getAll = async () => [...FEATURED, ...(await getCatalog()).libraries]

/** Every library with what the last check found, only for the owner. */
export async function GET(request: Request) {
  return forbid(request) ?? withDatabase(async () => Response.json({ libraries: await getForCheck(await getAll()) }, { headers: { 'cache-control': 'no-store' } }))
}

/** { "health": [] } with what a check found. Libraries that are not in it keep what they had. */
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
  const health = typeof body === 'object' && body !== null && 'health' in body ? body.health : null
  if (!Array.isArray(health)) return refuse(400, 'Send { "health": [] }')
  return withDatabase(async () => {
    const result = await saveHealth(health, new Set((await getAll()).map(({ id }) => id)))
    return result.ok ? Response.json(result.saved) : refuse(422, ...result.errors)
  })
}
