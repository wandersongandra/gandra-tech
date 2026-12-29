import { formatPrice, getPlan, monthlyPlans } from './pricing.ts'
import { contactEmail } from './site.ts'

const [hosting, hostingAndChanges] = monthlyPlans

export const faqItems = [
  {
    question: 'Como funciona o orçamento de um projeto?',
    answer:
      'Sites e portfólios têm preço publicado em gandra.tech/precos. Para sistema, automação e projeto sob medida, eu entendo o objetivo, o público e o escopo e envio uma proposta com etapas, valor e condições.',
  },
  {
    question: 'Qual é o prazo de entrega?',
    answer:
      `Um portfólio de uma página leva até ${getPlan('portfolio').businessDays} dias úteis; um site de até 5 páginas, até ${getPlan('essencial').businessDays}; um de até 10 páginas, até ${getPlan('institucional').businessDays}. A contagem começa quando recebo textos, fotos e acessos. Nos demais projetos, o cronograma vai na proposta.`,
  },
  {
    question: 'Quem fica com o código ao final do projeto?',
    answer:
      'As condições de titularidade, licença e entrega do código ficam no contrato ou na proposta de cada projeto.',
  },
  {
    question: 'Existe manutenção depois da entrega?',
    answer:
      `Sim, e é opcional. O plano de ${formatPrice(hosting.price)} por mês cobre hospedagem, backup e atualização. O de ${formatPrice(hostingAndChanges.price)} inclui também até 2 horas de alteração. Em sistema, a manutenção é combinada na proposta.`,
  },
  {
    question: 'Como começa um projeto?',
    answer:
      `Preencha o formulário de orçamento na página de contato ou escreva para ${contactEmail} contando o que precisa, o objetivo, referências e o prazo desejado. A primeira etapa é ver se o pedido cabe no que eu faço.`,
  },
  {
    question: 'Vocês atendem só Vespasiano e Belo Horizonte?',
    answer:
      'Não. A base é em Vespasiano, na Grande BH. O atendimento é remoto para empresas e profissionais em todo o Brasil.',
  },
]
