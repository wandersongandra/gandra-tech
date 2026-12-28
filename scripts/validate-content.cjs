const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')

function loadTypeScriptModule(relativePath) {
  const filename = path.join(root, relativePath)
  const source = fs.readFileSync(filename, 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: filename,
  }).outputText
  const module = { exports: {} }
  new Function('exports', 'module', 'require', output)(module.exports, module, require)
  return module.exports
}

const { projects, getNextProject, getProject } = loadTypeScriptModule('lib/projects.ts')
const { services, getService } = loadTypeScriptModule('lib/services.ts')
const { legalData } = loadTypeScriptModule('lib/legal.ts')
const { stackGroups, stackItems } = loadTypeScriptModule('lib/stack.ts')
const pricing = loadTypeScriptModule('lib/pricing.ts')

assert.match(legalData.endereco, /Nova Pampulha.*Vespasiano/, 'localidade pública da Gandra deve refletir a base atual')
assert.doesNotMatch(legalData.endereco, /apartamento|apto\.?|\bap\s*\d+|bloco|\b\d{4}\b/i,
  'não divulgar unidade ou número de residência no conteúdo público')

function assertUnique(values, label) {
  assert.equal(new Set(values).size, values.length, `${label} não pode ter duplicatas`)
}

const projectSlugs = projects.map((project) => project.slug)
assert.deepEqual(projectSlugs, ['sgs', 'telma-santos', 'gisley-nunes-imoveis', 'ajn-consultoria-engenharia', 'laboratorio-dental-araujo'])
assertUnique(projectSlugs, 'slugs de projetos')
assert.equal(getProject('sgs').ownership, 'Produto próprio da Gandra Tecnologia', 'SGS deve declarar a relação confirmada com a Gandra')

for (const project of projects) {
  for (const field of ['slug', 'name', 'category', 'year', 'headline', 'overview', 'contexto', 'desafio', 'solucao', 'resultado', 'papel', 'workImage', 'coverImage', 'mainImage', 'seoTitle', 'seoDescription']) {
    assert.equal(typeof project[field], 'string', `projeto ${project.slug}: ${field} deve ser texto`)
    assert.ok(project[field].trim(), `projeto ${project.slug}: ${field} não pode ser vazio`)
  }
  assert.ok(Array.isArray(project.services) && project.services.length > 0, `projeto ${project.slug}: services inválido`)
  assert.ok(Array.isArray(project.relatedServiceSlugs) && project.relatedServiceSlugs.length > 0, `projeto ${project.slug}: relatedServiceSlugs inválido`)
  assert.ok(Array.isArray(project.details) && project.details.length >= 3, `projeto ${project.slug}: details inválido`)
  assert.ok(Array.isArray(project.gallery) && project.gallery.length > 0, `projeto ${project.slug}: gallery inválida`)
  if (project.metrics) {
    assert.ok(Array.isArray(project.metrics) && project.metrics.length > 0, `projeto ${project.slug}: metrics inválido`)
    for (const metric of project.metrics) {
      for (const field of ['value', 'label', 'source']) assert.ok(metric[field]?.trim(), `projeto ${project.slug}: métrica sem ${field}`)
    }
  }
  if (project.testimonial) {
    for (const field of ['quote', 'author', 'role']) assert.ok(project.testimonial[field]?.trim(), `projeto ${project.slug}: depoimento sem ${field}`)
  }
  for (const image of project.gallery) {
    assert.equal(typeof image.src, 'string', `projeto ${project.slug}: gallery sem src`)
    assert.equal(typeof image.alt, 'string', `projeto ${project.slug}: gallery sem alt`)
    assert.ok(image.src.trim() && image.alt.trim(), `projeto ${project.slug}: gallery incompleta`)
    const asset = path.join(root, 'public', image.src.replace(/^[/\\]+/, ''))
    assert.ok(fs.existsSync(asset), `projeto ${project.slug}: imagem de gallery ausente ${image.src}`)
  }
  for (const detail of project.details) {
    assert.ok(detail.title?.trim(), `projeto ${project.slug}: detail sem título`)
    assert.ok(detail.description?.trim(), `projeto ${project.slug}: detail sem descrição`)
  }
  assert.equal(getProject(project.slug), project)
}

assert.equal(getProject('não-existe'), undefined)
assert.equal(getNextProject('sgs').slug, 'telma-santos')
assert.equal(getNextProject('telma-santos').slug, 'gisley-nunes-imoveis')
assert.equal(getNextProject('gisley-nunes-imoveis').slug, 'ajn-consultoria-engenharia')
assert.equal(getNextProject('ajn-consultoria-engenharia').slug, 'laboratorio-dental-araujo')
assert.equal(getNextProject('laboratorio-dental-araujo').slug, 'sgs')

const serviceSlugs = services.map((service) => service.slug)
assert.deepEqual(serviceSlugs, [
  'sites-institucionais',
  'portfolios-profissionais',
  'sistemas-sob-medida',
  'aplicacoes-web',
  'automacao-de-processos-e-integracoes',
])
assertUnique(serviceSlugs, 'slugs de serviços')

