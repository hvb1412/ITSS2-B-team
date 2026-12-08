import { checkDatabase, closeDatabase } from './database.js'

try {
  const status = await checkDatabase()
  console.log(`PostgreSQL: ${status}`)
  if (status !== 'connected') process.exitCode = 1
} finally {
  await closeDatabase()
}
