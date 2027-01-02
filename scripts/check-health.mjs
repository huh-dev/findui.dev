/* Looks up the newest release of every library, and whether it is deprecated, archived or gone, and saves that on a findui server.
   It runs every Monday in .github/workflows/health.yml, and takes about a minute.
   Local: GITHUB_TOKEN=$(gh auth token) pnpm health:check http://localhost:3000
   Live:  the same without the address, with the key of the live server as FINDUI_LIVE_API_KEY in .env
   Add --dry to only see what it finds. */
const args = process.argv.slice(2)
const dry = args.includes('--dry')
const base = new URL(args.find((one) => one !== '--dry') ?? 'https://findui.dev')
const isLocal = ['localhost', '127.0.0.1'].includes(base.hostname)
if (base.protocol !== 'https:' && !isLocal) throw new Error('Use https, because the key is sent along')
const keyName = isLocal ? 'FINDUI_API_KEY' : 'FINDUI_LIVE_API_KEY'
const key = process.env[keyName]
if (!key) throw new Error(`Set ${keyName}`)
const token = process.env.GITHUB_TOKEN
if (!token) throw new Error('Set GITHUB_TOKEN, such as GITHUB_TOKEN=$(gh auth token)')

const PER_CALL = 400
const REPOS_PER_CALL = 50
/** More failed lookups than this means that something is wrong with the check, not with the libraries. */
const MOST_FAILED = 0.1
const OLDEST_MONTH = new Date(Date.now() - 400 * 86_400_000).toISOString().slice(0, 7)

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

/** The answer as JSON, or null when it does not exist. Tries again when the other side is busy. */
async function get(address, options = {}) {
  for (let turn = 1; ; turn++) {
    try {
      const response = await fetch(address, { ...options, headers: { 'user-agent': 'findui-check', ...options.headers }, signal: AbortSignal.timeout(20_000) })
      if (response.status === 404) return null
      if (response.ok) return await response.json()
      throw new Error(`${response.status} from ${new URL(address).host}`)
    } catch (error) {
      if (turn === 3) throw error
      await wait(turn * 1500)
    }
  }
}

/** Runs the job for every item, a few at a time. */
async function each(items, atOnce, job) {
  const waiting = [...items]
  await Promise.all(Array.from({ length: atOnce }, async () => {
    for (let item = waiting.shift(); item !== undefined; item = waiting.shift()) await job(item)
  }))
}

async function server(options) {
  const response = await fetch(new URL('/api/catalog/health', base), {
    ...options,
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    // A redirect would send the key on to another address.
    redirect: 'error',
  })
  if (!response.ok) throw new Error(`${response.status} from ${base.host}: ${await response.text()}`)
  return response.json()
}

/** Which registry has the package. The install line tells, unless the name can only be from npm. */
function registryOf({ install, package: name }) {
  if (!name) return null
  if (name.startsWith('@')) return 'npm'
  if (/^(flutter|dart) /.test(install)) return 'pub'
  if (/^(dotnet|Install-Package) /.test(install)) return 'nuget'
  if (/^composer /.test(install)) return 'packagist'
  if (/^(bundle|gem) /.test(install)) return 'rubygems'
  if (/^(pip|pipx|uv|uvx|poetry) /.test(install)) return 'pypi'
  if (/^[\w.-]+:[\w.-]+$/.test(name)) return 'maven'
  return 'npm'
}

const readRepo = (address) => {
  const found = /github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#?]|$)/.exec(address ?? '')
  return found ? `${found[1]}/${found[2]}` : null
}

const isEarly = (version) => /-|\d(a|b|rc)\d+$|\b(pre|dev|alpha|beta|rc)\d*\b/i.test(version)

/** What the versions of a package, as { version, date, deprecated }, say about it. */
function readVersions(all, install) {
  const dated = all.filter(({ date }) => date).sort((a, b) => b.date.localeCompare(a.date))
  const stable = dated.filter(({ version }) => !isEarly(version))
  // Early versions only count when there is nothing else, or when people are told to install one.
  const pinned = dated.some(({ version }) => isEarly(version) && install.includes(version))
  const counted = pinned || stable.length === 0 ? dated : stable
  const newest = counted.find(({ deprecated }) => !deprecated) ?? counted[0]
  const months = {}
  for (const { date } of counted) if (date.slice(0, 7) >= OLDEST_MONTH) months[date.slice(0, 7)] = (months[date.slice(0, 7)] ?? 0) + 1
  return {
    version: newest?.version ?? null,
    lastRelease: newest?.date.slice(0, 10) ?? null,
    months: newest ? months : null,
    // One bad version is taken back now and then. A library that is given up has it on the newest ones.
    deprecated: dated.length > 0 && dated.slice(0, 3).every(({ deprecated }) => deprecated),
  }
}

const DEPS = 'https://api.deps.dev/v3/systems'
/** Where to ask the registry itself whether a package is really gone. Maven is not one place, so there it cannot be known. */
const REGISTRIES = {
  npm: (name) => `https://registry.npmjs.org/${name}/latest`,
  nuget: (name) => `https://api.nuget.org/v3-flatcontainer/${name.toLowerCase()}/index.json`,
  rubygems: (name) => `https://rubygems.org/api/v1/gems/${name}.json`,
  pypi: (name) => `https://pypi.org/pypi/${name}/json`,
}

