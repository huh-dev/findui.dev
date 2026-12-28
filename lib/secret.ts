import 'server-only'
import { createHash, timingSafeEqual } from 'node:crypto'

const hash = (text: string) => createHash('sha256').update(text).digest()

/** Takes the same time whether the first or the last letter is wrong, so nobody can guess a secret letter by letter. */
export const isSame = (given: string, secret: string) => timingSafeEqual(hash(given), hash(secret))
