import { formatPrice, getPlan, monthlyPlans } from './pricing.ts'

const [hosting, hostingAndChanges] = monthlyPlans

export const faqItems = [
  {
    question: 'Como funciona o orçamento de um projeto?',
    answer:
      'Sites e portfólios têm preço publicado em gandra.tech/precos. Para sistemas, automações e projetos sob medida, entendemos o objetivo, o público e o escopo e depois enviamos uma proposta com etapas, investimento e condições.',
  },
  {
    question: 'Qual é o prazo médio de entrega?',
    answer:
      `Um portfólio de uma página leva até ${getPlan('portfolio').businessDays} dias úteis; um site de até 5 páginas, até ${getPlan('essencial').businessDays}; um de até 10 páginas, até ${getPlan('institucional').businessDays}. A contagem começa quando recebemos textos, fotos e acessos. Nos demais projetos, o cronograma vai na proposta.`,
  },
  {
    question: 'Quem fica com o código ao final do projeto?',
    answer:
      'As condições de titularidade, licenciamento e entrega do código são definidas no contrato ou na proposta de cada projeto.',
  },
  {
    question: 'Existe manutenção depois da entrega?',
    answer:
      `Sim, e é opcional. O plano de ${formatPrice(hosting.price)} por mês cobre hospedagem, backup e atualizações. O de ${formatPrice(hostingAndChanges.price)} inclui também até 2 horas de alterações. Em sistemas, a manutenção é combinada na proposta.`,
  },
  {
    question: 'Como começa um projeto?',
    answer:
      'Preencha o formulário de orçamento na página de contato ou envie uma mensagem para contato@gandra.tech contando o que precisa, o objetivo, referências e o prazo desejado. A primeira etapa é entender se há aderência.',
  },
]
