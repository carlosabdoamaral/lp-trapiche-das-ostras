// src/services/orari.ts: assinaturas da arquitetura, seção 13 (contrato entre B4a, B5 e B6).
// Fixture: examples[0] do schema (tabela 15), não o conteúdo real.
import { describe, expect, it } from 'vitest'
import * as orariMod from '../../src/services/orari'
import type { SiteContent } from '../../src/types/content'
import { DATAS_TABELA_15, exemplo } from '../support/dados'

type Janela = { exibirDe?: string; exibirAte?: string }
interface Orari {
  FUSO_NEGOCIO: string
  hojeNoFuso(agora: Date): string
  diaSeguinte(data: string): string
  dentroDaJanela(j: Janela, hoje: string): boolean
  faseTemporada(e: { inicio: string; fim: string } | undefined, hoje: string): string
  temporadaVigente(s: SiteContent, hoje: string): unknown
  faixaAtual(s: SiteContent, hoje: string): { tema: string; texto: string } | undefined
  faqVisiveis(s: SiteContent, hoje: string): { id: string }[]
  festasVisiveis(s: SiteContent, hoje: string): boolean
  preencherSazonal(texto: string, s: SiteContent, htmlLang: string): string
  formatarHora(hhmm: string, htmlLang: string): string
  formatarDataCurta(data: string, htmlLang: string): string
  formatarDataLonga(data: string, htmlLang: string): string
  formatarMesAno(mes: string, htmlLang: string): string
}
const o = orariMod as unknown as Orari

describe('orari: fuso do negócio', () => {
  it('FUSO_NEGOCIO é America/Sao_Paulo', () => {
    expect(o.FUSO_NEGOCIO).toBe('America/Sao_Paulo')
  })

  it('hojeNoFuso usa o dia de São Paulo, não o UTC', () => {
    // Fronteiras obrigatórias da seção 15.
    expect(o.hojeNoFuso(new Date('2027-01-01T02:00:00Z'))).toBe('2026-12-31')
    expect(o.hojeNoFuso(new Date('2027-01-24T02:00:00Z'))).toBe('2027-01-23')
    expect(o.hojeNoFuso(new Date('2027-01-24T03:00:00Z'))).toBe('2027-01-24')
    expect(o.hojeNoFuso(new Date('2026-12-08T02:00:00Z'))).toBe('2026-12-07')
    expect(o.hojeNoFuso(new Date('2026-12-08T12:00:00-03:00'))).toBe('2026-12-08')
  })

  it('diaSeguinte vira mês, ano e bissexto', () => {
    expect(o.diaSeguinte('2027-01-23')).toBe('2027-01-24')
    expect(o.diaSeguinte('2026-12-31')).toBe('2027-01-01')
    expect(o.diaSeguinte('2028-02-28')).toBe('2028-02-29')
    expect(o.diaSeguinte('2027-02-28')).toBe('2027-03-01')
  })
})

describe('orari: janelas e fases (datas inclusivas)', () => {
  it('dentroDaJanela', () => {
    const j = { exibirDe: '2026-12-19', exibirAte: '2026-12-31' }
    expect(o.dentroDaJanela(j, '2026-12-18')).toBe(false)
    expect(o.dentroDaJanela(j, '2026-12-19')).toBe(true)
    expect(o.dentroDaJanela(j, '2026-12-31')).toBe(true)
    expect(o.dentroDaJanela(j, '2027-01-01')).toBe(false)
    expect(o.dentroDaJanela({}, '2030-01-01')).toBe(true)
    expect(o.dentroDaJanela({ exibirAte: '2026-12-18' }, '2026-12-18')).toBe(true)
    expect(o.dentroDaJanela({ exibirDe: '2027-01-24' }, '2027-01-23')).toBe(false)
  })

  it('faseTemporada antes, durante e depois', () => {
    const t = { inicio: '2026-12-19', fim: '2027-01-23' }
    expect(o.faseTemporada(t, '2026-12-08')).toBe('antes')
    expect(o.faseTemporada(t, '2026-12-18')).toBe('antes')
    expect(o.faseTemporada(t, '2026-12-19')).toBe('durante')
    expect(o.faseTemporada(t, '2027-01-23')).toBe('durante')
    expect(o.faseTemporada(t, '2027-01-24')).toBe('depois')
    expect(o.faseTemporada(undefined, '2026-12-08')).toBe('depois')
  })

  it('temporadaVigente existe de A a C e some em D', () => {
    const s = exemplo()
    for (const { hoje, estado } of DATAS_TABELA_15) {
      const t = o.temporadaVigente(s, hoje)
      if (estado === 'D') expect(t).toBeUndefined()
      else expect(t).toEqual(s.horariosEspeciais![0])
    }
    expect(o.temporadaVigente({ ...s, horariosEspeciais: undefined }, '2026-12-20')).toBeUndefined()
  })

  it('faixaAtual segue a tabela 15', () => {
    const s = exemplo()
    const f = s.faixa
    const esperado: Record<string, unknown> = {
      '2026-12-08': f[0],
      '2026-12-18': f[0],
      '2026-12-19': f[1],
      '2026-12-31': f[1],
      '2027-01-01': f[2],
      '2027-01-23': f[2],
      '2027-01-24': undefined,
    }
    for (const [hoje, item] of Object.entries(esperado)) expect(o.faixaAtual(s, hoje)).toEqual(item)
    expect(o.faixaAtual({ ...s, faixa: [] }, '2026-12-08')).toBeUndefined()
  })

  it('faqVisiveis segue a tabela 15 (ids e ordem)', () => {
    const s = exemplo()
    const ids = (hoje: string) => o.faqVisiveis(s, hoje).map((f) => f.id)
    const comFestas = ['horario', 'reserva', 'preco', 'onde-fica', 'entrega', 'festas']
    const semFestas = ['horario', 'reserva', 'preco', 'onde-fica', 'entrega']
    expect(ids('2026-12-08')).toEqual(comFestas)
    expect(ids('2026-12-19')).toEqual(comFestas)
    expect(ids('2026-12-31')).toEqual(comFestas)
    expect(ids('2027-01-01')).toEqual(semFestas)
    expect(ids('2027-01-23')).toEqual(semFestas)
    expect(ids('2027-01-24')).toEqual(semFestas)
    // Itens com o mesmo id trocam de versão na fronteira (janelas complementares).
    const reserva = (hoje: string) => o.faqVisiveis(s, hoje).filter((f) => f.id === 'reserva')
    expect(reserva('2026-12-31')).toEqual([s.faq[2]])
    expect(reserva('2027-01-01')).toEqual([s.faq[3]])
    const horario = (hoje: string) => o.faqVisiveis(s, hoje).filter((f) => f.id === 'horario')
    expect(horario('2027-01-23')).toEqual([s.faq[0]])
    expect(horario('2027-01-24')).toEqual([s.faq[1]])
  })

  it('festasVisiveis: eventos + whatsapp_festas + janela', () => {
    const s = exemplo()
    for (const { hoje, estado } of DATAS_TABELA_15)
      expect(o.festasVisiveis(s, hoje)).toBe(estado === 'A' || estado === 'B')
    const semEventos = { ...s, eventos: undefined }
    expect(o.festasVisiveis(semEventos, '2026-12-08')).toBe(false)
    const semMensagem = exemplo()
    delete (semMensagem.contato.mensagensWhatsapp as Record<string, string>).whatsapp_festas
    expect(o.festasVisiveis(semMensagem, '2026-12-08')).toBe(false)
  })
})

