// Consentimento e eventos (arquitetura 16; ux: banner só com ga4Id).
// Produção (com ga4Id) é simulada trocando site.config.ts por mock, sem editar src/.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import configReal from '../../site.config.ts'
import { conteudo } from '../support/dados'

type Analytics = typeof import('../../src/services/analytics')
type Consent = typeof import('../../src/stores/consent.store')

async function carregar(ga4Id: string) {
  vi.resetModules()
  vi.doMock('../../site.config.ts', () => ({ default: { ...configReal, ga4Id } }))
  const analytics: Analytics = await import('../../src/services/analytics')
  const { consentStore }: Consent = await import('../../src/stores/consent.store')
  return { ...analytics, consentStore }
}

beforeEach(() => {
  localStorage.clear()
  document.head.querySelectorAll('script').forEach((s) => s.remove())
  delete window.gtag
  delete window.dataLayer
  document.documentElement.lang = 'pt-BR'
})
afterEach(() => {
  vi.doUnmock('../../site.config.ts')
  vi.resetModules()
})

describe('consentStore.necessario', () => {
  it('demonstração (ga4Id vazio): não há o que consentir', async () => {
    expect(configReal.ga4Id).toBe('')
    const { consentStore } = await carregar('')
    expect(consentStore.necessario).toBe(false)
  })

  it('com ga4Id: precisa de consentimento', async () => {
    const { consentStore } = await carregar('G-TESTE123')
    expect(consentStore.necessario).toBe(true)
  })

  it('padrão é recusado e não decidido; decisão persiste e é relida', async () => {
    let { consentStore } = await carregar('G-TESTE123')
    expect(consentStore.state.granted).toBe(false)
    expect(consentStore.state.decided).toBe(false)
    consentStore.accept()
    expect(JSON.parse(localStorage.getItem('consent.v1')!)).toEqual({ granted: true })
    ;({ consentStore } = await carregar('G-TESTE123'))
    consentStore.load()
    expect(consentStore.state).toMatchObject({ granted: true, decided: true })
  })
})

describe('carregamento do GA4', () => {
  it('sem ga4Id, nunca carrega, mesmo com consentimento', async () => {
    const { consentStore, loadAnalytics } = await carregar('')
    consentStore.accept()
    expect(loadAnalytics()).toBe(false)
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
  })

  it('com ga4Id e sem consentimento, não carrega', async () => {
    const { loadAnalytics } = await carregar('G-TESTE123')
    expect(loadAnalytics()).toBe(false)
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
  })

  it('com ga4Id e consentimento, carrega com consent default denied', async () => {
    const { consentStore, loadAnalytics } = await carregar('G-TESTE123')
    consentStore.accept()
    expect(loadAnalytics()).toBe(true)
    expect(
      document.querySelector('script[src*="googletagmanager"]')!.getAttribute('src'),
    ).toContain('id=G-TESTE123')
    const comandos = (window.dataLayer as IArguments[]).map((a) => Array.from(a))
    expect(comandos[0]).toEqual([
      'consent',
      'default',
      expect.objectContaining({ analytics_storage: 'denied', ad_storage: 'denied' }),
    ])
  })
})

