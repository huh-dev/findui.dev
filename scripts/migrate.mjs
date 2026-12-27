/* Runs the files in db/migrations that this database has not had yet, in order: pnpm db:migrate
   Never change a file that has run somewhere. Add a new one instead. */
import { readdir, readFile } from 'node:fs/promises'
import { createConnection } from 'mysql2/promise'

const FOLDER = new URL('../db/migrations/', import.meta.url)

const uri = process.env.DATABASE_URL
if (!uri) throw new Error('Set DATABASE_URL in .env')

const db = await createConnection({ uri, multipleStatements: true })
try {
  await db.query('CREATE TABLE IF NOT EXISTS migrations (name VARCHAR(120) PRIMARY KEY, ran_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)')
  const [ran] = await db.query('SELECT name FROM migrations')
  const files = (await readdir(FOLDER)).filter((name) => name.endsWith('.sql')).sort()
  const waiting = files.filter((name) => !ran.some((one) => one.name === name))
  for (const name of waiting) {
    await db.query(await readFile(new URL(name, FOLDER), 'utf8'))
    await db.query('INSERT INTO migrations (name) VALUES (?)', [name])
    console.log(`Ran ${name}`)
  }
  if (waiting.length === 0) console.log('The database is up to date')
} finally {
  await db.end()
}
