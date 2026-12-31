import Link from 'next/link'
import { services } from '@/lib/services'
import { getProject } from '@/lib/projects'

export default function ServicesPage() {
  return (
    <section className="service-page">
      <div className="container">
        <div className="section-label">
          <span>SERVIÇOS DIGITAIS</span>
          <span>GANDRA / TECH</span>
        </div>

        <header className="service-page__header">
          <p className="service-page__eyebrow">DO PEDIDO AO SITE NO AR</p>
          <h1>Criação de sites, sistemas e aplicações web.</h1>
          <p className="service-page__intro">
            Trabalho a partir de Vespasiano, na Grande BH, com atendimento remoto em todo o Brasil.
            Faço sites institucionais, portfólios, sistemas sob medida, aplicações web e automações
            para empresas e profissionais.
          </p>
        </header>

        <div className="service-page__list">
          {services.map((service, index) => {
            const relatedProject = service.relatedProjectSlug
              ? getProject(service.relatedProjectSlug)
              : undefined
            return (
              <article className="service-page__item" id={service.slug} key={service.slug}>
                <div className="service-page__number">{String(index + 1).padStart(2, '0')}</div>
                <div className="service-page__body">
                  <h2>{service.title}</h2>
                  <p className="service-page__answer">{service.description}</p>
                  <div className="service-page__details">
                    <div>
                      <h3>Para quem é</h3>
                      <p>{service.idealFor}</p>
                    </div>
                    <div>
                      <h3>O que pode entrar no projeto</h3>
                      <ul>
                        {service.deliverables.map((deliverable) => (
                          <li key={deliverable}>{deliverable}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="service-page__links">
                    <Link
                      href={`/contato?servico=${service.slug}#orcamento`}
                      prefetch={false}
                      className="service-page__case"
                    >
                      Pedir orçamento de {service.title.toLowerCase()} ↗
                    </Link>
                    <Link
                      href={`/servicos/${service.slug}`}
                      data-curtain={service.title}
                      prefetch={false}
                      className="service-page__case"
                    >
                      Conhecer {service.title.toLowerCase()} ↗
                    </Link>
                    {relatedProject && (
                      <Link
                        href={`/trabalhos/${relatedProject.slug}`}
                        data-curtain={relatedProject.name}
                        prefetch={false}
                        className="service-page__case"
                      >
                        Ver projeto relacionado: {relatedProject.name} ↗
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        <section className="service-page__process" aria-labelledby="processo-title">
          <p className="service-page__eyebrow">COMO COMEÇAMOS</p>
          <h2 id="processo-title">O projeto começa pelo que precisa ser resolvido.</h2>
          <p>
            Primeiro eu entendo o objetivo, o público e o momento do negócio. Depois fecho o escopo,
            as etapas e o jeito de construir.
          </p>
          <p>
            <Link href="/guias" className="service-page__case" prefetch={false}>
              Guias de custos, SEO local e sistemas de gestão ↗
            </Link>
          </p>
          <Link href="/contato#orcamento" prefetch={false} className="link-arrow service-page__cta">
            Falar sobre um projeto ↗
          </Link>
        </section>
      </div>
    </section>
  )
}
