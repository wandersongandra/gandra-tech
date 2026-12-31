const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const output = path.resolve(__dirname, '..', 'out')
const origin = 'https://gandra.tech'
const sitemap = fs.readFileSync(path.join(output, 'sitemap.xml'), 'utf8')
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
const serviceRoutes = urls.map((url) => new URL(url).pathname).filter((route) => /^\/servicos\/[^/]+$/.test(route))
const llms = fs.readFileSync(path.join(output, 'llms.txt'), 'utf8')
const catalog = JSON.parse(fs.readFileSync(path.join(output, 'site-catalog.json'), 'utf8'))
const sitemapRoutes = urls.map((url) => new URL(url).pathname)

assert.equal(urls.length, catalog.commercialRoutes.length, 'sitemap deve conter todas as páginas comerciais do catálogo')
for (const route of catalog.commercialRoutes) {
  assert.ok(sitemapRoutes.includes(route), `sitemap sem rota comercial do catálogo: ${route}`)
}
assert.equal(new Set(urls).size, urls.length, 'sitemap contém URLs duplicadas')
const modificationDates = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1])
assert.equal(modificationDates.length, urls.length, 'sitemap sem lastmod para alguma URL')
for (const date of modificationDates) {
  const timestamp = Date.parse(date)
  assert.ok(Number.isFinite(timestamp) && timestamp <= Date.now() + 86_400_000, `lastmod inválido: ${date}`)
}

for (const projectUrl of urls.filter((url) => /\/trabalhos\/[^/]+$/.test(new URL(url).pathname))) {
  assert.ok(llms.includes(projectUrl), `llms.txt sem o projeto publicado ${projectUrl}`)
}
assert.match(llms, /Vespasiano/, 'llms.txt sem a base em Vespasiano')
assert.match(llms, /Grande BH/, 'llms.txt sem o contexto da Grande BH')
assert.match(llms, /\/contato#orcamento/, 'llms.txt sem o formulário de orçamento')

function getHtml(route) {
  const filename = route === '/' ? 'index.html' : `${route.slice(1)}.html`
  return fs.readFileSync(path.join(output, filename), 'utf8')
}

function attr(html, tag, name) {
  const match = html.match(tag)
  return match?.[0].match(new RegExp(`${name}="([^"]*)"`))?.[1]
}

const titles = new Set()
const descriptions = new Set()
for (const url of urls) {
  const page = new URL(url)
  assert.equal(page.origin, origin, `sitemap de outro domínio: ${url}`)
  const route = page.pathname
  const html = getHtml(route)

  assert.match(html, /<html[^>]*lang="pt-BR"/, `${route}: idioma incorreto`)
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  assert.ok(title?.endsWith(' | Gandra Tech'), `${route}: título sem marca ao final`)
  assert.ok(title.length >= 45 && title.length <= 65, `${route}: título fora da faixa editorial: ${title.length}`)

  const description = attr(html, /<meta name="description"[^>]+>/, 'content')
  assert.ok(description?.length >= 140 && description.length <= 160, `${route}: descrição incompleta ou longa: ${description?.length}`)

  assert.ok(!titles.has(title), `${route}: título duplicado`)
  assert.ok(!descriptions.has(description), `${route}: descrição duplicada`)
  titles.add(title)
  descriptions.add(description)

  const canonical = attr(html, /<link rel="canonical"[^>]+>/, 'href')
  assert.ok(canonical, `${route}: canonical ausente`)
  assert.equal(new URL(canonical).origin, origin, `${route}: canonical de outro domínio`)
  assert.equal(new URL(canonical).pathname, route, `${route}: canonical aponta para outra página`)
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/, `${route}: noindex indevido`)
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${route}: deve haver apenas um H1`)

  // O rodapé oferece caminhos rastreáveis para cada serviço em toda rota pública.
  // Isso permite encontrar as páginas mesmo fora da home animada.
  for (const serviceRoute of serviceRoutes) {
    assert.ok(html.includes(`href="${serviceRoute}"`), `${route}: link interno para ${serviceRoute} ausente`)
  }

  for (const property of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:locale']) {
    assert.ok(html.includes(`property="${property}"`), `${route}: ${property} ausente`)
  }
  const expectedOgType = (route.startsWith('/trabalhos/') || route.startsWith('/guias/')) ? 'article' : 'website'
  assert.ok(html.includes(`property="og:type" content="${expectedOgType}"`), `${route}: og:type incorreto`)
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/, `${route}: Twitter Card ausente`)

  const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  assert.ok(jsonLd.length >= 1, `${route}: JSON-LD ausente`)
  for (const [, content] of jsonLd) assert.doesNotThrow(() => JSON.parse(content), `${route}: JSON-LD inválido`)
  if (route !== '/') {
    assert.ok(jsonLd.some(([, content]) => content.includes('BreadcrumbList')), `${route}: breadcrumb JSON-LD ausente`)
  }

  for (const image of html.match(/<img\b[^>]*>/g) || []) {
    assert.match(image, /\balt="[^"]*"/, `${route}: imagem sem alt`)
    assert.match(image, /\bwidth="\d+"/, `${route}: imagem sem width`)
    assert.match(image, /\bheight="\d+"/, `${route}: imagem sem height`)
  }
}

const guides = sitemapRoutes.filter((route) => route.startsWith('/guias/'))
assert.ok(guides.length > 0 && sitemapRoutes.includes('/guias'), 'sitemap sem guias')
const guideIndex = getHtml('/guias')
assert.ok(getHtml('/servicos').includes('href="/guias"'), 'o índice de guias deve ser acessível pelos serviços')
for (const route of guides) {
  assert.ok(guideIndex.includes(`href="${route}"`), `${route}: guia ausente no índice`)
  const html = getHtml(route)
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1]
  assert.ok(article, `${route}: artigo precisa estar no HTML estático`)
  const node = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, data]) => JSON.parse(data)).find((item) => item['@type'] === 'Article')
  assert.equal(node?.mainEntityOfPage, origin + route, `${route}: artigo sem URL canônica`)
  const h1 = article.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1]
  assert.ok(h1, `${route}: H1 do artigo ausente`)
  const words = [...h1.matchAll(/>([^<>]+)</g)].map((match) => match[1]).join('')
  assert.equal(words, node.headline, `${route}: H1 divergente do título estruturado`)
  assert.ok(article.includes(`dateTime="${node.datePublished}"`) || article.includes(`datetime="${node.datePublished}"`),
    `${route}: data editorial divergente`)
  for (const prefix of ['/servicos/', '/trabalhos/', '/contato?servico=']) {
    assert.ok(article.includes(`href="${prefix}`), `${route}: faltou link para ${prefix}`)
  }
  for (const [, href] of article.matchAll(/<a\b[^>]* href="(\/[^"]*)"/g)) {
    assert.ok(sitemapRoutes.includes(new URL(href, origin).pathname), `${route}: link inválido para ${href}`)
  }
  assert.ok(serviceRoutes.some((path) => getHtml(path).includes(`href="${route}"`)), `${route}: guia órfão nos serviços`)
}

