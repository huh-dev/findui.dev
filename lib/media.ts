import 'server-only'
import { AwsClient } from 'aws4fetch'

/** The bucket, on DigitalOcean Spaces. Other projects can share it, so everything stays under the prefix. */
function getBucket() {
  const { SPACES_KEY, SPACES_SECRET, SPACES_BUCKET, SPACES_REGION, SPACES_PREFIX } = process.env
  if (!SPACES_KEY || !SPACES_SECRET || !SPACES_BUCKET || !SPACES_REGION || !SPACES_PREFIX) return null
  return {
    client: new AwsClient({ accessKeyId: SPACES_KEY, secretAccessKey: SPACES_SECRET, service: 's3', region: SPACES_REGION }),
    address: `https://${SPACES_BUCKET}.${SPACES_REGION}.digitaloceanspaces.com/${SPACES_PREFIX}`,
  }
}

export const hasBucket = () => getBucket() !== null && Boolean(process.env.MEDIA_PUBLIC_URL)

/** Where everyone can open a file. */
export const mediaUrl = (path: string) => `${process.env.MEDIA_PUBLIC_URL}/${process.env.SPACES_PREFIX}/${path}`

/** The name has to change when the content does, because browsers keep the file for a year. */
export async function putMedia(path: string, content: Buffer, type: string) {
  const bucket = getBucket()
  if (!bucket) throw new Error('The SPACES_ settings are not complete')
  const address = `${bucket.address}/${path}`
  const signed = await bucket.client.sign(address, {
    method: 'PUT',
    headers: { 'content-type': type, 'cache-control': 'public, max-age=31536000, immutable', 'x-amz-acl': 'public-read' },
  })
  // Sent on its own, because Next.js streams the body of a ready-made request, and the bucket wants to know its length first.
  const response = await fetch(address, { method: 'PUT', headers: signed.headers, body: new Uint8Array(content), cache: 'no-store', signal: AbortSignal.timeout(30_000) })
  if (!response.ok) throw new Error(`The bucket answered ${response.status}: ${(await response.text()).slice(0, 300)}`)
}
