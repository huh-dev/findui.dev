import 'server-only'
import type { Pool, PoolConnection, RowDataPacket } from 'mysql2/promise'
import { getPool, inTransaction } from '@/lib/db'
import { LIBRARIES, type Library } from '@/lib/libraries'
import { FEATURED_DESIGN } from './design'
import { getHealth } from './health'
import { getMostUsed } from './most-used'
import { PICTURE, pictureUrl } from './picture-sizes'
import { getPictures } from './pictures'
import type { Search } from './search'
import { readFramework, readLibrary, type Catalog, type CatalogLibrary, type Framework } from './schema'

/** The hand-picked libraries live in lib/libraries.ts. They are listed with the rest, but the API cannot change them. */
export const FEATURED: readonly CatalogLibrary[] = LIBRARIES.map((library) => {
  const { name, fit, needs, price, install, skip, check, site, frameworks: own, package: packageName }: Library = library
  const frameworks = [...(own ?? [needs.some((need) => need.startsWith('React')) ? 'react' : 'html'])]
  return { id: library.id, name, fit, frameworks, needs, price, install, skip, check, site, package: packageName ?? null, ...FEATURED_DESIGN[library.id] }
})
const FEATURED_IDS: ReadonlySet<string> = new Set(FEATURED.map(({ id }) => id))

/** Everything that came in through the API. */
export async function getCatalog(db: Pool | PoolConnection = getPool()): Promise<Catalog> {
  const [[frameworks], [libraries]] = await Promise.all([
    db.query<(Framework & RowDataPacket)[]>('SELECT id, name, platforms, based_on AS basedOn, site FROM frameworks ORDER BY id'),
    db.query<(CatalogLibrary & RowDataPacket)[]>(
      `SELECT id, name, fit, needs, price, install, skip_for AS skip, works_when AS \`check\`, site, package,
        role, style, looks, finish, restyle, motion, covers,
        (SELECT JSON_ARRAYAGG(framework_id) FROM library_frameworks WHERE library_id = libraries.id) AS frameworks
      FROM libraries ORDER BY id`,
    ),
  ])
  return { frameworks, libraries }
}

/** When each library that came in during the last 7 days was added, in seconds. The ones the catalog started with were all added within a day, and they are not new. */
export async function getNewLibraries(): Promise<ReadonlyMap<string, number>> {
  const [rows] = await getPool().query<({ id: string; added: number } & RowDataPacket)[]>(
    `SELECT id, UNIX_TIMESTAMP(created_at) AS added FROM libraries
      WHERE created_at > NOW() - INTERVAL 7 DAY AND created_at > (SELECT MIN(created_at) FROM libraries) + INTERVAL 1 DAY`,
  )
  return new Map(rows.map(({ id, added }) => [id, Number(added)]))
}

/** The framework itself, then what it is based on, and so on. */
function lineage(id: string, byId: ReadonlyMap<string, Framework>) {
  const line: string[] = []
  for (let at: string | null = id; at !== null && !line.includes(at); at = byId.get(at)?.basedOn ?? null) line.push(at)
  return line
}

/** The same line without html, so Next.js counts React libraries but not everything that works on any website. */
const closeLineage = (id: string, byId: ReadonlyMap<string, Framework>) => lineage(id, byId).filter((one) => one === id || one !== 'html')

export async function hasLibrary(id: string) {
  if (FEATURED_IDS.has(id)) return true
  const [rows] = await getPool().query<RowDataPacket[]>('SELECT 1 FROM libraries WHERE id = ?', [id])
  return rows.length > 0
}

/** Every framework with the ids of the libraries made for it or for what it is based on, and the names of the most used ones. */
export async function getOverview() {
  const { frameworks, libraries } = await getCatalog()
  const byId = new Map(frameworks.map((framework) => [framework.id, framework]))
  const all = [...FEATURED, ...libraries]
  const names = new Map(all.map(({ id, name }) => [id, name]))
  return {
    frameworks: frameworks.map((framework) => {
      const madeFor = closeLineage(framework.id, byId)
      return {
        ...framework,
        madeFor,
        mostUsed: getMostUsed(madeFor).flatMap((one) => names.get(one) ?? []),
        libraries: all.filter((library) => library.frameworks.some((one) => madeFor.includes(one))).map(({ id }) => id),
      }
    }),
  }
}

/** How many of the wanted looks it has. Something unstyled can take on any look, so it stays in, after the ones that have it already. */
const countLooks = ({ looks }: CatalogLibrary, wanted: Search['looks']) => wanted.filter((one) => looks.includes(one)).length

