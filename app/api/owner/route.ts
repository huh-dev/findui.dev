import { refuse } from '@/lib/catalog/http'
import { signIn } from '@/lib/owner/session'

/** Remembers the device that opened the private link. components/library/add/OwnerLink.tsx sends the key. */
export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') !== 'same-origin') return refuse(404, 'Not found')
  const key = (await request.text()).slice(0, 200)
  return (await signIn(key)) ? new Response(null, { status: 204 }) : refuse(404, 'Not found')
}
