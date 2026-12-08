import { createServer } from 'node:http'
import { checkDatabase, closeDatabase } from './database.js'

const host = '127.0.0.1'
const port = Number(process.env.PORT?.trim() || 3001)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer from 1 to 65535.')
}

function sendJson(response, code, body) {
  response.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(JSON.stringify(body))
}

const server = createServer(async (request, response) => {
  const path = request.url?.split('?')[0]
  if (path !== '/health' && path !== '/health/db') {
    return sendJson(response, 404, { status: 'not_found' })
  }
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return sendJson(response, 405, { status: 'method_not_allowed' })
  }
  if (path === '/health') return sendJson(response, 200, { status: 'ok' })

  const status = await checkDatabase()
  return sendJson(response, status === 'connected' ? 200 : 503, { status })
})

server.listen(port, host, () => console.log(`ClubCompass backend: http://${host}:${port}`))

function shutdown() {
  server.close(async () => {
    await closeDatabase()
  })
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
