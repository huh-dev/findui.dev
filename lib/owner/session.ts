import 'server-only'
import { createHmac } from 'node:crypto'
import { cookies } from 'next/headers'
import { refuse } from '@/lib/catalog/http'
import { isSame } from '@/lib/secret'

/* Only the owner can add libraries on the site. There is no account: a private link has the key, and opening it once keeps a cookie on
   that device. A new OWNER_KEY ends every link and every device that had the old one. */

const COOKIE = 'findui-owner'
/** A shorter one could be guessed. */
const SHORTEST_KEY = 32
/** The longest a browser keeps a cookie. */
const DAYS = 400

const getKey = () => {
  const key = process.env.OWNER_KEY ?? ''
  return key.length >= SHORTEST_KEY ? key : null
}

/** The key itself never goes in the cookie. */
const proofOf = (key: string) => createHmac('sha256', key).update('findui owner, version 1').digest('hex')

export async function isOwner() {
  const key = getKey()
  const proof = (await cookies()).get(COOKIE)?.value
  return Boolean(key && proof && isSame(proof, proofOf(key)))
}

/** Remembers this device when the key is right. */
export async function signIn(given: string) {
  const key = getKey()
  if (!key || !isSame(given, key)) return false
  ;(await cookies()).set(COOKIE, proofOf(key), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: DAYS * 24 * 60 * 60,
    path: '/',
  })
  return true
}

/** The response for everyone else: the same as for an address that does not exist. Null for the owner on a page of findui. */
export async function refuseStrangers(request: Request) {
  const fromHere = request.headers.get('sec-fetch-site') === 'same-origin'
  return fromHere && (await isOwner()) ? null : refuse(404, 'Not found')
}
