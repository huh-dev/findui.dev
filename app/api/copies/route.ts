import { forbid, refuse, withDatabase } from '@/lib/catalog/http'
import { addCopy, getCopies } from '@/lib/copies'
import { countFromPage } from '@/lib/count-from-page'
import { COPIES } from '@/lib/skill'

/** The numbers, only for the owner. scripts/copies.mjs asks for them. */
export async function GET(request: Request) {
  return forbid(request) ?? withDatabase(async () => Response.json(await getCopies(), { headers: { 'cache-control': 'no-store' } }))
}

/** One more copy of the skill, the command or the prompt. lib/count-copy.ts sends it. */
export async function POST(request: Request) {
  const text = await request.text()
  const what = COPIES.find((one) => one === text)
  if (!what) return refuse(400, `Send one of: ${COPIES.join(', ')}`)
  return countFromPage(request, () => addCopy(what))
}