const servicesIndexHtml = getHtml('/servicos')
assert.match(servicesIndexHtml, /Vespasiano/, 'serviços: contexto local real ausente')
// Os links devem estar no conteúdo exportado, sem depender do rodapé ou da hidratação.
const linkedProjects = new Set()
const scenarioTitles = new Set()
for (const route of serviceRoutes) {
  const html = getHtml(route)
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]
  assert.ok(main, `${route}: conteúdo principal ausente`)
  const heading = main.match(/<h2 id="problemas-title">([^<]+)<\/h2>/)?.[1]
  assert.ok(heading && !scenarioTitles.has(heading), `${route}: título de cenários ausente ou repetido`)
  scenarioTitles.add(heading)
  for (const [, href] of main.matchAll(/<a\b[^>]* href="(\/trabalhos\/[^"]+)"/g)) {
    assert.ok(sitemapRoutes.includes(href), `${route}: projeto sem destino válido: ${href}`)
    linkedProjects.add(href)
  }
  const entities = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(([, json]) => JSON.parse(json))
  const faq = entities.find((item) => item['@type'] === 'FAQPage')
  assert.ok(faq?.mainEntity?.length, `${route}: perguntas ausentes`)
  for (const question of faq.mainEntity) {
    assert.ok(main.includes(question.name) && main.includes(question.acceptedAnswer.text),
      `${route}: pergunta ou resposta não corresponde ao conteúdo visível: ${question.name}`)
  }
  if (['/servicos/sites-institucionais', '/servicos/portfolios-profissionais'].includes(route)) {
    assert.ok(main.includes('href="/precos"'), `${route}: falta caminho para a tabela de preços`)
  }
}
for (const route of sitemapRoutes.filter((route) => route.startsWith('/trabalhos/'))) {
  assert.ok(linkedProjects.has(route), `${route}: sem link contextual a partir de um serviço`)
}

let documentedCases = 0
for (const serviceRoute of serviceRoutes) {
  const serviceHtml = getHtml(serviceRoute)
  if (serviceHtml.includes('Projeto relacionado:')) {
    documentedCases += 1
    assert.match(serviceHtml, /Conhecer o case de/, `${serviceRoute}: link contextual para o case ausente`)
  }
}
assert.ok(documentedCases >= 4, 'provas de projetos reais ausentes das páginas de serviço relacionadas')

const robots = fs.readFileSync(path.join(output, 'robots.txt'), 'utf8')
for (const blocked of ['/admin', '/api', '/dashboard']) {
  assert.ok(robots.includes(`Disallow: ${blocked}`), `robots.txt: bloqueio ${blocked} ausente`)
}
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt sem sitemap')

for (const filename of ['politica-de-privacidade.html', 'politica-de-cookies.html', 'termos-de-uso.html', '404.html']) {
  const html = fs.readFileSync(path.join(output, filename), 'utf8')
  assert.match(html, /<meta name="robots" content="[^"]*noindex/, `${filename}: noindex ausente`)
}

const cookiesHtml = getHtml('/politica-de-cookies')
for (const key of ['gt-intro', 'gt-som', 'gt-tinta', 'gt-sig', 'gt-scroll']) {
  assert.ok(cookiesHtml.includes(key), `política de cookies: falta explicar ${key}`)
}
assert.match(cookiesHtml, /Cloudflare Web Analytics/, 'política de cookies sem transparência da medição')
for (const route of ['/', '/contato', '/termos-de-uso', '/politica-de-privacidade']) {
  assert.ok(getHtml(route).includes('href="/politica-de-cookies"'), `${route}: link para política de cookies ausente`)
}
assert.doesNotMatch(sitemap, /politica-de-cookies/, 'página legal não deve constar no sitemap comercial')

console.log(`SEO estático validado: ${urls.length} rotas com canonical, H1, metadados, JSON-LD e imagens dimensionadas.`)
