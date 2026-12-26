import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const root = resolve('dist')
const api = new URL(process.env.PARTNER_API_ORIGIN || 'https://vels-agro-sg.onrender.com')
const types = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2', '.ico':'image/x-icon' }

createServer(async (req, res) => {
  const fail = status => res.writeHead(status).end()
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  try {
    const url = new URL(req.url, 'http://localhost')
    const path = decodeURIComponent(url.pathname)
    if (path.startsWith('/api/')) {
      if (!/^\/api\/v1\/auth\/partner\/[\w-]+(?:\/[\w-]+)?$/.test(path)) return fail(404)
      if (req.headers['x-requested-with'] !== 'PartnerPortal' ||
          (req.headers.origin && req.headers.origin !== 'https://' + req.headers.host)) return fail(403)
      if (!['GET','POST','PUT','DELETE'].includes(req.method)) return fail(405)
      const chunks = []
      let size = 0
      for await (const chunk of req) {
        size += chunk.length
        if (size > 65536) return fail(413)
        chunks.push(chunk)
      }
      const headers = { 'Content-Type':'application/json', 'X-Requested-With':'PartnerPortal', 'User-Agent':req.headers['user-agent'] || 'PartnerPortal' }
      const cookie = req.headers.cookie?.split(/;\s*/).find(v => /^vels_partner=[a-f0-9]{96}$/.test(v))
      if (cookie) headers.Cookie = cookie
      const upstream = await fetch(api.origin + path + url.search, {
        method:req.method, headers, redirect:'error', signal:AbortSignal.timeout(14000),
        body:size ? Buffer.concat(chunks) : undefined
      })
      const body = await upstream.text()
      res.writeHead(upstream.status, {'Content-Type':'application/json','Cache-Control':'private, no-store','Set-Cookie':upstream.headers.getSetCookie()})
      return res.end(body)
    }
    if (!['HEAD','GET'].includes(req.method)) return fail(405)
    const file = resolve(root, '.' + (extname(path) ? path : '/index.html'))
    if (!file.startsWith(root + sep)) return fail(404)
    const body = await readFile(file)
    res.writeHead(200, {'Content-Type':types[extname(file)] || 'application/octet-stream'})
    res.end(body)
  } catch (error) {
    fail(error.code === 'ENOENT' ? 404 : error instanceof URIError ? 400 : 502)
  }
}).listen(Number(process.env.PORT || 5174), '0.0.0.0')
