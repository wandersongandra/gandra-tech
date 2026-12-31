export type ProjectDetail = {
  title: string
  description: string
}

export type ProjectImage = {
  src: string
  alt: string
  caption?: string
}

export type ProjectProof = {
  /** Depoimento real, com autorização por escrito do cliente. */
  testimonial?: {
    quote: string
    author: string
    role: string
  }
  /** Número verificável, sempre acompanhado da fonte que o sustenta. */
  metrics?: {
    value: string
    label: string
    source: string
  }[]
}

export type Project = {
  slug: string
  name: string
  category: string
  year: string
  /** Relação do projeto com a Gandra, quando esse dado estiver confirmado. */
  ownership?: string
  headline: string
  overview: string
  services: string[]
  relatedServiceSlugs: string[]
  contexto: string
  desafio: string
  solucao: string
  resultado: string
  papel: string
  stack?: string
  phase?: string
  /** Endereço público verificado do projeto no ar (abre em nova aba). */
  externalUrl?: string
  externalLabel?: string
  /** Quando não há site público: o que a lista mostra no lugar do domínio. */
  accessNote?: string
  /** Capturas 2× do site no ar (desktop 1440×900 e celular 390×844). */
  siteImage?: string
  siteMobileImage?: string
  visualNote?: string
  seoTitle: string
  seoDescription: string
  details: ProjectDetail[]
  workImage: string
  coverImage: string
  mainImage: string
  workImageAlt?: string
  coverImageAlt?: string
  mainImageAlt?: string
  gallery: ProjectImage[]
} & ProjectProof

