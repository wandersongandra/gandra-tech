/**
 * Dados globais do site: identidade, contato e redes.
 *
 * Redes sociais: preencha `url` para o link aparecer na seção Contato.
 * Entradas com `url` vazia são omitidas da renderização — melhor não
 * mostrar do que mostrar um link que não leva a lugar nenhum.
 */

export const siteName = 'Gandra Tecnologia'
export const brandName = 'Gandra Tech'
export const siteUrl = 'https://gandra.tech'
export const siteTitle = 'Sites e Sistemas Web em Vespasiano | Gandra Tech'
export const siteDescription =
  'Criação de sites, sistemas sob medida e automações em Vespasiano e Grande BH, com atendimento em todo o Brasil. Conheça os projetos e solicite um orçamento.'
// Atualizar somente quando o conteúdo público ou seus metadados mudarem.
// Não usar a data do build: um deploy sem alteração editorial não é modificação.
export const siteLastModified = '2026-12-28'

export const contactEmail = 'contato@gandra.tech'
export const contactSubject = 'Novo projeto - Gandra Tecnologia'
export const contactMailto = `mailto:${contactEmail}?subject=${encodeURIComponent(contactSubject)}`

/** DDI + DDD + número, sem símbolos; confirmado como canal comercial. */
export const whatsappNumber = '5531991419734'
const whatsappGreeting = 'Olá! Vim pelo site da Gandra Tech e gostaria de conversar sobre um projeto.'

/** Conversa no WhatsApp com a mensagem já escrita; vazio sem número comercial. */
export function whatsappLink(message: string): string {
  return whatsappNumber ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}` : ''
}

export const whatsappUrl = whatsappLink(whatsappGreeting)

/** Orientações práticas exibidas na página de contato. */
export const contactNotes = [
  'Conte o que precisa resolver.',
  'Traga referências, se tiver.',
  'Indique prioridades ou datas importantes.',
]

export type SocialLink = {
  label: string
  /** Handle/nome exibido na página /contato (ex: "@gandratech"). */
  handle: string
  url: string
}

export const socialLinks: SocialLink[] = [
  { label: 'Instagram', handle: '@gandratech', url: '' },
  { label: 'LinkedIn', handle: 'Gandra Tech', url: '' },
  { label: 'GitHub', handle: 'gandratech', url: '' },
  { label: 'Behance', handle: 'gandratech', url: '' },
]

/** Só os que já têm URL definida. */
export const activeSocialLinks = socialLinks.filter((l) => l.url.trim() !== '')
