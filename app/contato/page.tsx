import Header from '@/components/Header'
import Footer from '@/components/Footer'
import ContactPage from '@/components/sections/ContactPage'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'

import { siteUrl } from '@/lib/site'
import { faqItems } from '@/lib/faq'
import { createPageMetadata } from '@/lib/seo'

export const metadata = createPageMetadata({
  title: 'Orçamento de Site, Sistema e Automação',
  description: 'Peça orçamento de site, sistema sob medida ou automação. A Gandra Tecnologia atende de Vespasiano, na Grande BH, e em todo o Brasil. Resposta em 1 dia útil.',
  path: '/contato',
})

export default function Contato() {
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          '@id': `${siteUrl}/contato#faq`,
          url: `${siteUrl}/contato`,
          mainEntity: faqItems.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: { '@type': 'Answer', text: item.answer },
          })),
        }}
      />
      <Header />
      <main id="main-content">
        <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Contato', href: '/contato' }]} />
        <ContactPage />
      </main>
      <Footer />
    </>
  )
}
