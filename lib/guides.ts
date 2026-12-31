export const guides = [
  {
    slug: 'seo-local-vespasiano-bh',
    title: 'Como aparecer no Google em Vespasiano e BH',
    heading: 'Como seu site pode aparecer nas buscas da Grande BH?',
    accent: 'BH',
    topic: 'SEO local',
    description: 'Veja como apresentar seus serviços para clientes de Vespasiano e Belo Horizonte, escolher páginas úteis e acompanhar as buscas no Google Search Console.',
    summary: 'O que escrever quando o cliente procura um serviço na sua cidade e ainda não conhece o nome da sua empresa.',
    project: 'laboratorio-dental-araujo',
    services: ['sites-institucionais'],
    date: '2026-12-31',
  },
  {
    slug: 'custo-site-primeiro-ano',
    title: 'Quanto Custa Manter um Site no Primeiro Ano?',
    heading: 'Quanto custa um site no primeiro ano?',
    accent: 'ano',
    topic: 'Orçamento',
    description: 'Some criação, hospedagem e manutenção com três exemplos de orçamento para o primeiro ano. Confira o que fica de fora e como comparar propostas de sites.',
    summary: 'Três contas para comparar o custo de criação, as mensalidades e as despesas que ficam fora da proposta.',
    project: 'telma-santos',
    services: ['portfolios-profissionais', 'sites-institucionais'],
    date: '2026-12-31',
  },
  {
    slug: 'planilha-automacao-ou-sistema',
    title: 'Quando Trocar Planilhas por um Sistema de Gestão',
    heading: 'Planilha, automação ou sistema sob medida?',
    accent: 'medida',
    topic: 'Gestão',
    description: 'Meça o tempo gasto em tarefas repetidas, identifique problemas de acesso e decida entre melhorar a planilha, integrar ferramentas ou criar um sistema.',
    summary: 'Um exemplo de aprovação de pedidos mostra quando basta ajustar uma planilha e quando vale investir em software.',
    project: 'sgs',
    services: ['sistemas-sob-medida', 'automacao-de-processos-e-integracoes', 'aplicacoes-web'],
    date: '2026-12-31',
  },
] as const

export type Guide = (typeof guides)[number]
export const guidePath = (guide: Guide) => `/guias/${guide.slug}`
