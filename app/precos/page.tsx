import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Breadcrumbs from '@/components/Breadcrumbs'
import StructuredData from '@/components/StructuredData'
import PricingPage from '@/components/sections/PricingPage'
import { formatPrice, getPlan, monthlyPlans, plans } from '@/lib/pricing'
import { createPageMetadata } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import './precos.css'

const path = '/precos'
const description =
  `Portfólio por ${formatPrice(getPlan('portfolio').price)}, site de até 5 páginas por ${formatPrice(getPlan('essencial').price)} ` +
  `e institucional com blog por ${formatPrice(getPlan('institucional').price)}. Veja o que vem em cada plano, o prazo e como pagar.`

export const metadata = createPageMetadata({
  title: `Quanto Custa um Site? Planos a Partir de ${formatPrice(plans[0].price)}`,
  description,
  path,
})

const provider = { '@id': `${siteUrl}#organization` }

export default function Precos() {
  return (
    <>
      <StructuredData
        data={{
          '@context': 'https://schema.org',
          '@type': 'OfferCatalog',
          '@id': `${siteUrl}${path}#tabela`,
          name: 'Preços de sites e portfólios',
          url: `${siteUrl}${path}`,
          description,
          inLanguage: 'pt-BR',
          itemListElement: [
            ...plans.map((plan) => ({
              '@type': 'Offer',
              name: plan.name,
              description: `${plan.scope}. ${plan.includes.join('; ')}.`,
              priceSpecification: {
                '@type': 'PriceSpecification',
                priceCurrency: 'BRL',
                ...(plan.startingAt ? { minPrice: plan.price } : { price: plan.price }),
              },
              itemOffered: { '@type': 'Service', name: `Plano ${plan.name}`, provider },
            })),
            ...monthlyPlans.map((item) => ({
              '@type': 'Offer',
              name: item.name,
              description: item.note,
              priceSpecification: {
                '@type': 'UnitPriceSpecification',
                priceCurrency: 'BRL',
                price: item.price,
                unitCode: 'MON',
              },
              itemOffered: { '@type': 'Service', name: item.name, provider },
            })),
          ],
        }}
      />
      <Header />
      <main id="main-content">
        <Breadcrumbs items={[{ name: 'Início', href: '/' }, { name: 'Preços', href: path }]} />
        <PricingPage />
      </main>
      <Footer />
    </>
  )
}