describe('track: parâmetros dos eventos', () => {
  async function comGtag(lang = 'pt-BR') {
    const m = await carregar('G-TESTE123')
    m.consentStore.accept()
    m.loadAnalytics()
    const gtag = vi.fn()
    window.gtag = gtag
    document.documentElement.lang = lang
    return { ...m, gtag }
  }

  it('cta_click com cta_id, secao e idioma da página', async () => {
    for (const [lang, idioma] of [
      ['pt-BR', 'pt'],
      ['es', 'es'],
      ['en', 'en'],
    ] as const) {
      const { track, gtag } = await comGtag(lang)
      track('cta_click', { cta_id: 'whatsapp_mesa', secao: 'hero' })
      expect(gtag).toHaveBeenCalledWith('event', 'cta_click', {
        cta_id: 'whatsapp_mesa',
        secao: 'hero',
        idioma,
        transport_type: 'beacon',
      })
    }
  })

  it('copiar_endereco em como_chegar (seção 16) e maps_como_chegar na barra', async () => {
    const { track, gtag } = await comGtag('en')
    track('cta_click', { cta_id: 'copiar_endereco' as never, secao: 'como_chegar' })
    track('cta_click', { cta_id: 'maps_como_chegar', secao: 'barra_fixa' })
    expect(gtag).toHaveBeenNthCalledWith(1, 'event', 'cta_click', {
      cta_id: 'copiar_endereco',
      secao: 'como_chegar',
      idioma: 'en',
      transport_type: 'beacon',
    })
    expect(gtag).toHaveBeenNthCalledWith(2, 'event', 'cta_click', {
      cta_id: 'maps_como_chegar',
      secao: 'barra_fixa',
      idioma: 'en',
      transport_type: 'beacon',
    })
  })

  it('faq_open usa o id, banner_click o tema, lang_switch sem idioma extra', async () => {
    const { track, gtag } = await comGtag('es')
    track('faq_open', { pergunta_id: 'onde-fica' })
    track('banner_click', { tema: 'festas' })
    track('lang_switch', { de: 'es', para: 'en' })
    expect(gtag.mock.calls.map((c) => [c[1], c[2]])).toEqual([
      ['faq_open', { pergunta_id: 'onde-fica', idioma: 'es', transport_type: 'beacon' }],
      ['banner_click', { tema: 'festas', idioma: 'es', transport_type: 'beacon' }],
      ['lang_switch', { de: 'es', para: 'en', transport_type: 'beacon' }],
    ])
  })

  it('nenhum parâmetro carrega texto de conteúdo nem dado pessoal', async () => {
    const { track, gtag } = await comGtag()
    track('cta_click', { cta_id: 'whatsapp_festas', secao: 'festas' })
    const enviado = JSON.stringify(gtag.mock.calls)
    expect(enviado).not.toContain('5548992210671')
    expect(enviado).not.toContain('wa.me')
    expect(enviado).not.toContain('Trapiche')
  })

  it('sem consentimento, track não envia nada', async () => {
    const { track } = await carregar('G-TESTE123')
    const gtag = vi.fn()
    window.gtag = gtag
    track('cta_click', { cta_id: 'whatsapp_mesa', secao: 'hero' })
    expect(gtag).not.toHaveBeenCalled()
  })
})

describe('banner de cookies', () => {
  const e = conteudo('pt').etichette
  const global = { stubs: { RouterLink: { template: '<a><slot /></a>' } } }
  const botoes = (w: ReturnType<typeof mount>) => w.findAll('button').map((b) => b.text())

  async function montar(ga4Id: string) {
    await carregar(ga4Id)
    const { default: CookieBanner } = await import('../../src/components/ui/CookieBanner.vue')
    const { consentStore } = await import('../../src/stores/consent.store')
    consentStore.load()
    const w = mount(CookieBanner, { global, attachTo: document.body })
    await nextTick()
    return w
  }

  it('demonstração (ga4Id vazio): sem banner', async () => {
    const w = await montar('')
    expect(w.html()).not.toContain(e.cookieTexto)
    expect(w.findAll('button')).toHaveLength(0)
    w.unmount()
  })

  it('produção: Aceitar e Recusar com nomes do conteúdo; aceitar some e é lembrado', async () => {
    let w = await montar('G-TESTE123')
    expect(w.text()).toContain(e.cookieTexto)
    expect(botoes(w)).toEqual(expect.arrayContaining([e.cookieAceitar, e.cookieRecusar]))
    await w
      .findAll('button')
      .find((b) => b.text() === e.cookieAceitar)!
      .trigger('click')
    expect(w.findAll('button')).toHaveLength(0)
    expect(JSON.parse(localStorage.getItem('consent.v1')!)).toEqual({ granted: true })
    w.unmount()
    w = await montar('G-TESTE123')
    expect(w.findAll('button')).toHaveLength(0)
    w.unmount()
  })

  it('produção: recusar some, é lembrado e não carrega o GA4', async () => {
    let w = await montar('G-TESTE123')
    await w
      .findAll('button')
      .find((b) => b.text() === e.cookieRecusar)!
      .trigger('click')
    expect(w.findAll('button')).toHaveLength(0)
    expect(JSON.parse(localStorage.getItem('consent.v1')!)).toEqual({ granted: false })
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull()
    w.unmount()
    w = await montar('G-TESTE123')
    expect(w.findAll('button')).toHaveLength(0)
    w.unmount()
  })
})
