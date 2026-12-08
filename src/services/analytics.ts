import config from '../../site.config.ts'
import { consentStore } from '../stores/consent.store'

/**
 * Plano de eventos: briefing/estrategia.md, seção 9.
 * Nenhum parâmetro carrega dado pessoal (sem telefone, nome ou mensagem).
 */
export type CtaId =
  | 'whatsapp_mesa'
  | 'whatsapp_entrega'
  | 'whatsapp_festas'
  | 'maps_como_chegar'
  | 'instagram'
  | 'tel'
  | 'copiar_endereco'

export type CtaSecao =
  | 'faixa'
  | 'header'
  | 'hero'
  | 'servimos'
  | 'avaliacoes'
  | 'festas'
  | 'entrega'
  | 'como_chegar'
  | 'faq'
  | 'cta_final'
  | 'rodape'
  | 'barra_fixa'

export type Idioma = 'pt' | 'es' | 'en'

export interface AnalyticsEvents {
  cta_click: { cta_id: CtaId; secao: CtaSecao; idioma?: Idioma }
  lang_switch: { de: Idioma; para: Idioma }
  faq_open: { pergunta_id: string; idioma?: Idioma }
  review_link_click: { origem: 'google'; secao?: CtaSecao; idioma?: Idioma }
  banner_click: { tema: 'horario' | 'festas'; idioma?: Idioma }
}

export type AnalyticsEvent = keyof AnalyticsEvents

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

let loaded = false

/** Idioma da página a partir do atributo lang do documento (pt, es ou en). */
function idiomaAtual(): Idioma {
  const l = (document.documentElement.lang || 'pt').slice(0, 2).toLowerCase()
  return l === 'es' || l === 'en' ? l : 'pt'
}

/**
 * Injeta o GA4 somente com consentimento e ID configurado.
 * Consent Mode v2: nada é carregado antes do aceite (nenhuma requisição ao Google).
 * Ao carregar, o padrão é `denied` e logo em seguida atualizado para o que o
 * visitante aceitou (analytics apenas; anúncios sempre negados).
 */
export function loadAnalytics(): boolean {
  if (loaded || typeof window === 'undefined') return loaded
  if (!consentStore.state.granted || !config.ga4Id) return false
  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  window.gtag('consent', 'update', { analytics_storage: 'granted' })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtag/js?id=${config.ga4Id}`
  document.head.appendChild(s)
  window.gtag('js', new Date())
  window.gtag('config', config.ga4Id, { anonymize_ip: true })
  loaded = true
  return true
}

export function track<E extends AnalyticsEvent>(event: E, params: AnalyticsEvents[E]) {
  if (!loaded || typeof window === 'undefined' || !window.gtag) return
  const payload: Record<string, unknown> = { idioma: idiomaAtual(), ...params }
  if (event === 'lang_switch') delete payload.idioma
  window.gtag('event', event, { ...payload, transport_type: 'beacon' })
}

export function initAnalytics() {
  // Sem GA4 configurado não há o que carregar nem consentimento a ler.
  if (!consentStore.necessario) return
  consentStore.load()
  loadAnalytics()
  consentStore.onChange(() => loadAnalytics())
}
