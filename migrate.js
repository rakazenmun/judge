import { readFileSync } from 'node:fs'

const sql = readFileSync(new URL('./supabase.sql', import.meta.url), 'utf8')
const roots = readFileSync(new URL('./lib/supabase-ca.crt', import.meta.url), 'utf8')
export const version = Number(sql.match(/op='version' then return '(\d+)'/)[1])

export async function migrate(text, ca = roots) {
  const { default: pg } = await import('pg')
  const url = new URL(text)
  url.search = ''
  const db = new pg.Client({ connectionString: url.href, ssl: { ca }, connectionTimeoutMillis: 20000 })
  db.on('error', () => {})
  await db.connect()
  try {
    await db.query(sql)
  } finally {
    await db.end()
  }
}
