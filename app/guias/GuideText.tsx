import Link from 'next/link'
import { formatPrice, getPlan, monthlyPlans, pricingUpdatedAt } from '@/lib/pricing'
import type { Guide } from '@/lib/guides'

function LocalSearch() {
  return (
    <>
      <h2>O que o cliente digita antes de conhecer você?</h2>
      <p>
        Imagine uma empresa de Vespasiano que precisa de um laudo para uma instalação. Quem pesquisa
        “laudo elétrico em Vespasiano” já sabe qual documento procura. Ao abrir o site, precisa
        descobrir se a empresa atende aquele endereço, se faz a vistoria necessária e o que enviar
        para receber uma proposta.
      </p>
      <p>
        Comece pelos últimos dez pedidos de orçamento. Anote o nome que os clientes dão ao serviço,
        a cidade e a primeira pergunta que fazem. Retire dados pessoais. Se cinco pessoas perguntam
        quais documentos precisam separar, vale responder a isso antes do botão de contato.
      </p>
      <h2>Uma página por serviço ou por cidade?</h2>
      <p>
        Se o trabalho é o mesmo em Vespasiano e Belo Horizonte, uma página pode explicar a área
        atendida e as condições de deslocamento. Guarde uma página nova para uma dúvida diferente.
        Um laudo e um projeto elétrico, por exemplo, têm entregas e documentos próprios.
      </p>
      <p>
        No site do Laboratório Dental Araújo, em Belo Horizonte, uma das escolhas foi separar
        os serviços de prótese por tipo. Um dentista que procura prótese sobre implante consegue
        ir direto ao assunto, ver o material técnico e encontrar o contato do laboratório.
      </p>
      <h2>Confira o caminho pelo celular</h2>
      <ol>
        <li>Abra a página do serviço sem passar pela página inicial. Dá para identificar a empresa, a entrega e a área atendida?</li>
        <li>Confira se há um exemplo do serviço, com uma foto autorizada ou uma explicação do trabalho realizado.</li>
        <li>Toque no contato. O formulário ou a conversa já informa qual serviço motivou o pedido?</li>
      </ol>
      <h2>Como saber se a mudança ajudou?</h2>
      <p>
        No Google Search Console, inspecione a URL para conferir se ela está indexada. Em Desempenho,
        filtre a página e compare dois períodos completos de 28 dias. Observe quais consultas
        geraram impressões e quais receberam cliques. Registre também quantos pedidos chegaram
        pelo site e quais serviços interessaram aos clientes.
      </p>
      <p>
        Se as impressões crescerem para um serviço que você não oferece, revise o texto antes
        de investir em mais páginas. Se os cliques vierem do público certo e os pedidos não
        acompanharem, refaça o caminho do orçamento no celular.
      </p>
      <p>
        A busca orgânica também atende empresas que trabalham somente online. Para o Maps, confira
        as <a href="https://support.google.com/business/answer/13763036?hl=pt-BR">regras de atendimento presencial do Google</a>.
      </p>
    </>
  )
}

