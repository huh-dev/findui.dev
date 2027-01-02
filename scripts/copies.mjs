/* Shows how often people copied the skill, the command and the prompt. Only the owner can see this.
   Live:  pnpm copies, with the key of the live server as FINDUI_LIVE_API_KEY in .env
   Local: pnpm copies http://localhost:3000 */
const base = new URL(process.argv[2] ?? 'https://findui.dev')
const isLocal = ['localhost', '127.0.0.1'].includes(base.hostname)
if (base.protocol !== 'https:' && !isLocal) throw new Error('Use https, because the key is sent along')
const name = isLocal ? 'FINDUI_API_KEY' : 'FINDUI_LIVE_API_KEY'
const key = process.env[name]
if (!key) throw new Error(`Set ${name}`)

const NAMES = { skill: 'Add the skill', command: 'Copy the command', prompt: 'Use the prompt once' }

// A redirect would send the key on to another address.
const response = await fetch(new URL('/api/copies', base), { headers: { authorization: `Bearer ${key}` }, redirect: 'error' })
if (!response.ok) throw new Error(`${response.status} from ${base.host}: ${await response.text()}`)
const copies = await response.json()
console.table(Object.fromEntries(copies.map(({ what, today, week, total }) => [NAMES[what] ?? what, { Today: today, 'Last 7 days': week, 'All time': total }])))
