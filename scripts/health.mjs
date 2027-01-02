/* Shows the libraries that the weekly check found a problem with. Only the owner can see this list.
   Live:  pnpm health, with the key of the live server as FINDUI_LIVE_API_KEY in .env
   Local: pnpm health http://localhost:3100
   Add --all to also see what only the newest check found. It is often gone again the week after. */
const args = process.argv.slice(2)
const all = args.includes('--all')
const base = new URL(args.find((one) => one !== '--all') ?? 'https://findui.dev')
const isLocal = ['localhost', '127.0.0.1'].includes(base.hostname)
if (base.protocol !== 'https:' && !isLocal) throw new Error('Use https, because the key is sent along')
const name = isLocal ? 'FINDUI_API_KEY' : 'FINDUI_LIVE_API_KEY'
const key = process.env[name]
if (!key) throw new Error(`Set ${name}`)

// A redirect would send the key on to another address.
const response = await fetch(new URL('/api/catalog/health', base), { headers: { authorization: `Bearer ${key}` }, redirect: 'error' })
if (!response.ok) throw new Error(`${response.status} from ${base.host}: ${await response.text()}`)
const { libraries } = await response.json()
const checked = libraries.flatMap(({ health }) => health?.checkedOn ?? []).sort()
if (checked.length === 0) console.log('There has been no check yet')
else {
  const found = libraries.filter(({ health }) => health?.problem)
  const shown = found.filter(({ health }) => all || health.confirmed)
  if (shown.length > 0) console.table(Object.fromEntries(shown.map(({ id, site, health }) => [id, { Problem: health.problem, Since: health.problemSince, 'Last release': health.lastRelease ?? '', Website: site }])))
  const waiting = found.length - shown.length
  console.log(`${shown.length} to look at. Last check: ${checked.at(-1)}.${waiting > 0 ? ` ${waiting} more were found once, and --all shows them too.` : ''}`)
}
