import { readFile } from 'node:fs/promises'

export async function storage(env, production, request = fetch) {
  const url = env.SUPABASE_URL?.trim(),
    key = env.SUPABASE_SECRET_KEY?.trim()
  if (url || key || production) {
    if (!url || !key || !key.startsWith('sb_secret_') || new URL(url).protocol !== 'https:')
      throw Error('Set SUPABASE_URL and a server-only SUPABASE_SECRET_KEY (sb_secret_…).')
    const endpoint = new URL('/rest/v1/rpc/wn_judge', url)
    return async (op, payload = {}) => {
      const res = await request(endpoint, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(60000),
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ op, payload }),
      })
      if (res.status === 401)
        throw Error(
          'Supabase HTTP 401. Copy the complete SUPABASE_SECRET_KEY from the project matching SUPABASE_URL. Check for truncation or a revoked key.',
        )
      if (!res.ok)
        throw Error(
          'Supabase HTTP ' + res.status + '. Check server credentials and run supabase.sql.',
        )
      return res.json()
    }
  }
  const db = new (await import('@electric-sql/pglite')).PGlite()
  await db.exec('create role anon; create role authenticated; create role service_role bypassrls;')
  await db.exec(await readFile(new URL('./supabase.sql', import.meta.url), 'utf8'))
  return async (op, payload = {}) =>
    (
      await db.query('select public.wn_judge($1,$2::jsonb) as result', [
        op,
        JSON.stringify(payload),
      ])
    ).rows[0].result
}
