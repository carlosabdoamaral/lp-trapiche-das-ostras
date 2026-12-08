// src/services/seo.ts (seo-geo, B5): JSON-LD e head por idioma e por data (D24).
import { describe, expect, it } from 'vitest'
import config from '../../site.config.ts'
import {
  buildHead,
  buildJsonLd,
  faqNaData,
  hojeNoFuso,
  naJanela,
  serializeJsonLd,
} from '../../src/services/seo'
import * as orari from '../../src/services/orari'
import { conteudo, exemplo } from '../support/dados'

type Obj = Record<string, unknown>
interface Head {
  title: string
  htmlAttrs: { lang: string }
  link: { rel: string; hreflang?: string; href: string }[]
  meta: { name?: string; property?: string; content: string }[]
  script: { type: string; innerHTML: string }[]
}
const head = (...args: Parameters<typeof buildHead>) => buildHead(...args) as unknown as Head
const meta = (h: Head, chave: string) =>
  h.meta.filter((m) => m.name === chave || m.property === chave).map((m) => m.content)

const pt = conteudo('pt')
const BASE = config.siteUrl

describe('hojeNoFuso, naJanela e faqNaData', () => {
  it('hojeNoFuso em São Paulo nas fronteiras da seção 15', () => {
    expect(hojeNoFuso(new Date('2027-01-01T02:00:00Z'))).toBe('2026-12-31')
    expect(hojeNoFuso(new Date('2027-01-24T02:00:00Z'))).toBe('2027-01-23')
    expect(hojeNoFuso(new Date('2027-01-24T03:00:00Z'))).toBe('2027-01-24')
  })

  it('naJanela é inclusiva nas duas pontas', () => {
    const j = { exibirDe: '2027-01-01', exibirAte: '2027-01-23' }
    expect(naJanela(j, '2026-12-31')).toBe(false)
    expect(naJanela(j, '2027-01-01')).toBe(true)
    expect(naJanela(j, '2027-01-23')).toBe(true)
    expect(naJanela(j, '2027-01-24')).toBe(false)
    expect(naJanela({}, '2099-01-01')).toBe(true)
  })

  it('faqNaData mantém a ordem e troca versões de mesmo id na fronteira', () => {
    const s = exemplo()
    expect(faqNaData(s.faq, '2026-12-20').map((f) => f.id)).toEqual([
      'horario',
      'reserva',
      'preco',
      'onde-fica',
      'entrega',
      'festas',
    ])
    expect(faqNaData(s.faq, '2027-02-01').map((f) => f.id)).toEqual([
      'horario',
      'reserva',
      'preco',
      'onde-fica',
      'entrega',
    ])
    expect(faqNaData(s.faq, '2027-01-23')[0]).toBe(s.faq[0])
    expect(faqNaData(s.faq, '2027-01-24')[0]).toBe(s.faq[1])
  })
})

