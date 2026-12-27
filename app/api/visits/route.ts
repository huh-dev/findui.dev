import { refuse, withDatabase } from '@/lib/catalog/http'
import { addVisit } from '@/lib/visits'

/** Some crawlers run scripts too. The ones that say so are not visitors. */
const CRAWLER = /bot|crawl|spider|slurp|headless|lighthouse|preview/i

/** One more visit. components/visits/CountVisit.tsx sends it, and nothing about the visitor is kept. */
export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return refuse(403, 'Only the pages of findui count visits')
  if (CRAWLER.test(request.headers.get('user-agent') ?? '')) return new Response(null, { status: 204 })
  return withDatabase(async () => {
    await addVisit()
    return new Response(null, { status: 204 })
  })
}
