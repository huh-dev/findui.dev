import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'
import { hasDatabase } from '@/lib/db'

export const refuse = (status: number, ...errors: readonly string[]) => Response.json({ errors }, { status })

const hash = (text: string) => createHash('sha256').update(text).digest()

/** The response to send when the caller may not write. Null when it may. */
export function forbid(request: Request) {
  const key = process.env.FINDUI_API_KEY
  if (!key) return refuse(503, 'FINDUI_API_KEY is not set on the server')
  const given = request.headers.get('authorization')?.replace(/^Bearer /i, '') ?? ''
  return timingSafeEqual(hash(given), hash(key)) ? null : refuse(401, 'Send the header "Authorization: Bearer <FINDUI_API_KEY>"')
}

/** Says so when the database is missing or does not answer. The details only go to the log. */
export async function withDatabase(job: () => Promise<Response>) {
  if (!hasDatabase()) return refuse(503, 'DATABASE_URL is not set on the server')
  try {
    return await job()
  } catch (error) {
    console.error('The catalog could not use the database', error)
    return refuse(503, 'The database did not answer. Nothing was saved, so try again')
  }
}
