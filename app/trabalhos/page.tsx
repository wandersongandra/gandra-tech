import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WorkIndex from '@/components/sections/WorkIndex'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'
import { createPageMetadata } from '@/lib/seo'
import { projects } from '@/lib/projects'
import { siteUrl } from '@/lib/site'

export const metadata = createPageMetadata({
  title: 'Trabalhos: Sites e Sistemas Publicados',
  description: 'Cases reais de sites institucionais, portfólios e sistemas feitos pela Gandra Tecnologia. Veja o contexto, as decisões e o endereço de cada projeto.',
  path: '/trabalhos',
})

export default function Trabalhos() {
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Portfólio de sites e sistemas desenvolvidos',
          url: `${siteUrl}/trabalhos`,
          inLanguage: 'pt-BR',
          hasPart: projects.map((project) => ({
            '@type': 'CreativeWork',
            name: project.name,
            url: `${siteUrl}/trabalhos/${project.slug}`,
            description: project.overview,
          })),
        }}
      />
      <Header />
      <main id="main-content">
        <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Trabalhos', href: '/trabalhos' }]} />
        <WorkIndex />
      </main>
      <Footer />
    </>
  )
}
