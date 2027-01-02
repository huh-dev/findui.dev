/* Sends db/catalog.json to a findui server through its API. An id that exists there is replaced, nothing is removed.
   Local: pnpm catalog:push            everything
          pnpm catalog:push magic arc  only these libraries
   Live:  pnpm catalog:push https://findui.dev magic, with the key of the live server as FINDUI_LIVE_API_KEY in .env */
import { readFile } from 'node:fs/promises'

const PER_CALL = 100

const [first, ...rest] = process.argv.slice(2)
const isAddress = first?.includes('://')
const base = new URL(isAddress ? first : 'http://localhost:3100')
const wanted = isAddress ? rest : process.argv.slice(2)
const isLocal = ['localhost', '127.0.0.1'].includes(base.hostname)
if (base.protocol !== 'https:' && !isLocal) throw new Error('Use https, because the key is sent along')
const name = isLocal ? 'FINDUI_API_KEY' : 'FINDUI_LIVE_API_KEY'
const key = process.env[name]
if (!key) throw new Error(`Set ${name}`)

const catalog = JSON.parse(await readFile(new URL('../db/catalog.json', import.meta.url), 'utf8'))
const frameworks = wanted.length > 0 ? [] : catalog.frameworks
const libraries = wanted.length > 0 ? catalog.libraries.filter(({ id }) => wanted.includes(id)) : catalog.libraries
const missing = wanted.filter((id) => !libraries.some((one) => one.id === id))
if (missing.length > 0) throw new Error(`Not in db/catalog.json: ${missing.join(', ')}`)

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
if (frameworks.length > 0) await send({ frameworks, libraries: [] })
for (let i = 0; i < libraries.length; i += PER_CALL) await send({ libraries: libraries.slice(i, i + PER_CALL) })
console.log(`Sent ${frameworks.length} frameworks and ${libraries.length} libraries to ${base.host}`)