describe('buildJsonLd', () => {
  const negocio = (s = pt, lingua: 'pt' | 'es' | 'en' = 'pt', hoje = '2026-12-08') =>
    buildJsonLd(s, lingua, hoje)[0] as Obj
  const faqPage = (s = pt, hoje = '2026-12-08') =>
    buildJsonLd(s, 'pt', hoje).find((g) => g['@type'] === 'FAQPage') as
      | { mainEntity: { name: string; acceptedAnswer: { text: string } }[]; inLanguage: string }
      | undefined

  it('Restaurant com endereço no Brasil, telefone, geo, culinária e mapa', () => {
    const b = negocio()
    expect(b['@type']).toBe('Restaurant')
    expect(b.name).toBe(pt.empresa.nome)
    expect(b.telephone).toBe('+55 48 99221-0671')
    expect((b.address as Obj).addressCountry).toBe('BR')
    expect((b.address as Obj).addressLocality).toBe(pt.localizacao.cidade)
    expect((b.address as Obj).addressRegion).toBe('SC')
    expect(b.geo).toEqual({
      '@type': 'GeoCoordinates',
      latitude: pt.localizacao.geo.lat,
      longitude: pt.localizacao.geo.lng,
    })
    expect(b.servesCuisine).toEqual(pt.culinaria)
    expect(b.hasMap).toBe(pt.localizacao.mapsUrl)
    expect(b.sameAs).toContain(pt.contato.instagram)
  })

  it('sem aggregateRating (mesmo com notas no conteúdo), sem CEP, sem priceRange, sem email', () => {
    expect(pt.avaliacoes.notas.length).toBeGreaterThan(0)
    for (const hoje of ['2026-12-08', '2027-02-01']) {
      const txt = JSON.stringify(buildJsonLd(pt, 'pt', hoje))
      expect(txt).not.toContain('aggregateRating')
      expect(txt).not.toContain('"review"')
      expect(txt).not.toContain('postalCode')
      expect(txt).not.toMatch(/\b\d{5}-?\d{3}\b/)
      expect(txt).not.toContain('priceRange')
      expect(txt).not.toContain('"email"')
    }
  })

  it('sem openingHoursSpecification regular em nenhuma data', () => {
    for (const hoje of ['2026-12-08', '2026-12-20', '2027-01-23', '2027-02-01'])
      expect(negocio(pt, 'pt', hoje).openingHoursSpecification).toBeUndefined()
  })

  it('specialOpeningHoursSpecification só da temporada e só até 2027-01-23', () => {
    const t = pt.horariosEspeciais![0]
    const esperado = [
      {
        '@type': 'OpeningHoursSpecification',
        validFrom: t.inicio,
        validThrough: t.fim,
        opens: t.abre,
        closes: t.fecha,
      },
    ]
    expect(negocio(pt, 'pt', '2026-12-08').specialOpeningHoursSpecification).toEqual(esperado)
    expect(negocio(pt, 'pt', '2026-12-20').specialOpeningHoursSpecification).toEqual(esperado)
    expect(negocio(pt, 'pt', '2027-01-23').specialOpeningHoursSpecification).toEqual(esperado)
    expect(negocio(pt, 'pt', '2027-01-24').specialOpeningHoursSpecification).toBeUndefined()
    expect(negocio(pt, 'pt', '2027-02-01').specialOpeningHoursSpecification).toBeUndefined()
  })

  it('FAQPage com 6 perguntas em 2026-12-20 e 5 em 2027-02-01 (conteúdo real e exemplo)', () => {
    for (const s of [pt, exemplo()]) {
      expect(faqPage(s, '2026-12-20')!.mainEntity).toHaveLength(6)
      expect(faqPage(s, '2027-02-01')!.mainEntity).toHaveLength(5)
    }
    const visiveis = faqNaData(pt.faq, '2026-12-20')
    expect(faqPage(pt, '2026-12-20')!.mainEntity.map((q) => q.name)).toEqual(
      visiveis.map((f) => f.pergunta),
    )
    expect(faqPage(pt, '2026-12-20')!.mainEntity[0].acceptedAnswer.text).toBe(visiveis[0].resposta)
  })

  it('sem perguntas visíveis, sem FAQPage', () => {
    const s = {
      ...pt,
      faq: pt.faq.map((f) => ({ ...f, exibirDe: undefined, exibirAte: '2020-01-01' })),
    }
    expect(faqPage(s)).toBeUndefined()
  })

  it('inLanguage e url de cada idioma', () => {
    for (const [lingua, lang, caminho] of [
      ['pt', 'pt-BR', '/'],
      ['es', 'es', '/es/'],
      ['en', 'en', '/en/'],
    ] as const) {
      const g = buildJsonLd(pt, lingua, '2026-12-08')
      expect(g[0].inLanguage).toBe(lang)
      expect(g[0].url).toBe(`${BASE}${caminho}`)
      expect(g.find((x) => x['@type'] === 'FAQPage')!.inLanguage).toBe(lang)
    }
  })

  it('texto com </script> não sai cru no JSON-LD serializado', () => {
    const s = structuredClone(pt)
    s.empresa.descricao = 'Ostras </script><script>alert(1)</script>'
    const txt = buildJsonLd(s, 'pt', '2026-12-08').map(serializeJsonLd).join('')
    expect(txt).not.toContain('<')
    expect(JSON.parse(serializeJsonLd(buildJsonLd(s, 'pt', '2026-12-08')[0])).description).toBe(
      s.empresa.descricao,
    )
  })
})

