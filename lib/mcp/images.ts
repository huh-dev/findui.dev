import 'server-only'
import type { ImageContent } from '@modelcontextprotocol/server'

/** Two are enough to see the look, and each one takes room in the agent's memory. */
const MOST = 2
const WAIT = 5_000

/** The pictures themselves, because an agent in a chat app cannot always open an address. One that does not load is left out. */
export async function getImages(addresses: readonly string[]): Promise<ImageContent[]> {
  const images = await Promise.all(
    addresses.slice(0, MOST).map(async (address): Promise<ImageContent[]> => {
      try {
        const response = await fetch(address, { cache: 'no-store', signal: AbortSignal.timeout(WAIT) })
        if (!response.ok) throw new Error(`The bucket answered ${response.status}`)
        return [{ type: 'image', data: Buffer.from(await response.arrayBuffer()).toString('base64'), mimeType: 'image/webp' }]
      } catch (error) {
        console.error(`The picture ${address} could not be loaded`, error)
        return []
      }
    }),
  )
  return images.flat()
}