describe('orari: formatos por idioma (D17)', () => {
  it('formatarHora: 11h30 e 22h em pt-BR; 24h em es e en', () => {
    expect(o.formatarHora('11:30', 'pt-BR')).toBe('11h30')
    expect(o.formatarHora('22:00', 'pt-BR')).toBe('22h')
    expect(o.formatarHora('11:30', 'es')).toBe('11:30')
    expect(o.formatarHora('22:00', 'es')).toBe('22:00')
    expect(o.formatarHora('11:30', 'en')).toBe('11:30')
    expect(o.formatarHora('22:00', 'en')).toBe('22:00')
  })

  it('formatarDataCurta: dd/mm em pt e es, "Dec 19" em en, sem virar o dia por UTC', () => {
    expect(o.formatarDataCurta('2026-12-19', 'pt-BR')).toBe('19/12')
    expect(o.formatarDataCurta('2026-12-19', 'es')).toBe('19/12')
    expect(o.formatarDataCurta('2026-12-19', 'en')).toBe('Dec 19')
    expect(o.formatarDataCurta('2027-01-01', 'pt-BR')).toBe('01/01')
    expect(o.formatarDataCurta('2027-01-23', 'en')).toBe('Jan 23')
  })

  it('formatarDataLonga', () => {
    expect(o.formatarDataLonga('2026-12-08', 'pt-BR')).toBe('8 de dezembro de 2026')
    expect(o.formatarDataLonga('2026-12-08', 'es')).toBe('8 de diciembre de 2026')
    expect(o.formatarDataLonga('2026-12-08', 'en')).toBe('December 8, 2026')
    expect(o.formatarDataLonga('2027-01-01', 'pt-BR')).toBe('1 de janeiro de 2027')
  })

  it('formatarMesAno com mês abreviado, sem recuar para o mês anterior', () => {
    for (const lang of ['pt-BR', 'es', 'en']) {
      const esperado = (a: number, m: number) =>
        new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
          Date.UTC(a, m - 1, 1),
        )
      expect(o.formatarMesAno('2023-04', lang)).toBe(esperado(2023, 4))
      expect(o.formatarMesAno('2026-01', lang)).toBe(esperado(2026, 1))
      expect(o.formatarMesAno('2026-01', lang)).toContain('2026')
    }
  })

  it('preencherSazonal com {inicio}, {fim}, {depois}, {abre}, {fecha} no idioma', () => {
    const s = exemplo()
    const modelo = '{inicio}|{fim}|{depois}|{abre}|{fecha}'
    expect(o.preencherSazonal(modelo, s, 'pt-BR')).toBe('19/12|23/01|24/01|11h30|22h')
    expect(o.preencherSazonal(modelo, s, 'es')).toBe('19/12|23/01|24/01|11:30|22:00')
    expect(o.preencherSazonal(modelo, s, 'en')).toBe('Dec 19|Jan 23|Jan 24|11:30|22:00')
    expect(o.preencherSazonal(s.horariosEspeciais![0].textoAntes, s, 'pt-BR')).toBe(
      'De 19/12 a 23/01, das 11h30 às 22h.',
    )
  })
})
