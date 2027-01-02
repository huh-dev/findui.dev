import 'server-only'
import { isAssistant, isCrawler } from '@/lib/agent-visits'
import { refuse, withDatabase } from '@/lib/catalog/http'

/** Counts something a person did on one of our pages. Nothing about the visitor is kept. */
export async function countFromPage(request: Request, add: () => Promise<void>) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return refuse(403, 'Only the pages of findui can count')
  const userAgent = request.headers.get('user-agent') ?? ''
  // Some of them run scripts too. Crawlers are not visitors, and proxy.ts counts the visits of assistants.
  if (isCrawler(userAgent) || isAssistant(userAgent)) return new Response(null, { status: 204 })
  return withDatabase(async () => {
    await add()
    return new Response(null, { status: 204 })
  })
}
