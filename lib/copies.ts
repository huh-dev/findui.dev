import 'server-only'
import type { RowDataPacket } from 'mysql2/promise'
import { getPool } from '@/lib/db'
import { COPIES, type Copy } from '@/lib/skill'

export async function addCopy(what: Copy) {
  await getPool().query('INSERT INTO copies (day, what, total) VALUES (UTC_DATE(), ?, 1) ON DUPLICATE KEY UPDATE total = total + 1', [what])
}

/** How often each was copied. Only for the owner, so no page shows it. Days are in UTC. */
export async function getCopies() {
  const [rows] = await getPool().query<RowDataPacket[]>(
    `SELECT what, SUM(total) AS total, SUM(IF(day = UTC_DATE(), total, 0)) AS today, SUM(IF(day > UTC_DATE() - INTERVAL 7 DAY, total, 0)) AS week
     FROM copies GROUP BY what`,
  )
  return COPIES.map((what) => {
    const row = rows.find((one) => one.what === what)
    return { what, today: Number(row?.today ?? 0), week: Number(row?.week ?? 0), total: Number(row?.total ?? 0) }
  })
}
