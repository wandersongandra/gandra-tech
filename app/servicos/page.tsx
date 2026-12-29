import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'
import ServicesPage from '@/components/sections/ServicesPage'
import { services } from '@/lib/services'
import { createPageMetadata, createServiceJsonLd } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

export const metadata = createPageMetadata({
  title: 'Criação de Sites e Sistemas em Vespasiano',
  description:
    'Criação de sites, sistemas sob medida e automações com base em Vespasiano, na Grande BH, e atendimento em todo o Brasil. Veja os serviços e peça uma proposta.',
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
