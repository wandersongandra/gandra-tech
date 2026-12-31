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
  scenarioTitle: string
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
    seoTitle: 'Criação de Site Institucional para Empresas em BH',
    seoDescription:
      'Criação de site institucional em Belo Horizonte e Vespasiano. Veja exemplos de SEO local e páginas de serviços para empresas. Compare planos e prazos.',
    headline: 'Site institucional para empresas em BH e região.',
    lead:
      'Quem procura uma empresa no Google quer saber se ela atende sua cidade, que serviço oferece e como pedir um orçamento. Organizo essas respostas em páginas que funcionam bem no celular.',
    scenarioTitle: 'Quando vale a pena refazer o site da empresa?',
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
        question: 'Qual a diferença entre um site de uma página e um site com várias páginas?',
        answer:
          'Uma página pode bastar para apresentar um único serviço. Se a empresa trabalha com projetos, laudos e consultoria, por exemplo, cada área pode ter uma página própria com exemplos, dúvidas e um pedido de orçamento. Assim você também pode enviar ao cliente o link do serviço certo.',
      },
      {
        question: 'Quanto tempo leva para fazer um site institucional?',
        answer:
          'Depende do número de páginas, do material que vocês já têm e do quanto o visual foge do padrão. A tabela de preços mostra o prazo de cada plano, contado a partir da entrega do material. Para projetos personalizados, o cronograma vai na proposta.',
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
    seoTitle: 'Criação de Portfólio Online com Domínio Próprio',
    seoDescription:
      'Crio seu site de portfólio com galeria de projetos, serviços e contato por WhatsApp. Veja um exemplo, o preço do plano de uma página e o prazo de entrega.',
    headline: 'Portfólio profissional online com domínio próprio.',
    lead:
      'Um cliente pediu exemplos do seu trabalho. Em vez de procurar arquivos na conversa, você envia um link com os projetos certos, o que fez em cada um e um caminho para pedir orçamento.',
    scenarioTitle: 'Quando juntar os trabalhos em um site próprio?',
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
        question: 'Como escolher os trabalhos para o portfólio online?',
        answer:
          'Comece pelo serviço que você quer vender. Escolha trabalhos que mostrem problemas diferentes e conte em poucas linhas o pedido, sua participação e a entrega. Use fotos autorizadas e identifique a sua parte nos projetos em equipe.',
      },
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
    seoTitle: 'Desenvolvimento de Sistemas Sob Medida em BH',
    seoDescription:
      'Desenvolvo sistemas de gestão para substituir planilhas, controlar aprovações e reunir documentos. Veja o projeto de segurança do trabalho e peça um orçamento.',
    headline: 'Sistemas sob medida para a gestão da empresa.',
    lead:
      'Quando duas pessoas atualizam versões diferentes da mesma planilha, qual delas vale? Desenvolvo software sob medida para reunir os registros, definir quem pode alterá-los e acompanhar cada aprovação.',
    scenarioTitle: 'Quando trocar as planilhas por um sistema de gestão?',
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
        question: 'Quanto custa desenvolver um sistema sob medida?',
        answer:
          'O orçamento depende de quantas etapas, perfis de acesso e integrações a primeira versão precisa cobrir. Para estimar, descreva um pedido do início ao fim, quem aprova e qual relatório precisa sair. Se houver dados antigos para migrar, informe o formato e o volume aproximado.',
      },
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
    relatedProjectSlug: 'gisley-nunes-imoveis',
    relatedServiceSlugs: ['sistemas-sob-medida', 'automacao-de-processos-e-integracoes'],
    seoTitle: 'Desenvolvimento de Aplicações Web e Portais',
    seoDescription:
      'Crio aplicações web, portais de clientes e painéis administrativos para celular e computador. Veja um exemplo de catálogo com filtros e painel de gestão.',
    headline: 'Aplicações web para clientes e equipes.',
    lead:
      'Imagine uma imobiliária que publica um imóvel uma vez e deixa o cliente filtrar as opções no celular. A equipe usa o painel administrativo e o visitante usa o catálogo. Os dois acessam a mesma informação pelo navegador.',
    scenarioTitle: 'Quando criar um portal ou painel administrativo?',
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
        question: 'O que incluir na primeira versão de um portal do cliente?',
        answer:
          'Escolha uma tarefa que hoje exige uma ligação ou mensagem, como consultar o andamento de um pedido. Defina quais dados o cliente pode ver, quem atualiza a situação e o que acontece quando há uma pendência. Isso delimita o primeiro orçamento.',
      },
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
    seoTitle: 'Automação de Processos e Integração de Sistemas',
    seoDescription:
      'Integro formulários, planilhas e sistemas por API ou webhook. Veja como automatizar cadastros e avisos sem copiar dados à mão e o que preciso para orçar.',
    headline: 'Automação de processos e integração por API.',
    lead:
      'Um pedido chega pelo site e alguém copia nome, telefone e serviço para uma planilha e um CRM. Posso ligar essas ferramentas para registrar o contato uma vez, avisar a equipe e sinalizar falhas.',
    scenarioTitle: 'Quais tarefas repetitivas vale a pena automatizar?',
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
        question: 'Como saber se meu CRM pode receber os contatos do site?',
        answer:
          'Verifique se o plano do CRM permite criar contatos por API ou receber dados por webhook. Para avaliar a integração, basta informar os nomes das ferramentas, os campos do formulário e como tratar um contato que já existe. Não envie senhas ou chaves de acesso.',
      },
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