export const projects: Project[] = [
  {
    slug: 'sgs',
    name: 'SGS Segurança',
    category: 'Plataforma digital',
    year: '2026',
    ownership: 'Produto próprio da Gandra Tecnologia',
    headline: 'SGS Segurança: gestão de SST em uma plataforma digital.',
    seoTitle: 'SGS Segurança: Sistema para Segurança do Trabalho',
    seoDescription: 'Veja como o SGS reúne inspeções, análise preliminar de risco (APR), permissões de trabalho e documentos de SST em uma plataforma para uso em campo.',
    overview:
      'Plataforma de segurança do trabalho para juntar inspeções, APRs, permissões de trabalho, auditorias, indicadores, documentos e evidências.',
    services: ['Produto', 'UX / UI', 'Engenharia web', 'Mobile'],
    relatedServiceSlugs: ['sistemas-sob-medida', 'aplicacoes-web', 'automacao-de-processos-e-integracoes'],
    contexto:
      'O SGS é uma plataforma de segurança do trabalho para empresas que precisam consultar inspeções, APRs, permissões de trabalho, auditorias, indicadores, documentos e evidências no mesmo lugar.',
    desafio:
      'Juntar, em uma só interface, informações e rotinas que a operação consulta no dia a dia.',
    solucao:
      'Fiz uma plataforma web com a operação centralizada, para organizar essas frentes e dar forma digital aos fluxos do produto.',
    resultado:
      'Objetivo operacional: apoiar a centralização da gestão de segurança do trabalho, com uma base única para acompanhar informações, documentos e evidências.',
    papel:
      'Atuei em produto, UX / UI, engenharia web e experiência mobile.',
    details: [
      {
        title: 'Centralização da operação',
        description:
          'Em segurança do trabalho, informação importante costuma ficar espalhada entre documento, controle e rotina. O SGS junta essas frentes em uma interface só, para a equipe consultar o andamento sem pular de um ponto a outro.',
      },
      {
        title: 'Fluxos de segurança do trabalho',
        description:
          'Inspeção, APR, permissão de trabalho, auditoria, indicador, documento e evidência são coisas diferentes, mas pertencem à mesma operação. A interface trata cada fluxo pela tarefa que ele pede, sem jogar tudo numa tela genérica.',
      },
      {
        title: 'Experiência para diferentes contextos de uso',
        description:
          'Parte das consultas e dos registros acontece longe do computador. Por isso o celular entrou como parte do produto, com hierarquia e navegação pensadas para tela menor.',
      },
    ],
    accessNote: 'Plataforma com acesso restrito',
    workImage: '/images/work/sgs.webp',
    coverImage: '/images/projects/sgs/cover.webp',
    mainImage: '/images/projects/sgs/main.webp',
    workImageAlt: 'Prévia do painel web do SGS Segurança para gestão de SST.',
    coverImageAlt: 'Interface da plataforma SGS Segurança em uma composição de apresentação do sistema.',
    mainImageAlt: 'Tela do sistema SGS Segurança com informações de gestão de segurança do trabalho.',
    gallery: [
      {
        src: '/images/work/sgs.webp',
        alt: 'Captura real do painel da plataforma SGS Segurança.',
        caption: 'Operação centralizada em uma única interface.',
      },
    ],
  },
  {
    slug: 'telma-santos',
    name: 'Portfólio Telma Santos',
    category: 'Portfólio profissional',
    year: '2026',
    headline: 'Portfólio de Telma Santos: trabalho e serviços no mesmo site.',
    seoTitle: 'Site de Portfólio Profissional de Telma Santos',
    seoDescription: 'Conheça o portfólio online de Telma Santos. Veja como organizei a apresentação profissional, os serviços e os caminhos de contato para quem visita pelo celular.',
    overview:
      'Portfólio para apresentar o trabalho, a identidade visual e os serviços de Telma Santos.',
    services: ['Estratégia visual', 'Design de interface', 'Engenharia web'],
    relatedServiceSlugs: ['sites-institucionais', 'portfolios-profissionais'],
    contexto:
      'Um portfólio para reunir, em um só endereço, o trabalho, a identidade visual e os serviços de Telma Santos.',
    desafio:
      'Organizar a apresentação do trabalho e deixar mais clara a consulta da experiência e dos serviços.',
    solucao:
      'Montei um site com ordem de leitura, direção visual e interface pensadas para a apresentação profissional.',
    resultado:
      'Objetivo do projeto: oferecer um endereço claro para apresentar trabalho, identidade visual e serviços.',
    papel:
      'Atuei em estratégia visual, design de interface e engenharia web.',
    details: [
      {
        title: 'Uma narrativa para o trabalho',
        description:
          'O portfólio organiza a apresentação como uma sequência de leitura, não como blocos soltos. Quem chega entende trajetória, atuação e serviços sem precisar de contexto de fora.',
      },
      {
        title: 'Identidade visual a serviço do conteúdo',
        description:
          'O visual dá personalidade à página sem competir com o conteúdo. Tipografia, composição e ritmo criam uma cara própria, e a hierarquia deixa a informação profissional fácil de achar.',
      },
      {
        title: 'Leitura confortável em diferentes telas',
        description:
          'Boa parte das visitas pode vir do celular. A ordem de leitura se mantém na tela menor, sem virar uma versão espremida do computador.',
      },
    ],
    externalUrl: 'https://www.telmaformadoraeducacional.com.br/',
    externalLabel: 'Visitar o site da Telma Santos',
    siteImage: '/images/projects/telma-santos/site-desktop.webp',
    siteMobileImage: '/images/projects/telma-santos/site-mobile.webp',
    workImage: '/images/projects/telma-santos/work.webp',
    coverImage: '/images/projects/telma-santos/cover.webp',
    mainImage: '/images/projects/telma-santos/main.webp',
    workImageAlt: 'Retrato de Telma Santos utilizado no portfólio profissional.',
    coverImageAlt: 'Retrato de Telma Santos na apresentação visual de seu portfólio.',
    mainImageAlt: 'Fotografia de Telma Santos utilizada na identidade do portfólio.',
    gallery: [
      {
        src: '/images/projects/telma-santos/work.webp',
        alt: 'Retrato real de Telma Santos em seu portfólio profissional.',
        caption: 'Imagem do acervo visual do projeto.',
      },
    ],
  },
  {
    slug: 'gisley-nunes-imoveis',
    name: 'Gisley Nunes Imóveis',
    category: 'Site e painel administrativo',
    year: '2026',
    headline: 'Gisley Nunes: site imobiliário e painel sob medida.',
    seoTitle: 'Site para Imobiliária com Painel: Gisley Nunes',
    seoDescription: 'Veja como o site da Gisley Nunes Imóveis reúne catálogo, filtros de busca e páginas de imóveis com um painel para a equipe administrar os anúncios.',
    overview:
      'Site imobiliário com busca de imóveis, páginas detalhadas e um painel de gestão para a equipe cadastrar anúncios, organizar imagens e acompanhar contatos.',
    services: ['Arquitetura de produto', 'UX / UI', 'Frontend', 'Backend'],
    relatedServiceSlugs: ['sites-institucionais', 'sistemas-sob-medida', 'aplicacoes-web'],
    contexto:
      'A Gisley Nunes Imóveis precisava juntar a apresentação da imobiliária, a busca no catálogo e a gestão interna no mesmo produto.',
    desafio:
      'O público precisava encontrar imóveis e falar com a equipe sem percorrer telas confusas. Nos bastidores, a gestão dos anúncios e dos contatos exigia acesso reservado e permissões por função.',
    solucao:
      'O projeto reúne páginas institucionais, catálogo com filtros, detalhes e galeria de imóveis, além de painel administrativo para cadastro, edição e organização das informações. A migração do backend para Laravel prevê autenticação por convite e controle de acesso da equipe.',
    resultado:
      'O produto passou por validações técnicas de interface, mobile e segurança. A implantação da versão Laravel e a autenticação real ainda dependem da homologação do ambiente de produção.',
    papel:
      'Atuei na experiência pública, nas interfaces do painel e na engenharia de frontend e backend do produto imobiliário.',
    stack: 'Laravel, PHP, MySQL, JavaScript e Cloudflare R2',
    phase: 'Implantação em validação',
    visualNote:
      'Fotografias reais de um imóvel publicado no catálogo público da Gisley Nunes Imóveis; a apresentação do case não expõe dados administrativos.',
    details: [
      {
        title: 'Busca que não atrapalha a escolha',
        description:
          'O catálogo separa finalidade, localização e tipo de imóvel, enquanto a página de cada anúncio dá prioridade às fotos e aos atributos que ajudam na decisão. A navegação foi pensada também para consulta pelo celular.',
      },
      {
        title: 'Um painel para a operação real',
        description:
          'A equipe pode trabalhar com cadastro de imóveis, imagens e contatos em uma área administrativa própria. O modelo de acesso distingue funções e incorpora convites para novos usuários, sem tornar pública a gestão interna.',
      },
      {
        title: 'Preparação para operar com segurança',
        description:
          'A arquitetura Laravel/MySQL, o armazenamento de imagens no R2 e as camadas de autenticação, autorização, proteção de requisições e auditoria foram tratados como parte do produto. A ativação definitiva depende das integrações e da verificação do deploy.',
      },
    ],
    externalUrl: 'https://www.gisleynunesimoveis.com.br/',
    externalLabel: 'Visitar o site da Gisley Nunes Imóveis',
    siteImage: '/images/projects/gisley-nunes/site-desktop.webp',
    siteMobileImage: '/images/projects/gisley-nunes/site-mobile.webp',
    workImage: '/images/projects/gisley-nunes/work.webp',
    coverImage: '/images/projects/gisley-nunes/cover.webp',
    mainImage: '/images/projects/gisley-nunes/main.webp',
    workImageAlt: 'Fotografia de imóvel apresentada no site Gisley Nunes Imóveis.',
    coverImageAlt: 'Ambiente de imóvel destacado no catálogo Gisley Nunes Imóveis.',
    mainImageAlt: 'Fotografia do catálogo de imóveis do projeto Gisley Nunes.',
    gallery: [
      {
        src: '/images/projects/gisley-nunes/work.webp',
        alt: 'Sala de estar de imóvel real publicado no catálogo da Gisley Nunes Imóveis.',
        caption: 'Conteúdo real organizado pelo catálogo imobiliário.',
      },
    ],
  },
  {
    slug: 'ajn-consultoria-engenharia',
    name: 'AJN Consultoria e Engenharia',
    category: 'Site institucional',
    year: '2026',
    headline: 'AJN Engenharia: novo site com serviços e blog técnico.',
    seoTitle: 'Site para Empresa de Engenharia: AJN Consultoria',
    seoDescription: 'Conheça o site da AJN Consultoria e Engenharia. Veja como organizei as páginas de serviços, o blog técnico e os redirecionamentos na migração do site.',
    overview:
      'Reconstrução do site da AJN: saiu do WordPress e foi para páginas estáticas em Astro, com serviços, conteúdo técnico e blog.',
    services: ['Direção de interface', 'Engenharia web', 'Conteúdo', 'SEO técnico'],
    relatedServiceSlugs: ['sites-institucionais', 'aplicacoes-web'],
    contexto:
      'A AJN atua em Segurança e Saúde no Trabalho, treinamentos, meio ambiente, qualidade e projetos de engenharia. Seu site reunia páginas institucionais, serviços técnicos e conteúdos de blog construídos ao longo do tempo.',
    desafio:
      'Modernizar a experiência sem descartar a informação existente, perder endereços importantes dos serviços ou depender de um painel de manutenção desnecessário para a rotina da empresa.',
    solucao:
      'A nova base foi feita com Astro e geração estática. Serviços, blog e páginas institucionais passaram a usar componentes e dados estruturados, mantendo as rotas públicas mapeadas e a navegação no computador e no celular.',
    resultado:
      'A versão institucional está acessível no domínio da AJN. O acervo fotográfico e o conteúdo técnico seguem em revisão editorial, sem necessidade de runtime de banco de dados para servir as páginas.',
    papel:
      'Conduzi a migração de frontend, a organização de templates, a responsividade, a apresentação dos serviços e o SEO técnico.',
    stack: 'Astro, TypeScript, CSS e publicação estática',
    externalUrl: 'https://ajnengenharia.com.br/',
    externalLabel: 'Visitar o site da AJN',
    visualNote:
      'Fotografias reais do acervo público da AJN, com registros de equipe e operação em campo.',
    details: [
      {
        title: 'Conteúdo preservado, estrutura renovada',
        description:
          'A migração partiu do inventário de URLs do WordPress. Mais de 140 rotas de conteúdo foram reconstituídas em templates estáticos, incluindo serviços, blog e páginas institucionais, para manter caminhos importantes acessíveis.',
      },
      {
        title: 'O serviço técnico em primeiro plano',
        description:
          'Segurança do trabalho, saúde ocupacional, prevenção de incêndios e engenharia ganharam apresentações específicas, com caminhos claros para consultar o escopo e solicitar atendimento. O desenho evita tratar áreas técnicas diferentes como se fossem o mesmo serviço.',
      },
      {
        title: 'Menos complexidade para manter',
        description:
          'Sem painel administrativo nem banco de dados na entrega estática, o conteúdo pode ser versionado e revisado junto ao código. As mudanças passam por validação antes da publicação, enquanto as imagens do acervo recebem seleção editorial por contexto.',
      },
    ],
    siteImage: '/images/projects/ajn/site-desktop.webp',
    siteMobileImage: '/images/projects/ajn/site-mobile.webp',
    workImage: '/images/projects/ajn/work.webp',
    coverImage: '/images/projects/ajn/cover.webp',
    mainImage: '/images/projects/ajn/main.webp',
    workImageAlt: 'Registro de trabalho em campo da AJN Consultoria e Engenharia.',
    coverImageAlt: 'Equipe da AJN em atividade de campo na apresentação do site institucional.',
    mainImageAlt: 'Registro fotográfico das atividades técnicas da AJN Engenharia.',
    gallery: [
      {
        src: '/images/projects/ajn/work.webp',
        alt: 'Equipe real da AJN em uma operação de campo.',
        caption: 'Acervo real da operação da AJN.',
      },
    ],
  },
  {
    slug: 'laboratorio-dental-araujo',
    name: 'Laboratório Dental Araújo',
    category: 'Site institucional e SEO',
    year: '2026',
    headline: 'Laboratório Dental Araújo: site para dentistas e clínicas.',
    seoTitle: 'Site para Laboratório de Prótese em BH: Araújo',
    seoDescription: 'Veja como o Laboratório Dental Araújo apresenta serviços de prótese dentária em Belo Horizonte com fotos, páginas técnicas e conteúdo para dentistas.',
    overview:
      'Site institucional do Laboratório Dental Araújo, em Belo Horizonte, criado para apresentar serviços de prótese dentária a cirurgiões-dentistas e clínicas, com conteúdo técnico, trabalhos e canais de contato.',
    services: ['Direção de interface', 'Desenvolvimento web', 'SEO técnico', 'Conteúdo'],
    relatedServiceSlugs: ['sites-institucionais'],
    contexto:
      'O Laboratório Dental Araújo atende cirurgiões-dentistas e clínicas. Seu site precisa apresentar os serviços de prótese, orientar o envio de casos e oferecer informações acessíveis tanto a profissionais de Minas Gerais quanto de outras regiões do Brasil.',
    desafio:
      'Organizar um catálogo técnico de serviços sem deixar a navegação difícil e criar caminhos claros para o dentista consultar informações, conhecer os trabalhos e solicitar atendimento.',
    solucao:
      'Fiz um site institucional estático, com páginas de especialidade e serviço, galeria de trabalhos, blog, perguntas frequentes, orientação de envio e contato. A base inclui metadados, sitemap e estrutura semântica.',
    resultado:
      'O site está publicado no domínio do laboratório e reúne, em um endereço único, serviços, conteúdos técnicos, orientações de envio e contato.',
    papel:
      'Atuei na arquitetura do conteúdo, na interface, no desenvolvimento web, na organização das páginas e na base de SEO técnico.',
    stack: 'HTML, CSS, JavaScript, Node.js e Cloudflare Workers',
    externalUrl: 'https://laboratoriodentalaraujo.com.br/',
    externalLabel: 'Visitar o site do Laboratório Dental Araújo',
    visualNote:
      'Imagens reais publicadas pelo laboratório e composição institucional utilizada no projeto. Não são capturas da interface.',
    details: [
      {
        title: 'Conteúdo para o público certo',
        description:
          'O conteúdo foi organizado para cirurgiões-dentistas e clínicas, com explicações sobre os trabalhos do laboratório e orientações para solicitar orçamento ou encaminhar casos. A apresentação respeita o caráter técnico da atividade, sem oferecer atendimento clínico direto a pacientes.',
      },
      {
        title: 'Serviços, trabalhos e leitura técnica',
        description:
          'O site reúne páginas específicas sobre tipos de prótese, uma área de trabalhos com fotografias e textos de apoio para dúvidas recorrentes. A navegação conecta esses conteúdos aos canais de contato e às orientações de envio de casos.',
      },
      {
        title: 'Base estática com SEO e manutenção controlada',
        description:
          'A publicação usa arquivos estáticos na Cloudflare. Metadados por página, sitemap, URLs legíveis, imagens otimizadas e verificações automatizadas ajudam a manter a estrutura organizada e pronta para novas revisões de conteúdo.',
      },
    ],
    workImage: '/images/projects/laboratorio-dental-araujo/work.webp',
    coverImage: '/images/projects/laboratorio-dental-araujo/cover.webp',
    mainImage: '/images/projects/laboratorio-dental-araujo/main.webp',
    workImageAlt: 'Profissional manipulando uma peça de prótese no Laboratório Dental Araújo.',
    coverImageAlt: 'Peça visual do site do Laboratório Dental Araújo com prótese e apresentação dos serviços.',
    mainImageAlt: 'Mão enluvada segurando um modelo de gesso com prótese dentária no laboratório.',
    gallery: [
      {
        src: '/images/projects/laboratorio-dental-araujo/work.webp',
        alt: 'Profissional com luvas confeccionando uma peça de prótese dentária no laboratório.',
        caption: 'Imagem do acervo público do Laboratório Dental Araújo.',
      },
    ],
  },
]

/** Domínio legível do site no ar (sem protocolo, www nem barra final). */
export function siteDomain(project: Pick<Project, 'externalUrl'>): string | undefined {
  if (!project.externalUrl) return undefined
  return new URL(project.externalUrl).hostname.replace(/^www\./, '')
}

/** Imagem de prévia do projeto: o site no ar quando existe; senão, a imagem do card. */
export function previewImage(project: Pick<Project, 'siteImage' | 'workImage'>): string {
  return project.siteImage ?? project.workImage
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function getNextProject(slug: string): Project {
  const idx = projects.findIndex((p) => p.slug === slug)
  return projects[(idx + 1) % projects.length]
}