function FirstYear() {
  const hosting = monthlyPlans[0]
  const annual = hosting.price * 12
  return (
    <>
      <h2>Separe a entrega das despesas recorrentes</h2>
      <p>
        Peça duas linhas em cada proposta. Na primeira, coloque o valor para criar e publicar
        o site. Na segunda, some doze meses dos serviços que você pretende manter depois da
        publicação. Reserve uma terceira linha para o domínio e os itens que ainda dependem de cotação.
      </p>
      <p>
        Na <Link href="/precos" prefetch={false}>tabela da Gandra Tech</Link>, o plano opcional de {hosting.name.toLowerCase()} custa {formatPrice(hosting.price)} por mês.
        São {formatPrice(annual)} em doze meses. Você também pode contratar a hospedagem por conta própria.
      </p>
      <h2>Três exemplos de orçamento</h2>
      <p>
        Estes cálculos usam a tabela de {pricingUpdatedAt.split('-').reverse().join('/')} e doze mensalidades
        do plano acima. Os valores abaixo ainda não incluem o registro do domínio nem serviços adicionais.
      </p>
      <dl className="guide-costs">
        {['portfolio', 'essencial', 'institucional'].map((id) => {
          const plan = getPlan(id)
          return (
            <div key={id}>
              <dt>{plan.name} · {plan.scope.toLowerCase()}</dt>
              <dd>{formatPrice(plan.price)} + {formatPrice(annual)} = <strong>{formatPrice(plan.price + annual)}</strong></dd>
            </div>
          )
        })}
      </dl>
      <p>
        Para quem mostra uma seleção de trabalhos e recebe contatos pelo WhatsApp, o portfólio de
        uma página pode bastar. Se cada serviço precisa de uma explicação própria, desenhe o menu.
        Início, empresa, dois serviços e contato já ocupam as cinco páginas do Essencial.
      </p>
      <h2>Quem vai atualizar o conteúdo?</h2>
      <p>
        Se a equipe vai publicar novidades toda semana, compare o custo de contratar cada alteração
        com o de ter um painel de edição. O plano Institucional inclui blog ou catálogo e treinamento
        para a equipe. Uma galeria que muda uma vez por ano pode pedir uma solução bem mais simples.
      </p>
      <h2>O que pedir por escrito antes de fechar?</h2>
      <ul>
        <li>Quem entrega textos e fotos, quantas revisões estão incluídas e quando começa a contagem do prazo?</li>
        <li>Em nome de quem fica o domínio e quem terá acesso para renovar o registro?</li>
        <li>O que a mensalidade cobre e quanto custam alterações fora do plano?</li>
        <li>Se você mudar de fornecedor, como recebe os arquivos, os acessos e a cópia do conteúdo?</li>
      </ul>
      <p>
        Para projetar o segundo ano, retire da conta o valor da criação. Some novamente a hospedagem,
        a renovação do domínio e a manutenção prevista, com os valores de renovação de cada fornecedor.
      </p>
    </>
  )
}

function Operations() {
  return (
    <>
      <h2>Escolha um pedido e siga o caminho dele</h2>
      <p>
        Imagine que a equipe de campo peça um material, o encarregado autorize e o almoxarifado
        registre a entrega. Na sexta-feira, duas cópias da planilha mostram situações diferentes.
        Uma diz “aprovado”. A outra, “entregue”. O primeiro passo é descobrir onde elas se separaram.
      </p>
      <h2>Três diagnósticos para a mesma rotina</h2>
      <ol>
        <li><strong>Planilha.</strong> Se cada turno salva uma cópia, experimente um arquivo compartilhado, um número por pedido e uma lista de situações permitidas. Confira no fim da semana se ainda há divergências.</li>
        <li><strong>Automação.</strong> Se o estoque já está correto e o problema é redigitar a entrega em outra ferramenta, veja se ela aceita integração. Defina qual sistema é a fonte do registro e use o número do pedido para evitar duplicidade.</li>
        <li><strong>Sistema sob medida.</strong> Se quem solicita não pode aprovar, a entrega exige comprovação e só o responsável pode cancelar, registre essas regras. Elas determinam as permissões, o histórico e as telas necessárias.</li>
      </ol>
      <h2>Quanto tempo a equipe gasta repetindo tarefas?</h2>
      <p>
        Cronometre uma amostra de pedidos comuns e separe o tempo de decisão do tempo de
        transcrição. Em um exemplo com 30 pedidos por dia, 4 minutos de cópia por pedido e
        22 dias de operação, a conta é 30 × 4 × 22 ÷ 60 = 44 horas por mês.
      </p>
      <p>
        Se a conferência humana ainda consumir um minuto por pedido, sobram 33 horas mensais
        potencialmente recuperáveis. Compare a estimativa com o custo de implantação, suporte
        e tratamento das exceções. Meça de novo depois de um piloto antes de ampliar a solução.
      </p>
      <h2>Teste uma exceção antes de aprovar o projeto</h2>
      <p>
        Peça uma demonstração com dez unidades solicitadas e apenas seis entregues. Onde aparecem as
        quatro restantes? Quem pode cancelar o saldo? Se a conexão cair e o operador reenviar o
        registro, o estoque baixa duas vezes? As respostas revelam requisitos difíceis de enxergar
        numa lista de telas.
      </p>
      <p>
        Para solicitar orçamento, descreva um pedido normal e um que deu errado. Inclua os papéis
        de cada pessoa, as ferramentas usadas e o volume mensal. Um exemplo fictício é suficiente
        para a primeira conversa. Não envie dados de clientes nem senhas.
      </p>
    </>
  )
}

export const guideTexts: Record<Guide['slug'], () => React.ReactNode> = {
  'seo-local-vespasiano-bh': LocalSearch,
  'custo-site-primeiro-ano': FirstYear,
  'planilha-automacao-ou-sistema': Operations,
}
