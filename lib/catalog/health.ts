import 'server-only'
import type { RowDataPacket } from 'mysql2/promise'
import { getPool, inTransaction } from '@/lib/db'
import type { Releases } from './releases'

const PROBLEMS = ['gone', 'deprecated', 'archived', 'old-repo'] as const
type Problem = (typeof PROBLEMS)[number]

/** A registry can be wrong for a moment, so people only see a problem that the next weekly check finds too. */
const DAYS_TO_CONFIRM = 6
const MONTHS = 12

/** What one check says about one library. */
type Check = {
  id: string
  repo: string | null
  version: string | null
  /** A day, such as 2026-11-29. */
  lastRelease: string | null
  /** How many releases each month had, such as { '2026-11': 4 }. */
  months: Readonly<Record<string, number>> | null
  problem: Problem | null
}

type Row = Omit<Check, 'id'> & { problemSince: string | null; checkedOn: string; confirmed: 0 | 1 | null }

export type Health = {
  version: string | null
  lastRelease: string | null
  releases: Releases | null
  /** Only what two checks in a row have found. The other problems mostly mean that our entry is behind, so only the owner sees them. */
  problem: 'deprecated' | 'archived' | null
}

async function getRows(): Promise<ReadonlyMap<string, Row>> {
  const [rows] = await getPool().query<(Row & { id: string } & RowDataPacket)[]>(
    `SELECT library_id AS id, repo, version, DATE_FORMAT(last_release, '%Y-%m-%d') AS lastRelease, months, problem,
        DATE_FORMAT(problem_since, '%Y-%m-%d') AS problemSince, DATE_FORMAT(checked_on, '%Y-%m-%d') AS checkedOn,
        DATEDIFF(checked_on, problem_since) >= ? AS confirmed
      FROM library_health`,
    [DAYS_TO_CONFIRM],
  )
  return new Map(rows.map(({ id, repo, version, lastRelease, months, problem, problemSince, checkedOn, confirmed }) => [id, { repo, version, lastRelease, months, problem, problemSince, checkedOn, confirmed }]))
}

/** This month and the ones before it, with the oldest first. */
function lastMonths(now: Date) {
  return Array.from({ length: MONTHS }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - MONTHS + 1 + i, 1)).toISOString().slice(0, 7))
}

/** What the weekly check found, for every library that it knows something about. */
export async function getHealth(now = new Date()): Promise<ReadonlyMap<string, Health>> {
  const months = lastMonths(now)
  return new Map(
    [...(await getRows())].map(([id, { version, lastRelease, months: counts, problem, confirmed }]) => [
      id,
      {
        version,
        lastRelease,
        releases: counts && lastRelease ? { from: months[0] ?? '', counts: months.map((month) => counts[month] ?? 0) } : null,
        problem: confirmed && (problem === 'deprecated' || problem === 'archived') ? problem : null,
      },
    ]),
  )
}

/** What scripts/check-health.mjs and scripts/health.mjs need to know about each library. */
export async function getForCheck(libraries: readonly { id: string; name: string; install: string; site: string; package: string | null }[]) {
  const rows = await getRows()
  return libraries.map(({ id, name, install, site, package: packageName }) => {
    const row = rows.get(id)
    return {
      ...{ id, name, install, site, package: packageName },
      health: row ? { repo: row.repo, lastRelease: row.lastRelease, problem: row.problem, problemSince: row.problemSince, confirmed: Boolean(row.confirmed), checkedOn: row.checkedOn } : null,
    }
  })
}

const DAY = /^\d{4}-\d{2}-\d{2}$/
const REPO = /^[\w.-]+\/[\w.-]+$/
const isDay = (value: string) => DAY.test(value) && !Number.isNaN(Date.parse(value))
const isMonths = (value: unknown): value is Record<string, number> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.entries(value).every(([month, count]) => isDay(`${month}-01`) && Number.isSafeInteger(count) && count > 0)

function readCheck(entry: unknown, at: string, known: ReadonlySet<string>, errors: string[]): Check {
  const given: Record<string, unknown> = typeof entry === 'object' && entry !== null ? { ...entry } : {}
  const { id, repo = null, version = null, lastRelease = null, months = null, problem = null, ...rest } = given
  const fail = (what: string) => errors.push(`${at}: ${what}`)
  const text = (name: string, value: unknown, max: number, fits: (value: string) => boolean = Boolean) => {
    if (value === null) return null
    if (typeof value === 'string' && value.length <= max && fits(value)) return value
    fail(`${name} is not valid`)
    return null
  }
  if (typeof id !== 'string' || !known.has(id)) fail(`there is no library "${String(id)}"`)
  const found = PROBLEMS.find((one) => one === problem) ?? null
  if (problem !== found) fail(`problem must be null or one of ${PROBLEMS.join(', ')}`)
  if (months !== null && !isMonths(months)) fail('months must look like { "2026-11": 4 }')
  for (const field of Object.keys(rest)) fail(`${field} is not a known field`)
  return {
    id: String(id),
    repo: text('repo', repo, 140, (value) => REPO.test(value)),
    version: text('version', version, 80),
    lastRelease: text('lastRelease', lastRelease, 10, isDay),
    months: isMonths(months) ? months : null,
    problem: found,
  }
}

/** Replaces what was known about these libraries. When anything is wrong, nothing is saved. */
export async function saveHealth(entries: readonly unknown[], known: ReadonlySet<string>) {
  const errors: string[] = []
  const checks = entries.map((entry, i) => readCheck(entry, `health[${i}]`, known, errors))
  if (errors.length > 0) return { ok: false, errors } as const
  if (checks.length > 0) {
    const today = new Date().toISOString().slice(0, 10)
    await inTransaction((db) =>
      // The day a problem began stays for as long as it is the same problem. It comes before problem, because MySQL sets them in this order.
      db.query(
        `INSERT INTO library_health (library_id, repo, version, last_release, months, problem, problem_since, checked_on) VALUES ?
          ON DUPLICATE KEY UPDATE repo = VALUES(repo), version = VALUES(version), last_release = VALUES(last_release), months = VALUES(months),
            problem_since = IF(problem <=> VALUES(problem), problem_since, VALUES(problem_since)), problem = VALUES(problem), checked_on = VALUES(checked_on)`,
        [checks.map(({ id, repo, version, lastRelease, months, problem }) => [id, repo, version, lastRelease, months && JSON.stringify(months), problem, problem && today, today])],
      ),
    )
  }
  return { ok: true, saved: { librariesChecked: checks.length } } as const
}
