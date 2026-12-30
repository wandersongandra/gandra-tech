import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const outDir = path.join(root, 'out')
const headersPath = path.join(outDir, '_headers')

function collectHtmlFiles(directory) {
  const files = []
  if (!fs.existsSync(directory)) return files

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name)
    if (entry.isDirectory()) files.push(...collectHtmlFiles(absolute))
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) files.push(absolute)
  }

  return files
}

function isHtmlSpace(char) {
  return char === ' ' || char === '\t' || char === '\n' || char === '\r' || char === '\f'
}

function isTagBoundary(char) {
  return char === '>' || isHtmlSpace(char)
}

function findTagEnd(html, start) {
  let quote = null

  for (let index = start; index < html.length; index += 1) {
    const char = html[index]

    if (quote) {
      if (char === quote) quote = null
      continue
    }

    if (char === '"' || char === "'") {
      quote = char
      continue
    }

    if (char === '>') return index
  }

  return -1
}

function findClosingScript(lowerHtml, start) {
  let cursor = start

  while (cursor < lowerHtml.length) {
    const candidate = lowerHtml.indexOf('</script', cursor)
    if (candidate === -1) return -1

    const boundary = lowerHtml[candidate + '</script'.length]
    if (boundary === undefined || isTagBoundary(boundary)) return candidate

    cursor = candidate + '</script'.length
  }

  return -1
}

function collectInlineScriptBodies(html) {
  const lowerHtml = html.toLowerCase()
  const bodies = []
  let cursor = 0

  while (cursor < html.length) {
    const open = lowerHtml.indexOf('<script', cursor)
    if (open === -1) break

    const boundary = lowerHtml[open + '<script'.length]
    if (boundary !== undefined && !isTagBoundary(boundary)) {
      cursor = open + '<script'.length
      continue
    }

    const openEnd = findTagEnd(html, open + '<script'.length)
    if (openEnd === -1) {
      throw new Error('tag <script> sem fechamento no HTML exportado')
    }

    const closeStart = findClosingScript(lowerHtml, openEnd + 1)
    if (closeStart === -1) {
      throw new Error('tag <script> sem </script> correspondente no HTML exportado')
    }

    const closeEnd = findTagEnd(html, closeStart + '</script'.length)
    if (closeEnd === -1) {
      throw new Error('tag </script> sem fechamento no HTML exportado')
    }

    const closingSuffix = html.slice(closeStart + '</script'.length, closeEnd)
    if ([...closingSuffix].some((char) => !isHtmlSpace(char))) {
      throw new Error('tag </script> malformada no HTML exportado')
    }

    const body = html.slice(openEnd + 1, closeStart)
    const openTag = html.slice(open, openEnd + 1)
    if (body.trim()) bodies.push({ body, openTag })

    cursor = closeEnd + 1
  }

  return bodies
}

// JSON-LD e outros blocos de dados não são executados pelo navegador e não
// precisam de hash na CSP. Só scripts executáveis entram em script-src.
function isExecutableScript(openTag) {
  const match = openTag.match(/\btype\s*=\s*["']?([^"'\s>]+)/i)
  if (!match) return true
  const type = match[1].toLowerCase()
  return type === 'module' || type === 'text/javascript' || type === 'application/javascript'
}

function hashInlineScripts(html) {
  const hashes = new Set()

  for (const { body, openTag } of collectInlineScriptBodies(html)) {
    if (!isExecutableScript(openTag)) continue
    const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64')
    hashes.add(`'sha256-${digest}'`)
  }

  return hashes
}

// Blocos <style> inline recebem hash igual aos scripts. O navegador aceita o
// estilo pela política e qualquer <style> injetado (defacement ou exfiltração
// via seletor CSS) é bloqueado por não casar nenhum hash. O HTML trata <style>
// como raw text: o primeiro </style> sempre fecha o bloco, então o match
// não-guloso corresponde ao que o parser do navegador faz.
function hashInlineStyles(html) {
  const hashes = new Set()

  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    const body = match[1]
    if (!body.trim()) continue
    const digest = crypto.createHash('sha256').update(body, 'utf8').digest('base64')
    hashes.add(`'sha256-${digest}'`)
  }

  return hashes
}

if (!fs.existsSync(outDir)) {
  throw new Error('out/ não existe. Execute o build do Next.js antes de gerar a CSP.')
}

if (!fs.existsSync(headersPath)) {
  throw new Error('out/_headers não existe. O arquivo public/_headers deve ser copiado pelo build.')
}

const htmlFiles = collectHtmlFiles(outDir)
if (!htmlFiles.length) {
  throw new Error('nenhum HTML exportado foi encontrado para geração da CSP')
}

// O Cloudflare Pages ignora silenciosamente qualquer linha do _headers com
// mais de 2.000 caracteres. Uma CSP única com os hashes de todas as páginas
// passava desse limite e deixava a produção sem CSP. Por isso cada rota HTML
// recebe a própria política, só com os hashes dela.
const MAX_HEADER_LINE = 2000
const leadSubmissionEnabled = process.env.NEXT_PUBLIC_LEADS_ENABLED === '1' &&
  Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)

