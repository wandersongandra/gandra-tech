import { guides, guidePath } from './guides.ts'
import { projects } from './projects.ts'
import { services } from './services.ts'

export const siteCatalog = {
  services: services.map(({ slug, title, shortDescription }) => ({ slug, title, shortDescription })),
  projects: projects.map(({ slug, name, category, year, overview }) => ({ slug, name, category, year, overview })),
}

export const commercialRoutes = [
  '/',
  '/servicos',
  ...siteCatalog.services.map((service) => `/servicos/${service.slug}`),
  '/precos',
  '/trabalhos',
  ...siteCatalog.projects.map((project) => `/trabalhos/${project.slug}`),
  '/guias',
  ...guides.map(guidePath),
  '/contato',
]

export const navigationRoutes = [
  ...commercialRoutes,
  '/termos-de-uso',
  '/politica-de-privacidade',
  '/politica-de-cookies',
]