describe('buildHead', () => {
  it('lang, canonical, hreflang (3 + x-default) e og:locale com alternates', () => {
    for (const [lingua, lang, loc, caminho] of [
      ['pt', 'pt-BR', 'pt_BR', '/'],
      ['es', 'es', 'es_LA', '/es/'],
      ['en', 'en', 'en_US', '/en/'],
    ] as const) {
      const h = head(pt, '/', undefined, lingua, undefined, '2026-12-08')
      expect(h.htmlAttrs.lang).toBe(lang)
      expect(h.link.find((l) => l.rel === 'canonical')!.href).toBe(`${BASE}${caminho}`)
      const alt = Object.fromEntries(
        h.link.filter((l) => l.rel === 'alternate').map((l) => [l.hreflang, l.href]),
      )
      expect(alt).toEqual({
        'pt-BR': `${BASE}/`,
        es: `${BASE}/es/`,
        en: `${BASE}/en/`,
        'x-default': `${BASE}/`,
      })
      expect(meta(h, 'og:locale')).toEqual([loc])
      expect(meta(h, 'og:locale:alternate').sort()).toEqual(
        ['pt_BR', 'es_LA', 'en_US'].filter((x) => x !== loc).sort(),
      )
      expect(meta(h, 'og:url')).toEqual([`${BASE}${caminho}`])
    }
  })

  it('privacidade: description, og e twitter usam privacidade.descricao; hreflang da própria página', () => {
    const h = head(pt, '/privacidade', 'Privacidade', 'es', undefined, '2026-12-08')
    expect(meta(h, 'description')).toEqual([pt.privacidade.descricao])
    expect(meta(h, 'og:description')).toEqual([pt.privacidade.descricao])
    expect(meta(h, 'twitter:description')).toEqual([pt.privacidade.descricao])
    expect(h.link.find((l) => l.rel === 'canonical')!.href).toBe(`${BASE}/es/privacidade`)
    expect(h.link.find((l) => l.hreflang === 'x-default')!.href).toBe(`${BASE}/privacidade`)
    const home = head(pt, '/', undefined, 'pt', undefined, '2026-12-08')
    expect(meta(home, 'description')).toEqual([pt.seo.descricao])
  })

  it('noindex da demonstração vira meta robots', () => {
    const h = head(pt, '/', undefined, 'pt', undefined, '2026-12-08')
    expect(meta(h, 'robots')).toEqual(config.noindex ? ['noindex, nofollow'] : [])
    expect(config.noindex).toBe(true)
  })

  it('6º parâmetro hoje controla FAQPage e temporada no head', () => {
    const scripts = (hoje: string) =>
      head(pt, '/', undefined, 'pt', undefined, hoje).script.map(
        (x) => JSON.parse(x.innerHTML) as Obj,
      )
    const dez = scripts('2026-12-20')
    const fev = scripts('2027-02-01')
    const qtd = (g: Obj[]) =>
      (g.find((x) => x['@type'] === 'FAQPage')!.mainEntity as unknown[]).length
    expect(qtd(dez)).toBe(6)
    expect(qtd(fev)).toBe(5)
    expect(dez[0].specialOpeningHoursSpecification).toBeDefined()
    expect(fev[0].specialOpeningHoursSpecification).toBeUndefined()
    for (const x of head(pt, '/', undefined, 'pt', undefined, '2026-12-20').script) {
      expect(x.type).toBe('application/ld+json')
      expect(x.innerHTML).not.toContain('<')
    }
  })
})

// D15/D24: página, JSON-LD e llms.txt nunca se contradizem. seo.ts tem cópias próprias de
// hojeNoFuso, naJanela e faqNaData; este bloco garante que concordam com orari.ts.
describe('seo.ts concorda com orari.ts', () => {
  const datas = ['2026-12-08', '2026-12-19', '2026-12-31', '2027-01-01', '2027-01-23', '2027-01-24']
  const instantes = [
    '2027-01-01T02:00:00Z',
    '2027-01-01T03:00:00Z',
    '2027-01-24T02:00:00Z',
    '2027-01-24T03:00:00Z',
    '2026-12-08T12:00:00-03:00',
  ]

  it('hojeNoFuso igual nos instantes de fronteira', () => {
    for (const i of instantes)
      expect(hojeNoFuso(new Date(i)), i).toBe(orari.hojeNoFuso(new Date(i)))
  })

  for (const [nome, s] of [
    ['conteúdo real pt', pt],
    ['conteúdo real es', conteudo('es')],
    ['conteúdo real en', conteudo('en')],
    ['examples[0]', exemplo()],
  ] as const)
    it(`${nome}: FAQ e temporada iguais nas 6 datas da tabela 15`, () => {
      for (const d of datas) {
        expect(faqNaData(s.faq, d), d).toEqual(orari.faqVisiveis(s, d))
        const ld = buildJsonLd(s, 'pt', d)[0] as Obj
        expect(!!ld.specialOpeningHoursSpecification, d).toBe(!!orari.temporadaVigente(s, d))
      }
    })
})
