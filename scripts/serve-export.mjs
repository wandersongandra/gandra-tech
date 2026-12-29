/**
 * Servidor estático local que aplica out/_headers, para QA de CSP.
 * Não substitui o Cloudflare Pages; só reproduz o suficiente para o console.
 */
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const root = path.resolve(process.cwd(), 'out')
const port = Number(process.env.QA_PORT || 4173)
const headersFile = fs.readFileSync(path.join(root, '_headers'), 'utf8').replace(/\r\n?/g, '\n')

function parseHeaders(source) {
  const rules = []
  let current = null
  for (const raw of source.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    if (/^\S/.test(raw)) {
      current = { pattern: raw.trim(), headers: [], unset: new Set() }
      rules.push(current)
      continue
    }
    if (!current) continue
    const line = raw.trim()
    if (line.startsWith('! ')) {
      current.unset.add(line.slice(2).trim())
      continue
    }
    const idx = line.indexOf(':')
    if (idx === -1) continue
    current.headers.push([line.slice(0, idx).trim(), line.slice(idx + 1).trim()])
  }
  return rules
}

const rules = parseHeaders(headersFile)

function match(pattern, urlPath) {
  if (pattern === '/*') return true
  if (pattern.endsWith('/*')) return urlPath.startsWith(pattern.slice(0, -1))
  return urlPath === pattern || urlPath === `${pattern}.html` || `${urlPath}.html` === pattern
}

function headersFor(urlPath) {
  const applied = new Map()
  for (const rule of rules) {
    if (rule.pattern.startsWith('https://')) continue
    if (!match(rule.pattern, urlPath)) continue
    for (const name of rule.unset) applied.delete(name.toLowerCase())
    for (const [name, value] of rule.headers) applied.set(name.toLowerCase(), [name, value])
  }
  return [...applied.values()]
}

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
}

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0])
  const candidates = [
    clean,
    clean.endsWith('/') ? `${clean}index.html` : `${clean}.html`,
    `${clean}/index.html`,
  ]
  for (const candidate of candidates) {
    const absolute = path.normalize(path.join(root, candidate))
    if (!absolute.startsWith(root)) continue
    if (fs.existsSync(absolute) && fs.statSync(absolute).isFile()) return absolute
  }
  const notFound = path.join(root, '404.html')
  return fs.existsSync(notFound) ? notFound : null
}

const server = http.createServer((req, res) => {
  const urlPath = new URL(req.url || '/', `http://127.0.0.1:${port}`).pathname
  const file = resolveFile(urlPath)
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Not found')
    return
  }
  const status = file.endsWith(`${path.sep}404.html`) && urlPath !== '/404.html' && urlPath !== '/404' ? 404 : 200
  const headers = Object.fromEntries(headersFor(urlPath === '/' ? '/' : urlPath.replace(/\.html$/, '') || '/'))
  headers['Content-Type'] = types[path.extname(file).toLowerCase()] || 'application/octet-stream'
  res.writeHead(status, headers)
  res.end(fs.readFileSync(file))
})

server.listen(port, '127.0.0.1', () => {
  console.log(`export server on http://127.0.0.1:${port}`)
})
