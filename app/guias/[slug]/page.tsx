import GuideArrow from '../GuideArrow'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'
import SplitWords from '@/components/materia/SplitWords'
import Picture from '@/components/materia/Picture'
import { guides, guidePath } from '@/lib/guides'
import { getProject } from '@/lib/projects'
import { getService } from '@/lib/services'
import { createPageMetadata } from '@/lib/seo'
import { siteName, siteUrl } from '@/lib/site'
import { guideTexts } from '../GuideText'

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }))
}

async function resolveGuide(params: Props['params']) {
  const { slug } = await params
  const guide = guides.find((g) => g.slug === slug)
  if (!guide) notFound()
  const project = getProject(guide.project)
  if (!project) throw new Error(`Projeto ausente no guia ${slug}`)
  return { guide, project }
}

export async function generateMetadata({ params }: Props) {
  const { guide, project } = await resolveGuide(params)
  return createPageMetadata({
    title: guide.title, description: guide.description, path: guidePath(guide),
    image: project.coverImage, ogType: 'article',
  })
}

export default async function GuidePage({ params }: Props) {
  const { guide, project } = await resolveGuide(params)
  const url = siteUrl + guidePath(guide)
  const Body = guideTexts[guide.slug]
  const author = { '@type': 'Organization', '@id': siteUrl + '#organization', name: siteName, url: siteUrl }
  return (
    <>
      <Breadcrumbs items={[
        { name: 'Início', href: '/' }, { name: 'Guias', href: '/guias' },
        { name: guide.topic, href: guidePath(guide) },
      ]} />
      <StructuredData data={{
        '@context': 'https://schema.org', '@type': 'Article', '@id': url + '#article',
        mainEntityOfPage: url, url, headline: guide.heading, description: guide.description,
        image: siteUrl + project.coverImage, inLanguage: 'pt-BR', author, publisher: author,
        datePublished: guide.date, dateModified: guide.date, articleSection: guide.topic,
      }} />
      <article className="m-shell guides">
        <header>
          <div className="m-section-head mono">
            <span>{guide.topic}</span><span>{siteName}</span>
            <time dateTime={guide.date}>{guide.date.split('-').reverse().join('/')}</time>
          </div>
          <SplitWords as="h1" className="m-display guides-title" text={guide.heading} accent={[guide.accent]} />
          <p className="guide-lead">{guide.summary}</p>
        </header>
        <div className="guide-grid">
          <div className="guide-body"><Body /></div>
          <aside aria-label="Projeto relacionado">
            <span className="m-label">Do portfólio</span>
            <Link prefetch={false} href={`/trabalhos/${project.slug}`} data-curtain={project.name}>
              <Picture src={project.coverImage} alt={project.coverImageAlt ?? project.name} sizes="(min-width: 900px) 26vw, 90vw" />
              <h2>{project.name} <GuideArrow /></h2>
            </Link>
            <p>{project.overview}</p>
          </aside>
        </div>
        <nav aria-label="Serviços relacionados ao guia" className="guide-next">
          {guide.services.map((slug) => {
            const service = getService(slug)
            if (!service) throw new Error(`Serviço ausente no guia ${slug}`)
            return <Link key={slug} prefetch={false} href={`/servicos/${slug}`}>{service.title} <GuideArrow /></Link>
          })}
          <Link prefetch={false} href="/guias">Ver todos os guias <GuideArrow /></Link>
          <Link prefetch={false} className="m-button m-button--solid" href={`/contato?servico=${guide.services[0]}#orcamento`}>Solicitar orçamento <GuideArrow /></Link>
        </nav>
      </article>
    </>
  )
}
