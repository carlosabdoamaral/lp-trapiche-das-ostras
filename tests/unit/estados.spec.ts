// Estados por data com relógio falso (arquitetura 15 e ux 8), renderizando as seções com o
// conteúdo real em pt. O e2e só vê o estado do build no HTML; aqui entram B, C e D.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import * as orariMod from '../../src/services/orari'
import * as secoesMod from '../../src/config/sections'
import { uiStore } from '../../src/stores/ui.store'
import { contentStore } from '../../src/stores/content.store'
import type { SiteContent } from '../../src/types/content'
import OrariSection from '../../src/components/sections/OrariSection.vue'
import HeroSection from '../../src/components/sections/HeroSection.vue'
import ContactSection from '../../src/components/sections/ContactSection.vue'
import FooterSection from '../../src/components/sections/FooterSection.vue'
import { conteudo } from '../support/dados'

const o = orariMod as unknown as {
  hojeNoFuso(d: Date): string
  preencherSazonal(t: string, s: SiteContent, l: string): string
  faixaAtual(s: SiteContent, hoje: string): { tema: string } | undefined
  faqVisiveis(s: SiteContent, hoje: string): { id: string }[]
}
const secoes = secoesMod as unknown as {
  activeSections(s: SiteContent, hoje: string): { id: string }[]
}
const ui = uiStore as unknown as { setHoje(h: string): void; state: { hoje: string } }

const global = {
  stubs: { RouterLink: { template: '<a><slot /></a>' } },
  mocks: { $route: { path: '/', hash: '' } },
}
const texto = (t: string) => t.replace(/\s+/g, ' ').trim()

/** Instante às 12h em São Paulo do dia pedido: o relógio falso decide o "hoje". */
const meioDia = (dia: string) => new Date(`${dia}T12:00:00-03:00`)

function noDia(dia: string) {
  vi.setSystemTime(meioDia(dia))
  const hoje = o.hojeNoFuso(new Date())
  ui.setHoje(hoje)
  return hoje
}

const pt = conteudo('pt')
const temporada = pt.horariosEspeciais![0]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  contentStore.setLingua('pt')
})
afterEach(() => {
  vi.useRealTimers()
})

describe('relógio falso decide o estado (fuso de São Paulo)', () => {
  it('festas some em 01/01/2027, mesmo às 23h de 31/12 em UTC-3', () => {
    vi.setSystemTime(new Date('2027-01-01T02:00:00Z')) // 31/12 23h em SP
    expect(secoes.activeSections(pt, o.hojeNoFuso(new Date())).map((x) => x.id)).toContain(
      'eventos',
    )
    vi.setSystemTime(new Date('2027-01-01T03:00:00Z')) // 01/01 0h em SP
    expect(secoes.activeSections(pt, o.hojeNoFuso(new Date())).map((x) => x.id)).not.toContain(
      'eventos',
    )
  })

  it('faixa da temporada some em 24/01/2027', () => {
    vi.setSystemTime(new Date('2027-01-24T02:00:00Z')) // 23/01 23h em SP
    expect(o.faixaAtual(pt, o.hojeNoFuso(new Date()))?.tema).toBe('horario')
    vi.setSystemTime(new Date('2027-01-24T03:00:00Z'))
    expect(o.faixaAtual(pt, o.hojeNoFuso(new Date()))).toBeUndefined()
  })

  it('FAQ visível do conteúdo real: com festas até 31/12, sem festas a partir de 01/01', () => {
    const ids = (dia: string) => o.faqVisiveis(pt, dia).map((f) => f.id)
    expect(ids('2026-12-31')).toContain('festas')
    expect(ids('2027-01-01')).not.toContain('festas')
  })
})

