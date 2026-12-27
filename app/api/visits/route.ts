import { isAssistant, isCrawler } from '@/lib/agent-visits'
import { refuse, withDatabase } from '@/lib/catalog/http'
import { addVisit } from '@/lib/visits'

/** One more visit by a person. components/visits/CountVisit.tsx sends it, and nothing about the visitor is kept. */
export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return refuse(403, 'Only the pages of findui count visits')
  const userAgent = request.headers.get('user-agent') ?? ''
  // Some of them run scripts too. Crawlers are not visitors, and proxy.ts has counted the assistants.
  if (isCrawler(userAgent) || isAssistant(userAgent)) return new Response(null, { status: 204 })
  return withDatabase(async () => {
    await addVisit()
    return new Response(null, { status: 204 })
  })
}
