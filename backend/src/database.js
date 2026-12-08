import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL?.trim()
let pool

export async function checkDatabase() {
  if (!connectionString) return 'not_configured'

  const url = URL.parse(connectionString)
  if (!url?.hostname || !['postgres:', 'postgresql:'].includes(url.protocol)) {
    return 'invalid_configuration'
  }

  try {
    if (!pool) {
      pool = new Pool({
        connectionString,
        enableChannelBinding: true,
        connectionTimeoutMillis: 5000,
        query_timeout: 5000,
        max: 3,
      })
      pool.on('error', () => console.warn('PostgreSQL closed an idle connection.'))
    }

    await pool.query('SELECT 1')
    return 'connected'
  } catch {
    return 'unavailable'
  }
}

export async function closeDatabase() {
  await pool?.end()
}