describe('Horário (OrariSection) por data, conteúdo real pt', () => {
  it('pt usa "Fora da temporada" como rótulo do horário regular', () => {
    expect(temporada.rotuloRegular).toBe('Fora da temporada')
  })

  const casos = [
    { dia: '2026-12-08', bloco: 'textoAntes', rotulo: true },
    { dia: '2026-12-19', bloco: 'textoDurante', rotulo: true },
    { dia: '2027-01-23', bloco: 'textoDurante', rotulo: true },
    { dia: '2027-01-24', bloco: null, rotulo: false },
  ] as const

  for (const c of casos) {
    it(`${c.dia}: bloco ${c.bloco ?? 'ausente'}, rótulo ${c.rotulo ? 'presente' : 'ausente'}`, async () => {
      noDia(c.dia)
      const w = mount(OrariSection, { global })
      await nextTick()
      const t = texto(w.text())
      const rotulo = o.preencherSazonal(temporada.rotuloRegular, pt, 'pt-BR')
      if (c.rotulo) expect(t).toContain(rotulo)
      else expect(t).not.toContain(rotulo)
      const antes = o.preencherSazonal(temporada.textoAntes, pt, 'pt-BR')
      const durante = o.preencherSazonal(temporada.textoDurante, pt, 'pt-BR')
      if (c.bloco === 'textoAntes') {
        expect(t).toContain(antes)
        expect(t).not.toContain(durante)
      } else if (c.bloco === 'textoDurante') {
        expect(t).toContain(durante)
        expect(t).not.toContain(antes)
      } else {
        expect(t).not.toContain(antes)
        expect(t).not.toContain(durante)
        expect(t).not.toContain(temporada.rotulo)
      }
      w.unmount()
    })
  }

  it('dia fechado aparece com horarioFechado em todos os estados', async () => {
    const fechado = pt.horarios.find((h) => 'fechado' in h && h.fechado)!
    const esperado = pt.etichette.horarioFechado.replace('{dias}', fechado.dias)
    for (const dia of ['2026-12-08', '2026-12-20', '2027-01-10', '2027-02-01']) {
      noDia(dia)
      const w = mount(OrariSection, { global })
      await nextTick()
      expect(texto(w.text())).toContain(esperado)
      w.unmount()
    }
  })

  it('nunca exibe coordenadas no texto', async () => {
    noDia('2026-12-08')
    const w = mount(OrariSection, { global })
    await nextTick()
    // O mapsUrl tem as coordenadas no endereço do link; o que não pode é texto visível.
    expect(w.text()).not.toContain(String(pt.localizacao.geo.lat))
    expect(w.text()).not.toContain(String(pt.localizacao.geo.lng))
    w.unmount()
  })
})

describe('Copiar endereço (OrariSection)', () => {
  const endereco = [
    pt.localizacao.endereco,
    pt.localizacao.bairro,
    pt.localizacao.cidade,
    pt.localizacao.uf,
  ].join(', ')
  const botaoCopiar = (w: ReturnType<typeof mount>) =>
    w.findAll('button').filter((b) => b.text().includes(pt.etichette.copiarEndereco))
  const anuncio = (w: ReturnType<typeof mount>) => texto(w.find('[aria-live="polite"]').text())
  /** jsdom não tem área de transferência nem contexto seguro: os dois vêm do teste. */
  function comClipboard(writeText: ReturnType<typeof vi.fn>) {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true })
  }
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'clipboard')
    Reflect.deleteProperty(window, 'isSecureContext')
  })

  it('sem a API de área de transferência, o botão não aparece', async () => {
    noDia('2026-12-08')
    const w = mount(OrariSection, { global })
    await nextTick()
    expect(botaoCopiar(w)).toHaveLength(0)
    w.unmount()
  })

  it('copia o endereço sem CEP e anuncia "copiado" em aria-live', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    comClipboard(writeText)
    noDia('2026-12-08')
    const w = mount(OrariSection, { global, attachTo: document.body })
    await nextTick()
    expect(botaoCopiar(w)).toHaveLength(1)
    expect(anuncio(w)).toBe('')
    await botaoCopiar(w)[0].trigger('click')
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(endereco))
    expect(endereco).not.toMatch(/\b\d{5}-?\d{3}\b/)
    await vi.waitFor(() => expect(anuncio(w)).toBe(pt.etichette.enderecoCopiado))
    w.unmount()
  })

  it('se a cópia falhar, nada é anunciado', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('negado'))
    comClipboard(writeText)
    noDia('2026-12-08')
    const w = mount(OrariSection, { global })
    await nextTick()
    await botaoCopiar(w)[0].trigger('click')
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled())
    await nextTick()
    expect(anuncio(w)).toBe('')
    w.unmount()
  })
})

describe('horarioCurto no hero e no CTA final não muda entre os estados A a D', () => {
  for (const [nome, Comp, campo] of [
    ['hero', HeroSection, () => pt.hero.horarioCurto],
    ['CTA final', ContactSection, () => pt.ctaFinal.horarioCurto],
  ] as const) {
    it(nome, async () => {
      const htmls: string[] = []
      for (const dia of ['2026-12-08', '2026-12-19', '2027-01-01', '2027-01-24']) {
        noDia(dia)
        const w = mount(Comp, { global })
        await nextTick()
        expect(texto(w.text())).toContain(campo())
        htmls.push(w.html())
        w.unmount()
      }
      expect(new Set(htmls).size).toBe(1)
    })
  }
})

describe('rodapé por data', () => {
  it('ano vem de hoje e a linha de temporada some em D', async () => {
    const durante = o.preencherSazonal(temporada.textoDurante, pt, 'pt-BR')
    noDia('2027-01-23')
    let w = mount(FooterSection, { global })
    await nextTick()
    expect(texto(w.text())).toContain('2027')
    expect(texto(w.text())).toContain(durante)
    w.unmount()
    noDia('2027-01-24')
    w = mount(FooterSection, { global })
    await nextTick()
    expect(texto(w.text())).not.toContain(durante)
    w.unmount()
  })
})
