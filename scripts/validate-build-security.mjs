import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { hasCspSource, hasTurnstilePreload } from './csp-sources.mjs'

const root = process.cwd()
const outDir = path.join(root, 'out')
const expectedPublicFiles = [
  '_headers',
  'robots.txt',
  'sitemap.xml',
  'llms.txt',
  'site-catalog.json',
  'sw.js',
  '.well-known/security.txt',
]
const failures = []
let expectedRoutes = []
const catalogPath = path.join(outDir, 'site-catalog.json')
if (!fs.existsSync(catalogPath)) {
  failures.push('site-catalog.json ausente no export')
} else {
  try {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'))
    if (!Array.isArray(catalog.navigationRoutes) || catalog.navigationRoutes.length === 0) {
      failures.push('site-catalog.json sem navigationRoutes')
    } else {
      expectedRoutes = catalog.navigationRoutes
    }
  } catch {
    failures.push('site-catalog.json inválido')
  }
}
const leadSubmissionEnabled = process.env.NEXT_PUBLIC_LEADS_ENABLED === '1' &&
  Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)

function exists(relativePath) {
  return fs.existsSync(path.join(outDir, relativePath))
}

function routeExists(route) {
  if (route === '/') return exists('index.html')
  const normalized = route.replace(/^\//, '')
  return exists(path.join(normalized, 'index.html')) || exists(`${normalized}.html`)
}

function collectFiles(directory) {
  const files = []
  if (!fs.existsSync(directory)) return files

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...collectFiles(absolute))
    else files.push(absolute)
  }

  return files
}

function getDirective(csp, directiveName) {
  return csp
    .split(';')
    .map((part) => part.trim())
    .find((part) => part === directiveName || part.startsWith(`${directiveName} `))
}

