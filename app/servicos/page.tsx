import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'
import ServicesPage from '@/components/sections/ServicesPage'
import { services } from '@/lib/services'
import { createPageMetadata, createServiceJsonLd } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

export const metadata = createPageMetadata({
  title: 'Desenvolvimento Web e Automação para Empresas',
  description:
    'Compare sites institucionais, portfólios, sistemas sob medida, aplicações web e integrações por API. Veja projetos e escolha o serviço ideal para sua empresa.',
  path: '/servicos',
})

export default function Servicos() {
  return (
    <>
      <StructuredData
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Criação de sites, sistemas e automações',
            url: `${siteUrl}/servicos`,
            description:
              'Sites institucionais, portfólios, sistemas sob medida, aplicações web e automações para empresas e profissionais em Vespasiano, BH e todo o Brasil.',
            inLanguage: 'pt-BR',
            hasPart: services.map(createServiceJsonLd),
          },
        ]}
      />
      <Header />
      <main id="main-content">
        <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Serviços', href: '/servicos' }]} />
        <ServicesPage />
      </main>
      <Footer />
    </>
  )
}
