import 'server-only'
import { createPool, type Pool, type PoolConnection } from 'mysql2/promise'

/** Kept outside the module, because in development every edit loads the module again. */
const store: typeof globalThis & { finduiPool?: Pool } = globalThis

export const hasDatabase = () => Boolean(process.env.DATABASE_URL)

export function getPool(): Pool {
  const uri = process.env.DATABASE_URL
  if (!uri) throw new Error('DATABASE_URL is not set')
  return (store.finduiPool ??= createPool({ uri, connectionLimit: 10, connectTimeout: 5000, enableKeepAlive: true }))
}

/** Everything in the job is saved, or nothing is. */
export async function inTransaction<T>(job: (db: PoolConnection) => Promise<T>): Promise<T> {
  const db = await getPool().getConnection()
  try {
    await db.beginTransaction()
    const result = await job(db)
    await db.commit()
    return result
  } catch (error) {
    await db.rollback().catch(() => {})
    throw error
  } finally {
    db.release()
  }
}