for (const service of services) {
  for (const field of ['slug', 'title', 'shortDescription', 'description', 'idealFor', 'seoTitle', 'seoDescription', 'headline', 'lead']) {
    assert.equal(typeof service[field], 'string', `serviço ${service.slug}: ${field} deve ser texto`)
    assert.ok(service[field].trim(), `serviço ${service.slug}: ${field} não pode ser vazio`)
  }
  assert.ok(Array.isArray(service.deliverables) && service.deliverables.length > 0, `serviço ${service.slug}: deliverables inválido`)
  assert.ok(Array.isArray(service.relatedServiceSlugs) && service.relatedServiceSlugs.length > 0, `serviço ${service.slug}: relatedServiceSlugs inválido`)
  assert.ok(Array.isArray(service.painPoints) && service.painPoints.length >= 3, `serviço ${service.slug}: painPoints inválido`)
  assert.ok(Array.isArray(service.process) && service.process.length >= 3, `serviço ${service.slug}: process inválido`)
  assert.ok(Array.isArray(service.faq) && service.faq.length >= 3, `serviço ${service.slug}: faq inválido`)
  if (service.relatedProjectSlug) assert.ok(getProject(service.relatedProjectSlug), `serviço ${service.slug}: projeto relacionado inexistente`)
  for (const relatedSlug of service.relatedServiceSlugs) {
    assert.notEqual(relatedSlug, service.slug, `serviço ${service.slug}: não pode se relacionar consigo mesmo`)
    assert.ok(getService(relatedSlug), `serviço ${service.slug}: serviço relacionado inexistente ${relatedSlug}`)
  }
  assert.equal(getService(service.slug), service)
}

for (const project of projects) {
  for (const relatedSlug of project.relatedServiceSlugs) {
    assert.ok(getService(relatedSlug), `projeto ${project.slug}: serviço relacionado inexistente ${relatedSlug}`)
  }
}

assert.equal(getService('não-existe'), undefined)

// Preço publicado é oferta: um zero a mais ou a menos aqui vira compromisso.
assert.deepEqual(pricing.plans.map((plan) => plan.id), ['portfolio', 'essencial', 'institucional', 'autoral'])
for (const plan of pricing.plans) {
  for (const field of ['name', 'scope', 'audience']) assert.ok(plan[field]?.trim(), `plano ${plan.id}: ${field} vazio`)
  assert.ok(plan.includes.length >= 3, `plano ${plan.id}: poucos itens`)
  assert.ok(Number.isInteger(plan.price) && plan.price >= 500 && plan.price <= 20000, `plano ${plan.id}: preço fora do esperado: ${plan.price}`)
  assert.ok(Number.isInteger(plan.businessDays) && plan.businessDays > 0, `plano ${plan.id}: prazo inválido`)
  assert.match(pricing.planMessage(plan), new RegExp(plan.name), `plano ${plan.id}: mensagem do WhatsApp sem o nome do plano`)
}
for (const [index, plan] of pricing.plans.entries()) {
  if (index) assert.ok(plan.price > pricing.plans[index - 1].price, `plano ${plan.id}: deve custar mais que o anterior`)
}
// Comprar avulso não pode sair mais barato que o plano seguinte com o mesmo tamanho.
const extraPage = pricing.addOns[0].price
assert.ok(pricing.getPlan('portfolio').price + 4 * extraPage >= pricing.getPlan('essencial').price, 'Portfólio + 4 páginas extras ficou mais barato que o Essencial')
for (const item of [...pricing.addOns, ...pricing.monthlyPlans]) {
  assert.ok(item.name.trim() && item.note.trim(), 'item de preço sem nome ou descrição')
  assert.ok(Number.isInteger(item.price) && item.price > 0, `${item.name}: preço inválido`)
}
assert.match(pricing.pricingUpdatedAt, /^\d{4}-\d{2}-\d{2}$/, 'data da tabela de preços inválida')
assert.equal(pricing.formatPrice(1990), 'R$\u00a01.990')

const expectedStack = [
  'HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Astro', 'GSAP', 'Lenis', 'Tailwind', 'Vite', 'Motion', 'OGL', 'WordPress',
  'Node.js', 'PHP', 'Laravel', 'Python', 'NestJS', 'FastAPI', 'Fastify',
  'Docker', 'Cloudflare Pages', 'Cloudflare Workers', 'GitHub', 'Nginx', 'AWS S3', 'Vercel', 'Firebase',
  'PostgreSQL', 'MySQL', 'Redis', 'Supabase',
  'Flutter',
  'Playwright', 'Figma', 'n8n', 'IA',
]
assert.deepEqual(stackItems, expectedStack, 'lista de stacks precisa bater com o inventário evidenciado')
assertUnique(stackItems, 'nomes de stack')
assert.equal(stackGroups.length, 6, 'grupos de stack inesperados')
assert.deepEqual(stackGroups.map((group) => group.id), ['front', 'back', 'infra', 'data', 'mobile', 'tools'])
for (const group of stackGroups) {
  assert.ok(group.label.trim(), `grupo ${group.id}: label vazio`)
  assert.ok(group.items.length > 0, `grupo ${group.id}: sem itens`)
}

console.log(`Testes de conteúdo passaram: ${projects.length} projetos, ${services.length} serviços, ${pricing.plans.length} planos e ${stackItems.length} stacks válidos.`)
