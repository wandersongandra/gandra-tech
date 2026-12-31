import GuideArrow from './GuideArrow'
import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'
import SplitWords from '@/components/materia/SplitWords'
import Picture from '@/components/materia/Picture'
import { guides, guidePath } from '@/lib/guides'
import { getProject } from '@/lib/projects'
import { createPageMetadata } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

const title = 'Guias de Sites, SEO Local e Sistemas para Empresas'
const description = 'Veja como planejar os custos de um site, aparecer nas buscas da Grande BH e avaliar se vale a pena trocar planilhas por um sistema de gestão sob medida.'
export const metadata = createPageMetadata({ title, description, path: '/guias' })

export default function Guides() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Guias', href: '/guias' }]} />
      <StructuredData data={{
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: title,
        description,
        url: `${siteUrl}/guias`,
        inLanguage: 'pt-BR',
        hasPart: guides.map((g) => ({ '@type': 'Article', headline: g.heading, url: siteUrl + guidePath(g) })),
      }} />
      <section className="m-shell guides">
        <div className="m-section-head mono"><span>Guias</span><span>Gandra Tech</span><span>Vespasiano, MG</span></div>
        <SplitWords as="h1" className="m-display guides-title" text="Antes de pedir um orçamento." accent={['orçamento']} />
        <ol className="guides-index">
          {guides.map((guide, i) => {
            const project = getProject(guide.project)
            if (!project) throw new Error(`Projeto ausente no guia ${guide.slug}`)
            return (
              <li key={guide.slug}>
                <Link href={guidePath(guide)} prefetch={false} data-curtain={guide.topic}>
                  <span className="mono">{String(i + 1).padStart(2, '0')} / {guide.topic}</span>
                  <div>
                    <h2>{guide.heading}</h2>
                    <p>{guide.summary}</p>
                  </div>
                  <Picture src={project.coverImage} alt="" sizes="(min-width: 800px) 24vw, 90vw" priority={i === 0} />
                  <span className="guides-arrow" aria-hidden="true"><GuideArrow /></span>
                </Link>
              </li>
            )
          })}
        </ol>
      </section>
    </>
  )
}
