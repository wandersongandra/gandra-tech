import Link from 'next/link'
import SplitWords from '@/components/materia/SplitWords'
import FadeIn from '@/components/motion/FadeIn'
import MagneticButton from '@/components/motion/MagneticButton'
import {
  addOns,
  formatAmount,
  monthlyPlans,
  planMessage,
  plans,
  pricingTerms,
  pricingUpdatedAt,
  type PricedItem,
} from '@/lib/pricing'
import { whatsappLink, whatsappUrl } from '@/lib/site'

const updatedAt = pricingUpdatedAt.split('-').reverse().join('.')

function PricedList({ items }: { items: PricedItem[] }) {
  return (
    <ul className="m-priced">
      {items.map((item) => (
        <li key={item.name} className="m-priced__item">
          <h3 className="m-priced__name">{item.name}</h3>
          <p className="m-priced__note">{item.note}</p>
          <p className="m-priced__price">
            R$&nbsp;{formatAmount(item.price)}
            {item.unit ? <span> {item.unit}</span> : null}
          </p>
        </li>
      ))}
    </ul>
  )
}

/**
 * Tabela de preços como lista tipográfica: tamanho, plano, o que vem e valor
 * na mesma linha. A linha recomendada já nasce pintada de tinta, o mesmo gesto
 * do hover na lista de serviços da home.
 */
export default function PricingPage() {
  return (
    <section className="m-pricing" aria-labelledby="precos-title">
      <div className="m-shell">
        <div className="m-section-head mono">
          <span>Preços</span>
          <span>Sites e portfólios</span>
          <span>Atualizado em {updatedAt}</span>
        </div>

        <header className="m-pricing__intro">
          <SplitWords
            as="h1"
            id="precos-title"
            className="m-display m-pricing__title"
            text="Quanto custa um site ou portfólio?"
            accent={['portfólio']}
            delay={0.05}
            step={0.05}
          />
          <p className="m-pricing__lead">
            Até 10 páginas, o preço é fechado: você sabe quanto vai pagar antes de mandar a
            primeira mensagem.
          </p>
        </header>

        <ul className="m-plans">
          {plans.map((plan) => {
            const whatsapp = whatsappLink(planMessage(plan))
            return (
              <FadeIn
                as="li"
                key={plan.id}
                y={28}
                duration={0.8}
                start="top 92%"
                className={`m-plan${plan.recommendation ? ' m-plan--inked' : ''}`}
              >
                <p className="m-plan__scope mono">{plan.scope}</p>
                <div className="m-plan__head">
                  <h2 className="m-plan__name">{plan.name}</h2>
                  {plan.recommendation ? <p className="m-plan__tag mono">{plan.recommendation}</p> : null}
                  <p className="m-plan__audience">{plan.audience}</p>
                </div>
                <ul className="m-plan__includes">
                  {plan.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <div className="m-plan__buy">
                  <p className="m-plan__price">
                    {plan.startingAt ? <span className="m-plan__from">a partir de </span> : null}
                    <span className="m-plan__amount">
                      <span className="m-plan__currency">R$&nbsp;</span>
                      {formatAmount(plan.price)}
                    </span>
                  </p>
                  <p className="m-plan__days mono">Até {plan.businessDays} dias úteis</p>
                  {whatsapp ? (
                    <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="m-link m-plan__cta">
                      Quero o {plan.name} <span aria-hidden="true">↗</span>
                      <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
                    </a>
                  ) : (
                    <Link href="/contato#orcamento" prefetch={false} className="m-link m-plan__cta">
                      Quero o {plan.name} <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              </FadeIn>
            )
          })}
        </ul>

        <div className="m-pricing__more">
          <section aria-labelledby="adicionais-title">
            <h2 id="adicionais-title" className="m-pricing__subtitle">Adicionais</h2>
            <PricedList items={addOns} />
          </section>
          <section aria-labelledby="mensal-title">
            <h2 id="mensal-title" className="m-pricing__subtitle">Depois de publicado</h2>
            <PricedList items={monthlyPlans} />
            <p className="m-pricing__aside">
              A hospedagem não está no preço do site. Você pode assinar um destes planos ou usar a sua.
            </p>
          </section>
        </div>

        <dl className="m-pricing__terms">
          {pricingTerms.map((term) => (
            <div key={term.title}>
              <dt>{term.title}</dt>
              <dd>{term.text}</dd>
            </div>
          ))}
        </dl>

        <Link href="/guias/custo-site-primeiro-ano" className="m-link" prefetch={false}>
          Calcule o custo do site no primeiro ano ↗
        </Link>
        <div className="m-pricing__custom">
          <div>
            <h2 className="m-pricing__custom-title">Sistema, loja virtual ou automação?</h2>
            <p className="m-pricing__custom-text">
              O valor depende do processo. Conte o que precisa resolver e você recebe uma proposta.
            </p>
          </div>
          <div className="m-services__ctas">
            <MagneticButton strength={0.25}>
              <Link href="/contato#orcamento" prefetch={false} className="m-button m-button--solid">
                <span className="m-button__label" data-text="Solicitar orçamento">Solicitar orçamento</span>
                <span className="m-button__icon" aria-hidden="true">↗</span>
              </Link>
            </MagneticButton>
            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="m-link">
                Conversar no WhatsApp <span aria-hidden="true">↗</span>
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
