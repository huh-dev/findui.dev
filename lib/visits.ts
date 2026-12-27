import 'server-only'
import type { RowDataPacket } from 'mysql2/promise'
import { getPool, hasDatabase } from '@/lib/db'

export type Visits = {
  count: number
  /** The month of the first one, such as "December 2026". */
  since: string
}

export async function addVisit() {
  await getPool().query('INSERT INTO visits (day, total) VALUES (UTC_DATE(), 1) ON DUPLICATE KEY UPDATE total = total + 1')
}

/** Null when there are none yet or the database does not answer. A page is complete without them. */
export async function getVisits(): Promise<Visits | null> {
  if (!hasDatabase()) return null
  try {
    const [[row]] = await getPool().query<RowDataPacket[]>(
      "SELECT CAST(SUM(total) AS CHAR) AS count, DATE_FORMAT(MIN(day), '%Y-%m-%d') AS first FROM visits",
    )
    if (!row?.count) return null
    const since = new Date(`${row.first}T00:00:00Z`).toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    return { count: Number(row.count), since }
  } catch (error) {
    console.error('The visits could not be read', error)
    return null
  }
}