const matches = (library: CatalogLibrary, { role, finish, covers, looks }: Search) =>
  (role.length === 0 || role.includes(library.role)) &&
  (finish.length === 0 || finish.includes(library.finish)) &&
  covers.every((one) => library.covers.includes(one)) &&
  (looks.length === 0 || library.finish === 'unstyled' || countLooks(library, looks) > 0)

/** What works in a framework and matches the search. The closest looks come first, then what is made for the framework itself. Null when the framework is unknown. */
export async function getForFramework(id: string, search: Search) {
  const { frameworks, libraries } = await getCatalog()
  const byId = new Map(frameworks.map((framework) => [framework.id, framework]))
  const framework = byId.get(id)
  if (!framework) return null
  const line = lineage(id, byId)
  const distance = ({ frameworks: own }: CatalogLibrary) => line.findIndex((one) => own.includes(one))
  const fitting = [...FEATURED, ...libraries]
    .filter((library) => distance(library) >= 0 && matches(library, search))
    .sort((a, b) => countLooks(b, search.looks) - countLooks(a, search.looks) || distance(a) - distance(b))
  const withDetails = await getDetails()
  const mostUsed = getMostUsed(closeLineage(id, byId))
  return {
    framework,
    found: fitting.length,
    libraries: fitting.map((library) => ({ ...withDetails(library), mostUsed: mostUsed.includes(library.id) })),
  }
}

/** Adds what is kept apart from the entry: how the library is doing and its pictures. */
async function getDetails() {
  const [pictures, health] = await Promise.all([getPictures(), getHealth()])
  return (library: CatalogLibrary, width: number = PICTURE.width) => ({
    ...library,
    lastRelease: health.get(library.id)?.lastRelease ?? null,
    problem: health.get(library.id)?.problem ?? null,
    // One theme is enough for an agent to see the design.
    pictures: (pictures.get(library.id) ?? []).flatMap(({ light, dark }) => {
      const address = light ?? dark
      return address ? [pictureUrl(address, width)] : []
    }),
  })
}

/** Everything about one library, with its small pictures. Null when there is none with this id. */
export async function getLibrary(id: string) {
  const library = [...FEATURED, ...(await getCatalog()).libraries].find((one) => one.id === id)
  return library ? (await getDetails())(library, PICTURE.small) : null
}

export type Result = { ok: true; saved: Record<string, number> } | { ok: false; errors: readonly string[] }

/** One write at a time, so what one call checks cannot be changed by another before it saves. */
const inTurn = (job: (db: PoolConnection) => Promise<Result>) =>
  inTransaction(async (db) => {
    await db.query('SELECT id FROM frameworks FOR UPDATE')
    return job(db)
  })

async function writeFrameworks(db: PoolConnection, frameworks: readonly Framework[]) {
  if (frameworks.length === 0) return
  await db.query(
    `INSERT INTO frameworks (id, name, platforms, site) VALUES ?
      ON DUPLICATE KEY UPDATE name = VALUES(name), platforms = VALUES(platforms), site = VALUES(site)`,
    [frameworks.map(({ id, name, platforms, site }) => [id, name, JSON.stringify(platforms), site])],
  )
  // Afterwards, because a framework can be based on one that comes later in the same call.
  for (const { id, basedOn } of frameworks) await db.query('UPDATE frameworks SET based_on = ? WHERE id = ?', [basedOn, id])
}

async function writeLibraries(db: PoolConnection, libraries: readonly CatalogLibrary[]) {
  if (libraries.length === 0) return
  await db.query(
    `INSERT INTO libraries (id, name, fit, needs, price, install, skip_for, works_when, site, package,
        role, style, looks, finish, restyle, motion, covers) VALUES ?
      ON DUPLICATE KEY UPDATE name = VALUES(name), fit = VALUES(fit), needs = VALUES(needs), price = VALUES(price), install = VALUES(install),
        skip_for = VALUES(skip_for), works_when = VALUES(works_when), site = VALUES(site), package = VALUES(package),
        role = VALUES(role), style = VALUES(style), looks = VALUES(looks), finish = VALUES(finish), restyle = VALUES(restyle), motion = VALUES(motion), covers = VALUES(covers)`,
    [
      libraries.map((one) => [
        ...[one.id, one.name, one.fit, JSON.stringify(one.needs), one.price, one.install, one.skip, one.check, one.site, one.package],
        ...[one.role, one.style, JSON.stringify(one.looks), one.finish, one.restyle, one.motion, JSON.stringify(one.covers)],
      ]),
    ],
  )
  await db.query('DELETE FROM library_frameworks WHERE library_id IN (?)', [libraries.map(({ id }) => id)])
  await db.query('INSERT INTO library_frameworks (library_id, framework_id) VALUES ?', [libraries.flatMap(({ id, frameworks }) => frameworks.map((one) => [id, one]))])
}