/** The versions of a package. Null when nobody knows it, and "gone" when its own registry says so. */
async function getVersions(registry, name) {
  if (registry === 'pub') {
    const found = await get(`https://pub.dev/api/packages/${name}`)
    return found ? found.versions.map(({ version, published }) => ({ version, date: published, deprecated: Boolean(found.isDiscontinued) })) : 'gone'
  }
  if (registry === 'packagist') {
    const found = await get(`https://repo.packagist.org/p2/${name}.json`)
    // Each entry only has what is different from the one before it, and the first one has everything.
    const versions = found?.packages[name]
    return versions ? versions.map(({ version, time }) => ({ version, date: time, deprecated: Boolean(versions[0]?.abandoned) })) : 'gone'
  }
  const found = await get(`${DEPS}/${registry}/packages/${encodeURIComponent(name)}`)
  if (found) return found.versions.map(({ versionKey, publishedAt, isDeprecated }) => ({ version: versionKey.version, date: publishedAt, deprecated: isDeprecated }))
  return REGISTRIES[registry] && !(await get(REGISTRIES[registry](name))) ? 'gone' : null
}

async function findRepo(registry, name, version) {
  if (!DEPS_SYSTEMS.has(registry) || !version) return null
  const found = await get(`${DEPS}/${registry}/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}`)
  return readRepo(found?.links?.find(({ label }) => label === 'SOURCE_REPO')?.url)
}
const DEPS_SYSTEMS = new Set(['npm', 'nuget', 'maven', 'rubygems', 'pypi'])

/** Many repos in one call. One that does not exist is left out of the answer. */
async function getRepos(repos) {
  const wanted = repos.map((repo, i) => {
    const [owner, name] = repo.split('/')
    return `r${i}: repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
      nameWithOwner isArchived releases(first: 50, orderBy: { field: CREATED_AT, direction: DESC }) { nodes { tagName publishedAt isPrerelease } }
    }`
  })
  const { data, errors } = await get('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: `{ ${wanted.join('\n')} }` }),
  })
  if (!data || errors?.some(({ type }) => type !== 'NOT_FOUND')) throw new Error(`GitHub did not answer: ${errors?.[0]?.message}`)
  return repos.map((repo, i) => [repo, data[`r${i}`]])
}

const started = Date.now()
const { libraries } = await server()
const failed = []
const results = new Map()

await each(libraries, 16, async (library) => {
  const registry = registryOf(library)
  try {
    const versions = registry && (await getVersions(registry, library.package))
    const known = Array.isArray(versions) ? readVersions(versions, library.install) : { version: null, lastRelease: null, months: null, deprecated: false }
    const own = readRepo(library.site) ?? readRepo(library.install)
    const repo = own ?? library.health?.repo ?? (registry && (await findRepo(registry, library.package, known.version)))
    results.set(library.id, { ...known, repo, isOwnRepo: Boolean(own), gone: versions === 'gone' })
  } catch (error) {
    failed.push(`${library.id}: ${error.message}`)
  }
})

const repos = [...new Set([...results.values()].flatMap(({ repo }) => repo ?? []))]
const groups = Array.from({ length: Math.ceil(repos.length / REPOS_PER_CALL) }, (_, i) => repos.slice(i * REPOS_PER_CALL, (i + 1) * REPOS_PER_CALL))
const found = new Map()
await each(groups, 3, async (group) => {
  for (const [repo, one] of await getRepos(group)) found.set(repo, one)
})

const health = [...results].map(([id, { version, lastRelease, months, deprecated, repo, isOwnRepo, gone }]) => {
  const github = repo ? found.get(repo) : null
  // Without a package, the releases on GitHub are the next best thing.
  const fromGithub = !lastRelease && github && readVersions(github.releases.nodes.map(({ tagName, publishedAt, isPrerelease }) => ({ version: isPrerelease ? `${tagName}-pre` : tagName, date: publishedAt, deprecated: false })), '')
  const release = fromGithub?.lastRelease ? { version: fromGithub.version.slice(0, 80), lastRelease: fromGithub.lastRelease, months: fromGithub.months } : { version, lastRelease, months }
  // A package can still point at the repo it had before it moved, so that one alone does not say that the library is given up.
  const archived = github?.isArchived ? (isOwnRepo ? 'archived' : 'old-repo') : null
  return { id, repo: github?.nameWithOwner ?? null, ...release, problem: gone ? 'gone' : deprecated ? 'deprecated' : archived }
})

const problems = health.filter(({ problem }) => problem)
console.log(`${health.length} of ${libraries.length} checked in ${Math.round((Date.now() - started) / 1000)} seconds, ${health.filter(({ lastRelease }) => lastRelease).length} with a release, ${repos.length} repos`)
// The logs of this repo are public, so the names only show on your own computer.
if (!process.env.CI) {
  if (problems.length > 0) console.table(problems.map(({ id, problem, lastRelease }) => ({ id, problem, lastRelease })))
  for (const line of failed) console.log(`Failed: ${line}`)
}
if (failed.length > libraries.length * MOST_FAILED) throw new Error(`${failed.length} lookups failed, so nothing was saved`)
if (!dry) {
  for (let i = 0; i < health.length; i += PER_CALL) await server({ method: 'POST', body: JSON.stringify({ health: health.slice(i, i + PER_CALL) }) })
  console.log(`Saved on ${base.host}. ${problems.length} have a problem, pnpm health shows them`)
}