if (!fs.existsSync(outDir) || !fs.statSync(outDir).isDirectory()) {
  failures.push('a pasta out/ não foi gerada')
} else {
  for (const route of expectedRoutes) {
    if (!routeExists(route)) failures.push(`rota ausente no export: ${route}`)
  }

  for (const file of expectedPublicFiles) {
    if (!exists(file)) failures.push(`arquivo público ausente no export: ${file}`)
  }

  const files = collectFiles(outDir)
  const sourceMaps = files.filter((file) => file.toLowerCase().endsWith('.map'))
  if (sourceMaps.length) failures.push(`source maps encontrados no export: ${sourceMaps.length}`)

  const sensitiveFiles = files.filter((file) => {
    const relative = path.relative(outDir, file)
    return (
      /(^|[\\/])\.env(?:\.|$)/i.test(relative) ||
      /(^|[\\/])(?:\.npmrc|\.gitconfig|id_rsa|id_ed25519)$/i.test(relative) ||
      /\.(?:pem|key|p12|pfx|sql|dump|bak|log|sqlite|sqlite3|db|kdbx|jks|keystore|crt|cer|der)$/i.test(relative)
    )
  })
  if (sensitiveFiles.length) {
    failures.push(`arquivos potencialmente sensíveis encontrados no export: ${sensitiveFiles.length}`)
  }

  const htmlFiles = files.filter((file) => file.toLowerCase().endsWith('.html'))
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8')
    const relative = path.relative(outDir, file)

    if (/\bon[a-z]+\s*=/i.test(html)) {
      failures.push(`handler HTML inline encontrado em ${relative}`)
    }

    if (/\bjavascript\s*:/i.test(html)) {
      failures.push(`URL javascript: encontrada em ${relative}`)
    }

    if (/\b(?:src|href|action)\s*=\s*["']http:\/\//i.test(html)) {
      failures.push(`recurso HTTP inseguro encontrado em ${relative}`)
    }

    for (const match of html.matchAll(/<a\b[^>]*\btarget\s*=\s*["']?_blank["']?[^>]*>/gi)) {
      const tag = match[0]
      if (!/\brel\s*=\s*["'][^"']*\bnoopener\b/i.test(tag) || !/\brel\s*=\s*["'][^"']*\bnoreferrer\b/i.test(tag)) {
        failures.push(`link target="_blank" sem rel="noopener noreferrer" em ${relative}`)
      }
    }
  }

  const headersPath = path.join(outDir, '_headers')
  const headers = fs.readFileSync(headersPath, 'utf8')
  const requiredHeaders = [
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Strict-Transport-Security: max-age=63072000; includeSubDomains; preload',
    'Referrer-Policy:',
    'Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
    'Cross-Origin-Opener-Policy: same-origin',
    'Cross-Origin-Resource-Policy: same-origin',
    leadSubmissionEnabled
      ? 'Cross-Origin-Embedder-Policy: unsafe-none'
      : 'Cross-Origin-Embedder-Policy: require-corp',
    'Access-Control-Allow-Origin: https://gandra.tech',
    'X-Permitted-Cross-Domain-Policies: none',
    'Origin-Agent-Cluster: ?1',
    'Content-Security-Policy:',
    'Service-Worker-Allowed: /',
  ]

  for (const header of requiredHeaders) {
    if (!headers.includes(header)) failures.push(`header de segurança ausente em out/_headers: ${header}`)
  }

  if (headers.includes('Content-Security-Policy-Report-Only:')) {
    failures.push('política CSP ainda está em modo Report-Only')
  }

  if (headers.includes('Access-Control-Allow-Origin: *')) {
    failures.push('CORS curinga não é permitido no export')
  }

  if (/^\s*X-XSS-Protection:/im.test(headers)) {
    failures.push('X-XSS-Protection legado não deve ser enviado')
  }

  const cspMatch = headers.match(/^\s*Content-Security-Policy:\s*(.+)$/im)
  if (!cspMatch) {
    failures.push('CSP não encontrada para validação detalhada')
  } else {
    const csp = cspMatch[1]
    const scriptSrc = getDirective(csp, 'script-src') || ''
    const styleSrc = getDirective(csp, 'style-src') || ''
    const imageSrc = getDirective(csp, 'img-src') || ''

    if (scriptSrc.includes("'unsafe-inline'")) {
      failures.push("script-src não pode conter 'unsafe-inline' no artefato final")
    }
    if (styleSrc.includes("'unsafe-inline'")) {
      failures.push("style-src não pode conter 'unsafe-inline': blocos <style> devem ser hasheados")
    }
    if (!csp.includes("style-src-attr 'unsafe-inline'")) {
      failures.push("CSP deve manter style-src-attr 'unsafe-inline' para os atributos style inline e o GSAP")
    }
    if (scriptSrc.includes("'unsafe-eval'")) {
      failures.push("script-src não pode conter 'unsafe-eval'")
    }
    if (!scriptSrc.includes("'sha256-")) {
      failures.push('script-src deve conter hashes SHA-256 gerados no pós-build')
    }
    // Handlers inline (onclick=) já ficam bloqueados porque script-src não tem
    // 'unsafe-inline' (asserção acima) e script-src-attr herda script-src.
    // script-src-attr explícito é omitido para caber no limite de 2.000
    // caracteres por linha do Cloudflare Pages com a style-src estrita + Turnstile.
    if (imageSrc.includes('https:') || imageSrc.includes('*')) {
      failures.push('img-src está permissivo demais')
    }
    if (!csp.includes("base-uri 'none'")) failures.push("CSP deve usar base-uri 'none'")
    if (!csp.includes("form-action 'none'")) failures.push("CSP deve usar form-action 'none'")
    if (!csp.includes("object-src 'none'")) failures.push("CSP deve usar object-src 'none'")
    if (!csp.includes("frame-ancestors 'none'")) failures.push("CSP deve usar frame-ancestors 'none'")
  }

  // Cloudflare Pages descarta linhas do _headers acima de 2.000 caracteres
  // e aceita no máximo 100 regras. Uma CSP descartada some da produção.
  const headerLines = headers.split(/\r?\n/)
  headerLines.forEach((line, index) => {
    if (line.length > 2000) failures.push(`_headers linha ${index + 1} tem ${line.length} caracteres (limite 2000)`)
  })
  const ruleCount = headerLines.filter((line) => /^\S/.test(line) && !line.startsWith('#')).length
  if (ruleCount > 100) failures.push(`_headers tem ${ruleCount} regras (limite 100)`)

  // Cada rota HTML precisa de uma CSP própria que contenha os hashes dos
  // scripts inline daquela página; o fallback global cobre o 404.
  const routePolicies = new Map()
  let currentRule = null
  for (const line of headerLines) {
    if (/^\S/.test(line) && !line.startsWith('#')) currentRule = line.trim()
    const policy = line.match(/^\s+Content-Security-Policy:\s*(.+)$/)
    if (policy && currentRule) routePolicies.set(currentRule, policy[1])
  }

  // Toda rota precisa manter style-src estrita (sem 'unsafe-inline') e liberar
  // apenas os atributos style inline via style-src-attr.
  for (const [rule, policy] of routePolicies) {
    const ruleStyleSrc = getDirective(policy, 'style-src') || ''
    if (ruleStyleSrc.includes("'unsafe-inline'")) {
      failures.push(`${rule}: style-src contém 'unsafe-inline'`)
    }
    if (!policy.includes("style-src-attr 'unsafe-inline'")) {
      failures.push(`${rule}: falta style-src-attr 'unsafe-inline'`)
    }
  }

  for (const file of htmlFiles) {
    const relative = path.relative(outDir, file).split(path.sep).join('/')
    const isOffline = relative === 'offline.html'
    const route = relative === 'index.html' ? '/' : `/${relative.replace(/(?:\/index)?\.html$/i, '')}`
    // offline.html não tem bloco próprio: o service worker a serve sob a CSP de
    // fallback (/*), onde o hash do seu <style> precisa estar.
    const policy = isOffline || route === '/404' ? routePolicies.get('/*') : routePolicies.get(route)
    if (!policy) {
      if (!isOffline) failures.push(`rota ${route} sem CSP própria no _headers`)
      continue
    }
    const html = fs.readFileSync(file, 'utf8')
    if (!isOffline) {
      for (const match of html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (/type\s*=\s*["']?application\/ld\+json/i.test(match[1]) || !match[2].trim()) continue
        const digest = crypto.createHash('sha256').update(match[2], 'utf8').digest('base64')
        if (!policy.includes(`'sha256-${digest}'`)) failures.push(`rota ${route}: script inline sem hash na CSP`)
      }
    }
    for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      if (!match[1].trim()) continue
      const digest = crypto.createHash('sha256').update(match[1], 'utf8').digest('base64')
      if (!policy.includes(`'sha256-${digest}'`)) {
        failures.push(`${isOffline ? 'offline.html' : `rota ${route}`}: bloco <style> sem hash na CSP`)
      }
    }
  }

  const turnstileSource = 'https://challenges.cloudflare.com'
  if (leadSubmissionEnabled) {
    // A navegação Next.js troca a rota sem trocar a CSP do documento. Todas
    // as políticas devem aceitar Turnstile para suportar CTA → /contato.
    for (const [route, policy] of routePolicies) {
      for (const directive of ['script-src', 'connect-src', 'frame-src']) {
        if (!hasCspSource(policy, directive, turnstileSource)) {
          failures.push(`${route}: ${directive} deve permitir Turnstile durante navegação SPA`)
        }
      }
    }
    if (!headers.includes('  Cross-Origin-Embedder-Policy: unsafe-none')) {
      failures.push('COEP deve permitir embedding controlado do Turnstile durante navegação SPA')
    }
    if (!hasTurnstilePreload(fs.readFileSync(path.join(outDir, 'contato.html'), 'utf8'))) {
      failures.push('preload válido do widget Turnstile ausente da página de contato')
    }
  } else {
    for (const [route, policy] of routePolicies) {
      for (const directive of ['script-src', 'connect-src', 'frame-src']) {
        if (hasCspSource(policy, directive, turnstileSource)) {
          failures.push(`${route}: ${directive} permite Turnstile sem habilitação explícita`)
        }
      }
    }
  }

  const securityTxt = fs.readFileSync(path.join(outDir, '.well-known/security.txt'), 'utf8')
  for (const field of ['Contact:', 'Expires:', 'Canonical:', 'Preferred-Languages:', 'Policy:']) {
    if (!securityTxt.includes(field)) failures.push(`security.txt sem campo obrigatório do projeto: ${field}`)
  }
}

if (failures.length) {
  console.error('Validação de segurança do export falhou:')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exitCode = 1
} else {
  console.log(
    `Validação de segurança do export passou: ${expectedRoutes.length} rotas, CSP por hash, headers fortes, security.txt e nenhum artefato sensível.`
  )
}
