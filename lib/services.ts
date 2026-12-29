export type ServiceProcessStep = {
  title: string
  description: string
}

export type ServiceFaq = {
  question: string
  answer: string
}

export type Service = {
  slug: string
  title: string
  shortDescription: string
  description: string
  idealFor: string
  localContext: string
  deliverables: string[]
  relatedProjectSlug?: string
  relatedServiceSlugs: string[]
  seoTitle: string
  seoDescription: string
  headline: string
  lead: string
  painPoints: string[]
  process: ServiceProcessStep[]
  faq: ServiceFaq[]
}

export const services: Service[] = [
  {
    slug: 'sites-institucionais',
    localContext: 'Atendo empresas de Vespasiano, Belo Horizonte e da Grande BH, e também quem está em outra cidade. O site reúne serviços, endereço e formas de contato.',
    title: 'Sites institucionais',
    shortDescription: 'Site da empresa, com serviços, contato e leitura fácil no celular.',
    description:
      'Faço o site da empresa para explicar o que vocês fazem, mostrar os serviços e deixar o contato fácil de achar.',
    idealFor:
      'Empresas que precisam de um endereço próprio na internet, com texto claro e o mesmo conteúdo no celular e no computador.',
    deliverables: [
      'Páginas organizadas pelo que o visitante precisa saber.',
      'Layout que funciona no celular e no computador.',
      'Textos e títulos que o Google consegue ler.',
      'Site no ar e orientação para o dia a dia depois da publicação.',
    ],
    relatedProjectSlug: 'laboratorio-dental-araujo',
    relatedServiceSlugs: ['portfolios-profissionais', 'aplicacoes-web'],
    seoTitle: 'Criação de Sites Institucionais em BH',
    seoDescription:
      'Crio sites institucionais para empresas de Vespasiano, BH e de todo o Brasil. Páginas claras, leitura no celular e base para o Google. Peça um orçamento.',
    headline: 'Site institucional para explicar o negócio e facilitar o contato.',
    lead:
      'O visitante precisa entender o que a empresa faz, para quem faz e como falar com vocês. Eu monto o texto, o visual e o código para o site ficar rápido e fácil de manter.',
    painPoints: [
      'Site antigo, lento ou ruim de usar no celular.',
      'Serviços e diferenciais espalhados, sem uma mensagem clara.',
      'Página genérica, que poderia ser de qualquer empresa.',
    ],
    process: [
      {
        title: 'Texto e páginas',
        description:
          'Defino quais páginas entram e o que cada uma precisa dizer, a partir do público e do objetivo do site.',
      },
      {
        title: 'Visual no celular e no computador',
        description:
          'Desenho a interface para os dois tamanhos de tela, sem partir de um modelo pronto.',
      },
      {
        title: 'Código e publicação',
        description:
          'Coloco o site no ar com título, descrição, sitemap e cuidados de velocidade e acessibilidade.',
      },
    ],
    faq: [
      {
        question: 'Quanto tempo leva para fazer um site institucional?',
        answer:
          'Depende do número de páginas, do material que vocês já têm e do quanto o visual foge do padrão. Os prazos dos planos de site estão em gandra.tech/precos. Fora disso, o cronograma vai na proposta.',
      },
      {
        question: 'O site fica preparado para aparecer no Google?',
        answer:
          'Sim, na parte técnica: títulos, descrição, estrutura das páginas, sitemap e velocidade. Aparecer bem também depende do conteúdo, da concorrência e do tempo. Eu não prometo posição.',
      },
      {
        question: 'Vocês atendem empresas fora de Vespasiano?',
        answer:
          'Sim. A base é em Vespasiano, na Grande BH, e o atendimento é remoto para empresas e profissionais em qualquer região do Brasil.',
      },
    ],
  },
  {
    slug: 'portfolios-profissionais',
    localContext: 'Profissionais de Vespasiano e da Grande BH podem juntar trabalhos, trajetória e contato em um endereço só, aberto de qualquer lugar.',
    title: 'Portfólios profissionais',
    shortDescription: 'Página para mostrar trabalho, trajetória e como falar com você.',
    description:
      'Faço portfólios para reunir trabalhos, experiência e serviços em um endereço próprio, fácil de mandar para quem pediu.',
    idealFor:
      'Profissionais liberais, especialistas e criadores que precisam mostrar o trabalho e um jeito claro de entrar em contato.',
    deliverables: [
      'Ordem de leitura para destacar projetos e experiência.',
      'Visual alinhado ao jeito de trabalhar de quem está se apresentando.',
      'Galeria ou lista de trabalhos com navegação simples.',
      'Leitura confortável no celular e no computador.',
    ],
    relatedProjectSlug: 'telma-santos',
    relatedServiceSlugs: ['sites-institucionais', 'aplicacoes-web'],
    seoTitle: 'Criação de Portfólio Profissional Online',
    seoDescription:
      'Crio portfólios profissionais com visual próprio, leitura no celular e espaço para serviços e projetos. Mostre o trabalho e peça uma proposta de orçamento.',
    headline: 'Portfólio para mostrar o trabalho e abrir conversa.',
    lead:
      'Um portfólio útil não é só uma galeria. Ele conta a trajetória, mostra os projetos e deixa claro como contratar. Quem chega entende o trabalho e acha o contato.',
    painPoints: [
      'Trabalhos espalhados entre rede social, PDF e link solto.',
      'Dificuldade de explicar experiência e serviço no mesmo lugar.',
      'Página genérica ou cansativa de ler no celular.',
    ],
    process: [
      {
        title: 'O que entra',
        description:
          'Escolhemos o que precisa aparecer e a ordem de leitura, para o visitante não se perder.',
      },
      {
        title: 'Visual',
        description:
          'A página ganha identidade sem competir com os trabalhos que estão sendo mostrados.',
      },
      {
        title: 'Publicação',
        description:
          'O portfólio vai ao ar no celular e no computador, com título, compartilhamento e espaço para novos trabalhos.',
      },
    ],
    faq: [
      {
        question: 'O portfólio pode ter domínio próprio?',
        answer:
          'Sim. Publico no domínio de vocês, com título, descrição, imagem de compartilhamento e páginas extras se o trabalho pedir.',
      },
      {
        question: 'Preciso ter todos os textos e projetos prontos antes de começar?',
        answer:
          'Não. Na primeira conversa eu vejo o que já existe, o que falta organizar e o que ainda precisa ser escrito ou fotografado.',
      },
      {
        question: 'Dá para incluir trabalhos novos depois?',
        answer:
          'Sim. A estrutura pode nascer pronta para receber projetos novos sem bagunçar a navegação.',
      },
    ],
  },
  {
    slug: 'sistemas-sob-medida',
    localContext: 'Empresas de Vespasiano e da Grande BH podem olhar o que hoje está em planilha e decidir o que vale juntar em um sistema próprio.',
    title: 'Sistemas sob medida',
    shortDescription: 'Sistema próprio para a operação que hoje vive em planilha e retrabalho.',
    description:
      'Faço sistemas para a operação interna: cadastro, permissão, painel e as regras que o software pronto não cobre.',
    idealFor:
      'Empresas com processo próprio, regra específica ou informação espalhada em várias ferramentas.',
    deliverables: [
      'Conversa sobre o processo e o recorte da primeira versão.',
      'Telas, fluxos e permissões de quem vai usar.',
      'Sistema web feito para o dia a dia da operação.',
      'Próximas etapas combinadas depois que o uso real aparecer.',
    ],
    relatedProjectSlug: 'sgs',
    relatedServiceSlugs: ['aplicacoes-web', 'automacao-de-processos-e-integracoes'],
    seoTitle: 'Desenvolvimento de Sistemas Sob Medida',
    seoDescription:
      'Desenvolvo sistemas sob medida para processo, permissão, painel e rotina da empresa. Organize a operação com software próprio. Peça uma proposta de projeto.',
    headline: 'Sistema sob medida quando o software pronto não serve.',
    lead:
      'Quando a operação depende de regra, documento, aprovação ou indicador específico, adaptar o trabalho a uma ferramenta pronta costuma gerar improviso. Eu parto do processo real e avanço por etapas.',
    painPoints: [
      'A mesma operação controlada em planilha e em ferramenta solta.',
      'Conferência manual, retrabalho ou dado digitado duas vezes.',
      'Software pronto que obriga a contornar a regra do negócio.',
    ],
    process: [
      {
        title: 'Como a operação funciona',
        description:
          'Levanto quem usa, quais etapas existem, quem pode ver o quê e onde estão as exceções, antes de desenhar tela.',
      },
      {
        title: 'Primeira versão e estrutura',
        description:
          'Defino os fluxos principais e o que precisa ficar gravado, para o sistema poder crescer sem perder o controle.',
      },
      {
        title: 'Entrega por etapas',
        description:
          'Cada etapa pode ser testada no uso real, antes de abrir a próxima frente.',
      },
    ],
    faq: [
      {
        question: 'Quando vale a pena fazer um sistema sob medida?',
        answer:
          'Quando o processo é específico, quando a equipe adapta demais a ferramenta atual ou quando o software pronto impede uma regra importante da operação.',
      },
      {
        question: 'O sistema pode ter níveis diferentes de acesso?',
        answer:
          'Sim. Perfil e permissão entram quando cada pessoa precisa ver ou alterar só a parte que lhe cabe.',
      },
      {
        question: 'Dá para começar menor e crescer depois?',
        answer:
          'Sim. Uma primeira versão bem recortada testa o fluxo principal. As etapas seguintes entram conforme o uso e a prioridade.',
      },
    ],
  },
  {
    slug: 'aplicacoes-web',
    localContext: 'Negócios da Grande BH que atendem pelo navegador podem planejar área de cliente ou ferramenta de uso diário, com conversa remota.',
    title: 'Aplicações web',
    shortDescription: 'Ferramenta no navegador para cliente, equipe ou os dois.',
    description:
      'Faço aplicações web: o produto ou a ferramenta que a pessoa abre no navegador, sem instalar programa.',
    idealFor:
      'Negócios que precisam oferecer uma ferramenta, uma área de trabalho ou um fluxo interativo na internet.',
    deliverables: [
      'Definição da tarefa principal e dos dados que ela usa.',
      'Interface para o uso frequente, no celular e no computador.',
      'Front-end e ligação com os serviços que o produto precisa.',
      'Código organizado para manutenção e próximas etapas.',
    ],
    relatedProjectSlug: 'sgs',
    relatedServiceSlugs: ['sistemas-sob-medida', 'automacao-de-processos-e-integracoes'],
    seoTitle: 'Desenvolvimento de Aplicações Web',
    seoDescription:
      'Crio aplicações web para área de cliente, ferramenta interna e produto digital, com uso no celular e espaço para crescer. Conte o projeto e peça uma proposta.',
    headline: 'Aplicação web para produto, área de cliente ou operação.',
    lead:
      'Aplicação web junta tela, regra e integração no navegador. Pode atender cliente, equipe interna ou os dois. O ponto de partida é a tarefa que precisa ficar clara.',
    painPoints: [
      'Processo que ainda depende de planilha ou ferramenta improvisada.',
      'Produto que precisa funcionar em vários aparelhos, sem instalação.',
      'Uso espalhado em várias ferramentas e etapas manuais.',
    ],
    process: [
      {
        title: 'A tarefa principal',
        description:
          'Defino quem usa, o que essa pessoa precisa fazer primeiro e quais dados entram em cada etapa.',
      },
      {
        title: 'Tela e integração',
        description:
          'Desenho o fluxo real e ligo a aplicação aos serviços necessários, por API, login ou outro meio que o projeto tiver.',
      },
      {
        title: 'Base para continuar',
        description:
          'O código fica pronto para manutenção e para as necessidades que aparecerem depois do primeiro uso.',
      },
    ],
    faq: [
      {
        question: 'Aplicação web é a mesma coisa que um site?',
        answer:
          'Não. O site apresenta conteúdo e leva ao contato. A aplicação executa tarefa, grava dado e tem fluxo de uso mais longo.',
      },
      {
        question: 'A aplicação funciona no celular?',
        answer:
          'Sim. Posso planejar a tela menor desde o início, de acordo com a tarefa que a pessoa faz no aparelho.',
      },
      {
        question: 'Dá para ligar a aplicação a outros sistemas?',
        answer:
          'Sim, quando os sistemas envolvidos oferecem API, webhook ou outro meio de integração adequado ao projeto.',
      },
    ],
  },
  {
    slug: 'automacao-de-processos-e-integracoes',
    localContext: 'Equipes de Vespasiano e da Grande BH podem listar a tarefa repetida entre planilha e sistema e ver o que vale automatizar.',
    title: 'Automação de processos e integrações',
    shortDescription: 'Ligar ferramentas para a equipe parar de copiar dado na mão.',
    description:
      'Ligo ferramentas e sistemas para cortar tarefa repetida e manter o dado igual nas etapas do trabalho.',
    idealFor:
      'Empresas que usam várias ferramentas e precisam que elas troquem informação sem copiar e colar.',
    deliverables: [
      'Integração por API e webhook.',
      'Rotina administrativa ou operacional rodando sozinha.',
      'Sincronização entre sistema e planilha.',
      'Relatório ou envio de dado em horário combinado.',
    ],
    relatedServiceSlugs: ['sistemas-sob-medida', 'aplicacoes-web'],
    seoTitle: 'Automação de Processos e Integrações',
    seoDescription:
      'Automatizo rotina e ligo API, sistema, planilha e ferramenta com integração sob medida. Menos tarefa manual no dia a dia. Conte o processo e peça uma proposta.',
    headline: 'Automação para cortar tarefa manual e ligar ferramentas.',
    lead:
      'Automação faz sentido quando a equipe repete o mesmo passo, copia dado de um sistema para outro ou confere tudo na mão. O objetivo é tirar o atrito sem criar uma rotina mais difícil de manter do que a original.',
    painPoints: [
      'Dado copiado na mão entre planilha, sistema e plataforma.',
      'Rotina repetida que toma tempo e aumenta erro.',
      'Ferramenta que funciona sozinha, mas não conversa com a outra.',
    ],
    process: [
      {
        title: 'A rotina como ela é',
        description:
          'Mapeio entrada, saída, responsável, exceção e o ponto em que a automação realmente tira trabalho manual.',
      },
      {
        title: 'Ligação entre as ferramentas',
        description:
          'Conecto os serviços por API, webhook ou outro meio que a plataforma ofereça, com login e limite de cada uma.',
      },
      {
        title: 'Teste e acompanhamento',
        description:
          'A rotina é testada com caso real e preparada para falha, nova tentativa e mudança na integração.',
      },
    ],
    faq: [
      {
        question: 'Que tipo de processo pode ser automatizado?',
        answer:
          'Sincronizar dado, avisar alguém, gerar relatório, atualizar cadastro e ligar um sistema ao outro são exemplos comuns. A viabilidade depende das ferramentas envolvidas.',
      },
      {
        question: 'Vocês integram sistemas por API?',
        answer:
          'Sim. Quando o serviço oferece API ou webhook adequado, a integração pode trocar dado e disparar a rotina sozinha.',
      },
      {
        question: 'Automação substitui um sistema sob medida?',
        answer:
          'Nem sempre. Às vezes basta ligar o que já existe. Em outros casos o processo pede uma aplicação própria. A decisão depende da regra, do volume e da manutenção.',
      },
    ],
  },
]

export function getService(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug)
}
