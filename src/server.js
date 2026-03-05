import http from 'node:http'
import { routes } from './routes.js'
import { json } from './middlewares/json.js'
import { URL } from 'node:url'

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }
  await json(req, res)
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`)
  const { pathname: url, searchParams } = parsedUrl
  req.query = Object.fromEntries(searchParams.entries())


  const route = routes.find(route => {
  const routePathRegex = new RegExp(
    `^${route.path.replace(/:([a-zA-Z]+)/g, '(?<$1>[^/]+)')}$`
  )

  const match = url.match(routePathRegex)

  if (match) {
    req.params = match.groups
    return route.method === req.method
  }

  return false
})

  if (route) {
    return route.handler(req, res)
  }

  res.writeHead(404, { 'Content-Type': 'application/json' })
  return res.end(JSON.stringify({ error: 'Not Found' }))
})

server.listen(3333, () => {
  console.log('🚀 Server running on http://localhost:3333')
})