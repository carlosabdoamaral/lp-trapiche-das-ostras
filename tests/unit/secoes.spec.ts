// src/config/sections.ts (arquitetura, seção 14) contra a tabela 15, com a fixture examples[0].
// Regra: seção sem dados (ou fora da janela de datas) não renderiza e sai do menu.
import { describe, expect, it } from 'vitest'
import * as secoes from '../../src/config/sections'
import type { SiteContent } from '../../src/types/content'
import { DATAS_TABELA_15, exemplo } from '../support/dados'

interface Entrada {
  id: string
  navKey?: string
}
const api = secoes as unknown as {
  activeSections(s: SiteContent, hoje: string): Entrada[]
  navSections(s: SiteContent, hoje: string): Entrada[]
}
const ids = (s: SiteContent, hoje: string) => api.activeSections(s, hoje).map((x) => x.id)
const nav = (s: SiteContent, hoje: string) => api.navSections(s, hoje).map((x) => x.navKey)

const TODAS = [
  'inicio',
  'destaques',
  'avaliacoes',
  'eventos',
  'delivery',
  'horario',
  'faq',
  'contato',
]
const MENU = ['navPratos', 'navAvaliacoes', 'navFestas', 'navEntrega', 'navHorario', 'navPerguntas']

describe('seções por data (tabela 15)', () => {
  for (const { hoje, estado } of DATAS_TABELA_15) {
    it(`${hoje} (estado ${estado})`, () => {
      const s = exemplo()
      const comFestas = estado === 'A' || estado === 'B'
      expect(ids(s, hoje)).toEqual(comFestas ? TODAS : TODAS.filter((x) => x !== 'eventos'))
      expect(nav(s, hoje)).toEqual(comFestas ? MENU : MENU.filter((x) => x !== 'navFestas'))
    })
  }

  it('fronteira: 31/12 tem Festas, 01/01 não tem', () => {
    const s = exemplo()
    expect(ids(s, '2026-12-31')).toContain('eventos')
    expect(ids(s, '2027-01-01')).not.toContain('eventos')
  })

  it('menu tem os 6 itens no estado A e o hero e o CTA final ficam fora dele', () => {
    const entradas = api.navSections(exemplo(), '2026-12-08')
    expect(entradas).toHaveLength(6)
    expect(entradas.map((x) => x.id)).not.toContain('inicio')
    expect(entradas.map((x) => x.id)).not.toContain('contato')
  })
})

describe('seção sem dados não renderiza e sai do menu', () => {
  const hoje = '2026-12-08'

  it('sem whatsapp_entrega: sem Entrega', () => {
    const s = exemplo()
    delete (s.contato.mensagensWhatsapp as Record<string, string>).whatsapp_entrega
    expect(ids(s, hoje)).not.toContain('delivery')
    expect(nav(s, hoje)).not.toContain('navEntrega')
  })

  it('sem eventos ou sem whatsapp_festas: sem Festas', () => {
    const s = exemplo()
    delete (s as Partial<SiteContent>).eventos
    expect(ids(s, hoje)).not.toContain('eventos')
    const t = exemplo()
    delete (t.contato.mensagensWhatsapp as Record<string, string>).whatsapp_festas
    expect(ids(t, hoje)).not.toContain('eventos')
    expect(nav(t, hoje)).not.toContain('navFestas')
  })

  it('sem nota e com todas as citações referenciadas: sem Avaliações', () => {
    const s = exemplo()
    const referenciadas = new Set(s.servimos.grupos.map((g) => g.citacaoId).filter(Boolean))
    s.avaliacoes.notas = []
    s.avaliacoes.citacoes = s.avaliacoes.citacoes.filter((c) => referenciadas.has(c.id))
    expect(ids(s, hoje)).not.toContain('avaliacoes')
    expect(nav(s, hoje)).not.toContain('navAvaliacoes')
  })

  it('grupos só com título: sem O que servimos', () => {
    const s = exemplo()
    s.servimos.grupos = s.servimos.grupos.map((g) => ({ id: g.id, titulo: g.titulo }))
    expect(ids(s, hoje)).not.toContain('destaques')
    expect(nav(s, hoje)).not.toContain('navPratos')
  })

  it('nenhuma pergunta na janela: sem FAQ', () => {
    const s = exemplo()
    s.faq = s.faq.map((f) => ({ ...f, exibirDe: undefined, exibirAte: '2026-01-01' }))
    expect(ids(s, hoje)).not.toContain('faq')
    expect(nav(s, hoje)).not.toContain('navPerguntas')
  })

  it('hero, horário e CTA final aparecem sempre', () => {
    const s = exemplo()
    s.faq = []
    delete (s as Partial<SiteContent>).eventos
    s.avaliacoes.notas = []
    for (const { hoje: d } of DATAS_TABELA_15)
      expect(ids(s, d)).toEqual(expect.arrayContaining(['inicio', 'horario', 'contato']))
  })
})
