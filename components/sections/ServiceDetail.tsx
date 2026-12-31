import { guides, guidePath } from '@/lib/guides'
import Link from 'next/link'
import { formatPrice, getPlan } from '@/lib/pricing'
import { getProject, projects } from '@/lib/projects'
import { getService, type Service } from '@/lib/services'

export default function ServiceDetail({ service }: { service: Service }) {
  const relatedProject = service.relatedProjectSlug
    ? getProject(service.relatedProjectSlug)
    : undefined

  const otherProjects = projects.filter(
    (project) => project.slug !== service.relatedProjectSlug && project.relatedServiceSlugs.includes(service.slug),
  )

  const relatedServices = service.relatedServiceSlugs
    .map((slug) => getService(slug))
    .filter((item): item is Service => Boolean(item))

  return (
    <section className="service-detail">
      <div className="container">
        <header className="service-detail__hero">
          <p className="service-detail__eyebrow">SERVIÇO / GANDRA TECH</p>
          <h1>{service.headline}</h1>
          <p className="service-detail__lead">{service.lead}</p>
          <Link href={`/contato?servico=${service.slug}#orcamento`} prefetch={false} className="link-arrow service-detail__primary-cta">
            Solicitar orçamento ↗
          </Link>
        </header>

        <div className="service-detail__intro-grid">
          <div>
            <p className="service-detail__label">O SERVIÇO</p>
            <p className="service-detail__copy">{service.description}</p>
          </div>
          <div>
            <p className="service-detail__label">PARA QUEM FAZ SENTIDO</p>
            <p className="service-detail__copy">{service.idealFor}</p>
          </div>
        </div>

        <section className="service-detail__section" aria-labelledby="atendimento-title">
          <p className="service-detail__label">ATENDIMENTO</p>
          <h2 id="atendimento-title">Vespasiano, Grande BH e todo o Brasil.</h2>
          <p className="service-detail__copy">{service.localContext}</p>
          <p>O atendimento é remoto. Eu alinho o escopo e envio proposta para cada projeto.</p>
        </section>

        <section className="service-detail__section" aria-labelledby="problemas-title">
          <p className="service-detail__label">CENÁRIOS COMUNS</p>
          <h2 id="problemas-title">{service.scenarioTitle}</h2>
          <ul className="service-detail__plain-list">
            {service.painPoints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="service-detail__section" aria-labelledby="processo-title">
          <p className="service-detail__label">COMO ESTRUTURAMOS</p>
          <h2 id="processo-title">Do pedido ao código no ar.</h2>
          <ol className="service-detail__steps">
            {service.process.map((step, index) => (
              <li key={step.title}>
                <span className="service-detail__step-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="service-detail__section" aria-labelledby="entregas-title">
          <p className="service-detail__label">ESCOPO POSSÍVEL</p>
          <h2 id="entregas-title">O que pode entrar no projeto.</h2>
          <ul className="service-detail__deliverables">
            {service.deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          {relatedProject && (
            <aside className="service-detail__related-case" aria-label="Exemplo de projeto realizado">
              <h3>Projeto relacionado: {relatedProject.name}</h3>
              <p>{relatedProject.overview}</p>
              <Link
                href={`/trabalhos/${relatedProject.slug}`}
                data-curtain={relatedProject.name}
                prefetch={false}
                className="service-detail__case-link"
              >
                Conhecer o case de {relatedProject.name} ↗
              </Link>
            </aside>
          )}
          {otherProjects.length > 0 && (
            <div className="service-detail__related-links">
              {otherProjects.map((project) => (
                <Link key={project.slug} href={`/trabalhos/${project.slug}`} prefetch={false} data-curtain={project.name}>
                  {project.seoTitle} ↗
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="service-detail__section" aria-labelledby="faq-title">
          <p className="service-detail__label">PERGUNTAS FREQUENTES</p>
          <h2 id="faq-title">Dúvidas antes de começar.</h2>
          <div className="service-detail__faq">
            {service.faq.map((item) => (
              <article key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
          {service.slug === 'sites-institucionais' && (
            <Link href="/precos" prefetch={false} className="service-detail__case-link">
              Comparar os planos Essencial ({formatPrice(getPlan('essencial').price)}) e Institucional ({formatPrice(getPlan('institucional').price)}) ↗
            </Link>
          )}
          {service.slug === 'portfolios-profissionais' && (
            <Link href="/precos" prefetch={false} className="service-detail__case-link">
              Ver o que inclui o portfólio de uma página por {formatPrice(getPlan('portfolio').price)} ↗
            </Link>
          )}
        </section>

        <section className="service-detail__related" aria-labelledby="relacionados-title">
          <p className="service-detail__label">SERVIÇOS RELACIONADOS</p>
          <h2 id="relacionados-title">Outras frentes que podem fazer parte do mesmo projeto.</h2>
          <div className="service-detail__related-links">
            {relatedServices.map((item) => (
              <Link key={item.slug} href={`/servicos/${item.slug}`} prefetch={false} data-curtain={item.title}>
                {item.title} ↗
              </Link>
            ))}
            {guides.filter((guide) => guide.services.some((slug) => slug === service.slug)).map((guide) => (
              <Link key={guide.slug} href={guidePath(guide)} prefetch={false}>
                Guia · {guide.heading} ↗
              </Link>
            ))}
            <Link href="/servicos" prefetch={false}>
              Ver todos os serviços ↗
            </Link>
          </div>
        </section>

        <section className="service-detail__contact">
          <p className="service-detail__label">NOVO PROJETO</p>
          <h2>Tem um pedido parecido com este?</h2>
          <p>
            Conte o que precisa resolver. Primeiro eu entendo o cenário. Depois vêm escopo, prazo e tecnologia.
          </p>
          <Link href={`/contato?servico=${service.slug}#orcamento`} prefetch={false} className="link-arrow service-detail__primary-cta">
            Falar sobre o projeto ↗
          </Link>
        </section>
      </div>
    </section>
  )
}
