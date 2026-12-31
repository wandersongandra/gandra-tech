import { guides, guidePath } from '../lib/guides.ts'
import fs from 'node:fs'
import path from 'node:path'
import { siteDescription, siteName, siteUrl, contactEmail } from '../lib/site.ts'
import { siteCatalog } from '../lib/site-catalog.ts'
import { contactSteps } from '../lib/process.ts'
import { addOns, formatPrice, monthlyPlans, plans, pricingTerms, pricingUpdatedAt } from '../lib/pricing.ts'

const root = process.cwd()
const target = path.join(root, 'public', 'llms.txt')

function oneLine(value) {
  return value.replace(/\s+/g, ' ').trim()
}

const lines = [
  `# ${siteName}`,
  '',
  `> ${oneLine(siteDescription)}`,
  '',
  '## Sobre',
  '',
  `${siteName} é o trabalho de Wanderson Rodrigues Gandra, com base em Vespasiano, Minas Gerais (Grande BH), e atendimento remoto em todo o Brasil.`,
  'Faço sites institucionais, portfólios, sistemas sob medida, aplicações web e automações.',
  '',
  `- Site: ${siteUrl}`,
  '- Base: Vespasiano, Minas Gerais (Grande BH)',
  `- Contato: ${contactEmail}`,
  '- Resposta inicial: Respondo em até 1 dia útil.',
  '',
  '## Serviços',
  '',
  ...siteCatalog.services.map((service) => `- [${oneLine(service.title)}](${siteUrl}/servicos/${service.slug}): ${oneLine(service.shortDescription)}`),
  '',
  '## Preços',
  '',
  `Tabela de ${siteUrl}/precos, atualizada em ${pricingUpdatedAt}. Valores em reais.`,
  '',
  ...plans.map((plan) => `- ${plan.name} (${plan.scope.toLowerCase()}): ${plan.startingAt ? 'a partir de ' : ''}${formatPrice(plan.price)}, em até ${plan.businessDays} dias úteis. ${oneLine(plan.audience)} Inclui: ${plan.includes.join('; ')}.`),
  ...addOns.map((item) => `- Adicional, ${item.name.toLowerCase()}: ${formatPrice(item.price)}${item.unit ? ` ${item.unit}` : ''}. ${oneLine(item.note)}`),
  ...monthlyPlans.map((item) => `- Mensal e opcional, ${item.name.toLowerCase()}: ${formatPrice(item.price)} ${item.unit}. ${oneLine(item.note)}`),
  ...pricingTerms.map((term) => `- ${term.title}: ${oneLine(term.text)}`),
  '- Sistemas, lojas virtuais e automações: valor definido em proposta, conforme o escopo.',
  '',
  '## Projetos públicos',
  '',
  ...siteCatalog.projects.map((project) => `- [${oneLine(project.name)}](${siteUrl}/trabalhos/${project.slug}) — ${project.category}; ${project.year}. ${oneLine(project.overview)}`),
  '',
  '## Guias',
  '',
  ...guides.map((guide) => `- [${guide.heading}](${siteUrl}${guidePath(guide)}): ${guide.summary}`),
  '',
  '## Páginas principais',
  '',
  `- Início: ${siteUrl}/`,
  `- Serviços: ${siteUrl}/servicos`,
  `- Preços: ${siteUrl}/precos`,
  `- Trabalhos: ${siteUrl}/trabalhos`,
  `- Orçamento: ${siteUrl}/contato#orcamento. Formulário para explicar objetivo, contexto e referências do projeto.`,
  `- Sitemap: ${siteUrl}/sitemap.xml`,
  `- Políticas: ${siteUrl}/politica-de-privacidade, ${siteUrl}/politica-de-cookies e ${siteUrl}/termos-de-uso`,
  '',
  '## Processo de contato',
  '',
  ...contactSteps.map((step, index) => `${index + 1}. ${oneLine(step)}`),
  '',
  '## Limites de interpretação',
  '',
  '- Os preços e prazos da tabela valem para sites e portfólios. Nos demais projetos, prazo, investimento e manutenção são definidos em proposta, assim como as condições de titularidade de todos eles.',
  '- Cases sem endereço público ou sem resultado medido são apresentados com essa limitação explícita na página correspondente.',
  '',
]

fs.writeFileSync(target, `${lines.join('\n').trimEnd()}\n`)
console.log(`llms.txt gerado a partir de ${siteCatalog.services.length} serviços e ${siteCatalog.projects.length} projetos.`)
