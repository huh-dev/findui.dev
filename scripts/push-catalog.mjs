/* Sends db/catalog.json to a findui server through its API. An id that exists there is replaced, nothing is removed.
   Local: pnpm catalog:push
   Live:  FINDUI_API_KEY=<the key of the live server> pnpm catalog:push https://findui.dev */
import { readFile } from 'node:fs/promises'

const PER_CALL = 100

const base = new URL(process.argv[2] ?? 'http://localhost:3000')
const isLocal = ['localhost', '127.0.0.1'].includes(base.hostname)
if (base.protocol !== 'https:' && !isLocal) throw new Error('Use https, because the key is sent along')
const key = process.env.FINDUI_API_KEY
if (!key) throw new Error('Set FINDUI_API_KEY')

const { frameworks, libraries } = JSON.parse(await readFile(new URL('../db/catalog.json', import.meta.url), 'utf8'))

async function send(body) {
  const response = await fetch(new URL('/api/catalog', base), {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
    // A redirect would send the key on to another address.
    redirect: 'error',
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`${response.status} from ${base.host}: ${text}`)
  console.log(text)
}

// Frameworks go first, because the libraries point at them.
await send({ frameworks, libraries: [] })
for (let i = 0; i < libraries.length; i += PER_CALL) await send({ libraries: libraries.slice(i, i + PER_CALL) })
console.log(`Sent ${frameworks.length} frameworks and ${libraries.length} libraries to ${base.host}`)
