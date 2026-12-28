/**
 * Tabela de preços: fonte única da página /precos, do FAQ de /contato, do
 * llms.txt e dos dados estruturados. Para reajustar um valor, mude só aqui.
 *
 * Preço publicado é oferta: o cliente pode cobrar o que está escrito. Ao mudar
 * um valor, confira se o escopo do plano (páginas, itens, prazo) acompanha.
 *
 * Sem imports: scripts/validate-content.cjs carrega este arquivo isolado.
 */

export type Plan = {
  id: string
  name: string
  /** Tamanho do projeto, anotado no início da linha. */
  scope: string
  audience: string
  includes: string[]
  price: number
  /** true: "a partir de". false: preço fechado. */
  startingAt: boolean
  /** Prazo máximo, em dias úteis, contado do recebimento do material. */
  businessDays: number
  recommendation?: string
}

export type PricedItem = {
  name: string
  note: string
  price: number
  /** Complemento do valor: "por página", "por mês". */
  unit?: string
}

/** Atualizar junto com qualquer valor (AAAA-MM-DD). */
export const pricingUpdatedAt = '2026-12-28'

export const plans: Plan[] = [
  {
    id: 'portfolio',
    name: 'Portfólio',
    scope: '1 página',
    audience: 'Para autônomo, profissional liberal e criador que precisa mostrar o próprio trabalho.',
    includes: [
      'Apresentação, serviços e contato',
      'Galeria com até 12 trabalhos',
      'Botão de WhatsApp e links das redes',
    ],
    price: 990,
    startingAt: false,
    businessDays: 10,
  },
  {
    id: 'essencial',
    name: 'Essencial',
    scope: 'Até 5 páginas',
    audience: 'Para empresa que está começando ou portfólio com uma página para cada projeto.',
    includes: [
      'Formulário de contato, WhatsApp e mapa',
      'Páginas de serviços ou de projetos',
      'Site cadastrado no Google',
    ],
    price: 1990,
    startingAt: false,
    businessDays: 15,
  },
  {
    id: 'institucional',
    name: 'Institucional',
    scope: 'Até 10 páginas',
    audience: 'Para empresa que quer ser encontrada no Google.',
    includes: [
      'Uma página para cada serviço',
      'Blog ou catálogo que você mesmo atualiza',
      'SEO local, voltado às buscas da sua região',
      'Treinamento para a sua equipe',
    ],
    price: 3490,
    startingAt: false,
    businessDays: 25,
    recommendation: 'Recomendado para empresas',
  },
  {
    id: 'autoral',
    name: 'Autoral',
    scope: 'Sob medida',
    audience: 'Para marca que quer um site só dela.',
    includes: [
      'Design exclusivo, desenhado do zero',
      'Animações e interações sob medida',
      'Direção de arte',
    ],
    price: 5900,
    startingAt: true,
    businessDays: 45,
  },
]

export const addOns: PricedItem[] = [
  { name: 'Página extra', note: 'Em qualquer plano.', price: 250 },
  { name: 'Texto escrito por nós', note: 'A partir de uma conversa com você.', price: 150, unit: 'por página' },
  { name: 'Blog ou painel de edição', note: 'Para o Portfólio e o Essencial. No Institucional já vem.', price: 1200 },
]

export const monthlyPlans: PricedItem[] = [
  { name: 'Hospedagem e manutenção', note: 'Certificado de segurança, backup e atualizações.', price: 97, unit: 'por mês' },
  { name: 'Hospedagem, manutenção e ajustes', note: 'O plano acima e até 2 horas de alterações por mês.', price: 247, unit: 'por mês' },
]

export const pricingTerms = [
  { title: 'Em todos os planos', text: 'Site adaptado para celular, publicado no seu domínio e com duas rodadas de ajustes.' },
  { title: 'Prazo', text: 'Conta a partir do recebimento de textos, fotos e acessos.' },
  { title: 'Pagamento', text: '50% para começar e 50% na aprovação, antes de o site ir ao ar.' },
  { title: 'Domínio', text: 'Fica registrado no seu nome e é pago à parte, direto no Registro.br.' },
]

/** 1990 → "1.990" */
export function formatAmount(value: number): string {
  return String(value).replace(/\B(?=(\d{3})+$)/g, '.')
}

/** 1990 → "R$ 1.990", com espaço que não quebra a linha. */
export function formatPrice(value: number): string {
  return `R$\u00a0${formatAmount(value)}`
}

export function getPlan(id: string): Plan {
  const plan = plans.find((item) => item.id === id)
  if (!plan) throw new Error(`plano desconhecido: ${id}`)
  return plan
}

/** Mensagem que já chega preenchida no WhatsApp. */
export function planMessage(plan: Plan): string {
  return plan.startingAt
    ? `Olá! Vi a tabela em gandra.tech/precos e quero conversar sobre o site ${plan.name}.`
    : `Olá! Vi a tabela em gandra.tech/precos e quero o plano ${plan.name} (R$ ${formatAmount(plan.price)}).`
}
