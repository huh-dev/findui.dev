import 'server-only'
import { createHash, randomBytes } from 'node:crypto'

/** Crawlers fill an index or a training set. Nobody asked them to open findui, so they are not visits. */
const CRAWLER = /bot|crawl|spider|slurp|headless|lighthouse|preview/i

/** AI that opens a page because someone asked it to. Some of these also have "bot" in the address they send. */
const ASSISTANT = /\b(?:claude|chatgpt|perplexity|mistralai|duckassist)-user\b|\bduckassistbot\b|\bgemini-deep-research\b|\bgoogle-agent\b|\bmeta-externalfetcher\b/i

export const isAssistant = (userAgent: string) => ASSISTANT.test(userAgent)
export const isCrawler = (userAgent: string) => CRAWLER.test(userAgent) && !isAssistant(userAgent)

/** An agent asks the catalog several times for one person. After this long without a request it is a new visit. */
const VISIT_ENDS_AFTER = 30 * 60_000

/** Who is on a visit now, only in memory and unreadable. The salt is gone when the server restarts. */
const salt = randomBytes(16)
const lastSeen = new Map<string, number>()

/** True on the first request of a visit by an agent. People are counted in the browser, by components/visits/CountVisit.tsx. */
export function startsAgentVisit(request: Request) {
  if (request.method !== 'GET') return false
  const userAgent = request.headers.get('user-agent') ?? ''
  // Only agents have a reason to call the catalog, and most do it with curl. Browsers send sec-fetch-site.
  const usesCatalog = new URL(request.url).pathname === '/api/catalog' && userAgent !== '' && !isCrawler(userAgent) && !request.headers.has('sec-fetch-site')
  if (!usesCatalog && !isAssistant(userAgent)) return false
  return isNewVisitor(request)
}

/** True when this caller has not been here for a while. */
export function isNewVisitor(request: Request) {
  const userAgent = request.headers.get('user-agent') ?? ''
  const now = Date.now()
  for (const [visitor, seen] of lastSeen) if (now - seen > VISIT_ENDS_AFTER) lastSeen.delete(visitor)
  // nginx sets x-real-ip itself, so a caller cannot make one up.
  const visitor = createHash('sha256').update(salt).update(`${request.headers.get('x-real-ip')} ${userAgent}`).digest('base64')
  const isNew = !lastSeen.has(visitor)
  lastSeen.set(visitor, now)
  return isNew
}
