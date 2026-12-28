/* Sends the pictures in pictures/ to a findui server, which puts them in the bucket. A picture that is there already is replaced.
   The names are <library>-<part>.webp and <library>-<part>-dark.webp, or .png. Part 1 is the cover.
   Local: pnpm pictures:push            all of them
          pnpm pictures:push magic arc  only these
   Live:  pnpm pictures:push https://findui.dev magic, with the key of the live server as FINDUI_LIVE_API_KEY in .env */
import { readdir, readFile } from 'node:fs/promises'

const FOLDER = new URL('../pictures/', import.meta.url)
const NAME = /^(?<library>[a-z0-9-]+)-(?<part>[123])(?<dark>-dark)?\.(webp|png)$/
const AT_ONCE = 6
const TRIES = 3

const [first, ...rest] = process.argv.slice(2)
const isAddress = first?.includes('://')
const base = new URL(isAddress ? first : 'http://localhost:3000')
const wanted = isAddress ? rest : process.argv.slice(2)
const isLocal = ['localhost', '127.0.0.1'].includes(base.hostname)
if (base.protocol !== 'https:' && !isLocal) throw new Error('Use https, because the key is sent along')
const name = isLocal ? 'FINDUI_API_KEY' : 'FINDUI_LIVE_API_KEY'
const key = process.env[name]
if (!key) throw new Error(`Set ${name}`)

const queue = (await readdir(FOLDER)).flatMap((file) => {
  const { library, part, dark } = file.match(NAME)?.groups ?? {}
  return library && (wanted.length === 0 || wanted.includes(library)) ? [{ file, library, part, theme: dark ? 'dark' : 'light' }] : []
})
const total = queue.length
const failed = []

async function send({ file, library, part, theme }) {
  const body = await readFile(new URL(file, FOLDER))
  for (let left = TRIES; left > 0; left--) {
    // A redirect would send the key on to another address.
    const answer = await fetch(new URL(`/api/catalog/pictures?${new URLSearchParams({ library, part, theme })}`, base), {
      method: 'PUT',
      headers: { authorization: `Bearer ${key}` },
      body,
      redirect: 'error',
    }).catch((error) => ({ ok: false, status: 503, text: async () => error.message }))
    if (answer.ok) return
    const why = `${answer.status} ${await answer.text()}`
    // Only what can pass is worth another try.
    if (answer.status >= 500 && left > 1) await new Promise((resolve) => setTimeout(resolve, 1000))
    else return failed.push(`${file}: ${why}`)
  }
}

await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let one = queue.shift(); one; one = queue.shift()) await send(one)
  }),
)
console.log(`Sent ${total - failed.length} of ${total} pictures to ${base.host}`)
if (failed.length > 0) {
  console.error(failed.join('\n'))
  process.exitCode = 1
}