function buildCsp(hashes, styleHashes = new Set()) {
  const sortedHashes = [...hashes].sort()
  const sortedStyleHashes = [...styleHashes].sort()
  // Next Link e a cortina navegam sem recarregar o documento. A CSP ativa
  // continua sendo a da página de origem; a allowlist precisa valer para
  // todas as rotas enquanto o formulário direto estiver habilitado.
  // Não carrega o widget fora de /contato e não altera o modo desabilitado.
  const turnstile = leadSubmissionEnabled
  return [
    "default-src 'self'",
    `script-src 'self' ${sortedHashes.join(' ')} https://static.cloudflareinsights.com${turnstile ? ' https://challenges.cloudflare.com' : ''}`.replace(/\s+/g, ' '),
    // script-src-attr é omitido de propósito. Sem diretiva própria ele herda
    // script-src, que nunca contém 'unsafe-inline' — então handlers inline
    // (onclick=, etc.) já ficam bloqueados. A diretiva explícita 'none' custava
    // ~24 caracteres por linha e, somada à style-src estrita e às URLs do
    // Turnstile, estourava o limite de 2.000 caracteres por linha do Cloudflare
    // Pages nas rotas com mais scripts inline (o build falhava em assertLine). A
    // garantia equivalente é verificada por "script-src sem 'unsafe-inline'" em
    // validate-build-security.mjs e check-production.mjs.
    ["style-src", "'self'", ...sortedStyleHashes].join(' '),
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self' https://cloudflareinsights.com${turnstile ? ' https://challenges.cloudflare.com' : ''}`,
    "media-src 'none'",
    "object-src 'none'",
    turnstile ? 'frame-src https://challenges.cloudflare.com' : "frame-src 'none'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
  ].join('; ')
}

function routeForHtml(file) {
  const relative = path.relative(outDir, file).split(path.sep).join('/')
  if (relative === 'index.html') return '/'
  return `/${relative.replace(/(?:\/index)?\.html$/i, '')}`
}

function assertLine(line, label) {
  if (line.length > MAX_HEADER_LINE) {
    throw new Error(`${label}: linha com ${line.length} caracteres excede o limite de ${MAX_HEADER_LINE} do Cloudflare Pages`)
  }
  return line
}

const pages = []
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8')
  pages.push({ route: routeForHtml(file), hashes: hashInlineScripts(html), styleHashes: hashInlineStyles(html) })
}

const executablePages = pages.filter((page) => page.hashes.size)
if (!executablePages.length) {
  throw new Error('nenhum script inline foi encontrado; a CSP não pode ser gerada com segurança')
}

// A política global cobre o 404 e qualquer página sem bloco próprio (como a
// offline.html, servida pelo service worker). Reúne os hashes de <style> dessas
// páginas para que a offline mantenha o estilo mesmo sem rede.
const fallback = pages.find((page) => page.route === '/404')
const fallbackStyleHashes = new Set(
  pages
    .filter((page) => page.hashes.size === 0 || page.route === '/404')
    .flatMap((page) => [...page.styleHashes]),
)
const fallbackCsp = buildCsp(fallback ? fallback.hashes : new Set(), fallbackStyleHashes)

const marker = '# CSP por rota (gerado por scripts/generate-csp.mjs)'
// Idempotente: remove blocos gerados numa execução anterior.
// CRLF (checkout no Windows com core.autocrlf) + ^\s* em modo multilinha
// consumiam a quebra de linha anterior e colavam a CSP no header de cima,
// deixando o fallback (e o 404) sem CSP. Normaliza e casa só espaços/tabs.
const source = fs.readFileSync(headersPath, 'utf8').replace(/\r\n?/g, '\n').split(marker)[0]
const cspLine = /^[ \t]*Content-Security-Policy:.*$/m

// Testa a presença da linha (e não "o texto mudou"): numa segunda execução a
// política gerada é idêntica à anterior e a comparação acusava falsa ausência.
if (!cspLine.test(source)) {
  throw new Error('linha Content-Security-Policy não encontrada em out/_headers')
}

let withFallback = source.replace(
  cspLine,
  assertLine(`  Content-Security-Policy: ${fallbackCsp}`, '/*')
)

if (leadSubmissionEnabled) {
  withFallback = withFallback.replace(
    /^[ \t]*Cross-Origin-Embedder-Policy:.*$/m,
    '  Cross-Origin-Embedder-Policy: unsafe-none',
  )
}

const routeBlocks = executablePages
  .filter((page) => page.route !== '/404')
  .sort((a, b) => a.route.localeCompare(b.route))
  .map((page) => {
    // A navegação SPA preserva o COEP do documento inicial. Com o formulário
    // ativo, o Turnstile precisa poder abrir o iframe em qualquer rota de origem.
    const overrides = leadSubmissionEnabled
      ? ['  ! Cross-Origin-Embedder-Policy', '  Cross-Origin-Embedder-Policy: unsafe-none']
      : []
    return [
      page.route,
      '  ! Content-Security-Policy',
      assertLine(`  Content-Security-Policy: ${buildCsp(page.hashes, page.styleHashes)}`, page.route),
      ...overrides,
    ].join('\n')
  })

const ruleCount = (withFallback.match(/^\S.*$/gm) || []).length + routeBlocks.length
if (ruleCount > 100) {
  throw new Error(`_headers teria ${ruleCount} regras; o limite do Cloudflare Pages é 100`)
}

fs.writeFileSync(headersPath, `${withFallback.trimEnd()}\n\n${marker}\n${routeBlocks.join('\n\n')}\n`)
const totalHashes = new Set(pages.flatMap((page) => [...page.hashes])).size
console.log(`CSP estrita gerada por rota: ${routeBlocks.length} rotas + fallback, ${totalHashes} hashes SHA-256 em ${htmlFiles.length} arquivos HTML.`)