/** What the entries have to agree on with each other. */
function findConflicts(frameworks: ReadonlyMap<string, Framework>, libraries: ReadonlyMap<string, CatalogLibrary>) {
  const errors: string[] = []
  for (const { id, basedOn } of frameworks.values()) {
    if (basedOn === null) continue
    if (!frameworks.has(basedOn)) errors.push(`framework ${id}: basedOn "${basedOn}" does not exist, add it first or in the same call`)
    else if (lineage(basedOn, frameworks).includes(id)) errors.push(`framework ${id}: basedOn goes in a circle`)
  }
  const sites = new Map(FEATURED.map(({ site, id }) => [site.toLowerCase(), id]))
  for (const { id, site, frameworks: own } of libraries.values()) {
    for (const one of own) if (!frameworks.has(one)) errors.push(`library ${id}: framework "${one}" does not exist, add it first or in the same call`)
    const twin = sites.get(site.toLowerCase())
    if (twin) errors.push(`library ${id}: ${site} is already stored as "${twin}". Use that id, or a more exact address if it is another library`)
    else sites.set(site.toLowerCase(), id)
  }
  return errors
}

/** Adds new entries and replaces the ones with the same id. When anything is wrong, nothing is saved. */
export const save = (input: { frameworks: readonly unknown[]; libraries: readonly unknown[] }) =>
  inTurn(async (db): Promise<Result> => {
    const errors: string[] = []
    const newFrameworks = input.frameworks.map((entry, i) => readFramework(entry, `frameworks[${i}]`, errors))
    const newLibraries = input.libraries.map((entry, i) => readLibrary(entry, `libraries[${i}]`, errors))
    for (const { id } of newLibraries) if (FEATURED_IDS.has(id)) errors.push(`library ${id}: is edited in lib/libraries.ts, so leave it out`)
    for (const list of [newFrameworks, newLibraries]) {
      const ids = list.map(({ id }) => id).filter(Boolean)
      for (const id of new Set(ids.filter((one, i) => ids.indexOf(one) !== i))) errors.push(`${id}: is in this call twice`)
    }
    if (errors.length > 0) return { ok: false, errors }

    const now = await getCatalog(db)
    const frameworks = new Map(now.frameworks.map((one) => [one.id, one]))
    const libraries = new Map(now.libraries.map((one) => [one.id, one]))
    const saved = {
      frameworksAdded: newFrameworks.filter(({ id }) => !frameworks.has(id)).length,
      frameworksUpdated: newFrameworks.filter(({ id }) => frameworks.has(id)).length,
      librariesAdded: newLibraries.filter(({ id }) => !libraries.has(id)).length,
      librariesUpdated: newLibraries.filter(({ id }) => libraries.has(id)).length,
    }
    for (const one of newFrameworks) frameworks.set(one.id, one)
    for (const one of newLibraries) libraries.set(one.id, one)

    const conflicts = findConflicts(frameworks, libraries)
    if (conflicts.length > 0) return { ok: false, errors: conflicts }
    await writeFrameworks(db, newFrameworks)
    await writeLibraries(db, newLibraries)
    return { ok: true, saved }
  })

/** Takes one entry away. A framework that something still points at stays. */
export const remove = (kind: 'framework' | 'library', id: string) =>
  inTurn(async (db): Promise<Result> => {
    const { frameworks, libraries } = await getCatalog(db)
    if (kind === 'library') {
      if (!libraries.some((one) => one.id === id)) return { ok: false, errors: [`library ${id}: is not in the catalog`] }
      await db.query('DELETE FROM libraries WHERE id = ?', [id])
      await db.query('DELETE FROM library_pictures WHERE library_id = ?', [id])
      await db.query('DELETE FROM library_health WHERE library_id = ?', [id])
      return { ok: true, saved: { librariesRemoved: 1 } }
    }
    if (!frameworks.some((one) => one.id === id)) return { ok: false, errors: [`framework ${id}: is not in the catalog`] }
    const users = [
      ...frameworks.filter(({ basedOn }) => basedOn === id),
      ...[...FEATURED, ...libraries].filter((library) => library.frameworks.includes(id)),
    ].map((one) => one.id)
    if (users.length > 0) return { ok: false, errors: [`framework ${id}: is still used by ${users.join(', ')}`] }
    await db.query('DELETE FROM frameworks WHERE id = ?', [id])
    return { ok: true, saved: { frameworksRemoved: 1 } }
  })
