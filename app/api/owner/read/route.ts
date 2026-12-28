import { refuse, withDatabase } from '@/lib/catalog/http'
import { Problem } from '@/lib/owner/problem'
import { readSite, toSite } from '@/lib/owner/read'
import { refuseStrangers } from '@/lib/owner/session'
import type { ReadEvent } from '@/lib/owner/types'

/** A proxy in between closes a connection that is quiet for a minute. */
const PULSE_MS = 15_000

/** One browser at a time. Kept outside the module, because in development every edit loads the module again. */
const store: typeof globalThis & { finduiReading?: boolean } = globalThis

/** Reads the site of a library and sends what it finds, one JSON object per line. Nothing is saved. */
export async function POST(request: Request) {
  const no = await refuseStrangers(request)
  if (no) return no
  const { url, again } = (await request.json().catch(() => ({}))) as { url?: unknown; again?: unknown }
  const site = typeof url === 'string' ? toSite(url) : null
  if (!site) return refuse(400, 'This is not a web address. Paste the whole link.')
  return withDatabase(async () => {
    if (store.finduiReading) return refuse(429, 'Another site is being read. Wait for it, or stop it first.')
    store.finduiReading = true
    const stop = new AbortController()
    request.signal.addEventListener('abort', () => stop.abort(), { once: true })
    const encoder = new TextEncoder()
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const write = (line: string) => {
          if (!stop.signal.aborted) controller.enqueue(encoder.encode(`${line}\n`))
        }
        const pulse = setInterval(() => write(''), PULSE_MS)
        try {
          for await (const event of readSite(site, again === true, stop.signal)) write(JSON.stringify(event))
        } catch (error) {
          if (!stop.signal.aborted) {
            if (!(error instanceof Problem)) console.error('The site could not be read', error)
            write(JSON.stringify({ type: 'failed', message: error instanceof Problem ? error.message : 'Something went wrong on the server. Try again.' } satisfies ReadEvent))
          }
        } finally {
          clearInterval(pulse)
          store.finduiReading = false
          if (!stop.signal.aborted) controller.close()
        }
      },
      cancel: () => stop.abort(),
    })
    return new Response(body, { headers: { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store', 'x-accel-buffering': 'no' } })
  })
}
