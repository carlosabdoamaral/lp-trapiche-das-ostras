import type { ResolvableMeta, UseHeadInput } from '@unhead/vue'
import config from '../../site.config.ts'
import { faqVisiveis, hojeNoFuso, temporadaVigente } from './orari'
import type { SiteContent } from '../types/content'
import {
  LINGUE,
  LINGUA_PREDEFINITA,
  PAGINA_PRIVACIDADE,
  paginaDaPercorso,
  percorsoIn,
  type Lingua,
} from '../config/lingue'

/** Dimensões de public/img/og-trapiche.jpg (scripts/gerar-og.py). */
const OG_LARGURA = 1200
const OG_ALTURA = 630

/** "Hoje" do build: __DATA_BUILD__ (Vite), ou DATA_BUILD (Node), ou o relógio. */
export function hojeDoBuild(): string {
  const bruto =
    typeof __DATA_BUILD__ === 'string'
      ? __DATA_BUILD__
      : typeof process !== 'undefined'
        ? process.env.DATA_BUILD
        : undefined
  return hojeNoFuso(bruto ? new Date(bruto) : new Date())
}

/** Base pública do site, sem barra final. */
export function baseUrl() {
  return config.customDomain ? `https://${config.customDomain}` : config.siteUrl
}

export function canonicalUrl(path = '/') {
  return `${baseUrl()}${path}`
}

/** URL absoluta: aceita caminho iniciado em "/" (relativo à base do site) ou URL completa. */
export function absoluteUrl(valor: string) {
  if (/^https?:\/\//i.test(valor)) return valor
  return `${baseUrl()}${valor.startsWith('/') ? '' : '/'}${valor}`
}

/** Serializa JSON-LD sem deixar texto do conteúdo fechar a tag script ("<" vira <). */
export function serializeJsonLd(g: unknown) {
  return JSON.stringify(g).replace(/</g, '\\u003c')
}

/**
 * JSON-LD do restaurante + FAQPage, a partir do conteúdo do idioma.
 * - Sem aggregateRating: as notas vêm do Google e do Tripadvisor, não do próprio site (D10).
 * - Sem CEP e sem priceRange: o dono não confirmou CEP e o site não publica preço.
 * - Sem openingHoursSpecification regular: o horário regular só tem abertura (11:30), sem hora
 *   de fechar; opens sem closes fica incompleto. Segunda fechada fica só em texto (página,
 *   FAQ, llms.txt). Só a temporada é declarada.
 * - geo só aqui: coordenadas nunca aparecem no site (portão 2).
 */
export function buildJsonLd(
  s: SiteContent,
  lingua: Lingua = LINGUA_PREDEFINITA,
  hoje: string = hojeDoBuild(),
) {
  const l = s.localizacao
  const info = LINGUE.find((x) => x.codice === lingua)!
  const url = canonicalUrl(percorsoIn('/', lingua))
  const business: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': s.schemaType,
    name: s.empresa.nome,
    description: s.empresa.descricao,
    url,
    inLanguage: info.htmlLang,
    address: {
      '@type': 'PostalAddress',
      // schema.org não tem propriedade de bairro: ele segue o logradouro, como no site.
      streetAddress: [l.endereco, l.bairro].filter(Boolean).join(', '),
      addressLocality: l.cidade,
      ...(l.uf ? { addressRegion: l.uf } : {}),
      addressCountry: 'BR',
    },
  }
  if (s.empresa.fundacao) business.foundingDate = String(s.empresa.fundacao)
  if (s.culinaria?.length) business.servesCuisine = s.culinaria
  if (l.geo) business.geo = { '@type': 'GeoCoordinates', latitude: l.geo.lat, longitude: l.geo.lng }
  if (l.mapsUrl) business.hasMap = l.mapsUrl
  const temporada = temporadaVigente(s, hoje)
  if (temporada) {
    business.specialOpeningHoursSpecification = [
      {
        '@type': 'OpeningHoursSpecification',
        validFrom: temporada.inicio,
        validThrough: temporada.fim,
        opens: temporada.abre,
        closes: temporada.fecha,
      },
    ]
  }
  if (s.seo.imagemOg) business.image = absoluteUrl(s.seo.imagemOg)
  // Telefone (+DDI) e Instagram (URL completa) já chegam no formato do schema.
  business.telephone = s.contato.telefone
  business.sameAs = [
    s.contato.instagram,
    ...s.avaliacoes.notas.filter((n) => /tripadvisor\./i.test(n.url)).map((n) => n.url),
  ]

  const graph: Record<string, unknown>[] = [business]
  // Só perguntas visíveis na data. Itens com o mesmo id têm janelas complementares (D16).
  const faq = faqVisiveis(s, hoje)
  if (faq.length) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: info.htmlLang,
      mainEntity: faq.map((f) => ({
        '@type': 'Question',
        name: f.pergunta,
        acceptedAnswer: { '@type': 'Answer', text: f.resposta },
      })),
    })
  }
  return graph
}

/** Descrição da página: privacidade usa a própria (D24); as demais, a do SEO da home. */
export function descricaoDaPagina(s: SiteContent, pagina: string) {
  return paginaDaPercorso(pagina) === PAGINA_PRIVACIDADE ? s.privacidade.descricao : s.seo.descricao
}

/** Objeto para useHead (@unhead/vue). */
export function buildHead(
  s: SiteContent,
  paginaPedida = '/',
  title = s.seo.titulo,
  lingua: Lingua = LINGUA_PREDEFINITA,
  lingue: Lingua[] = LINGUE.map((l) => l.codice),
  hoje: string = hojeDoBuild(),
): UseHeadInput {
  // '/privacidade' e '/privacidade/' são a mesma página; a URL pública tem barra final.
  const pagina = paginaDaPercorso(paginaPedida)
  const url = canonicalUrl(percorsoIn(pagina, lingua))
  const info = LINGUE.find((l) => l.codice === lingua)!
  const descricao = descricaoDaPagina(s, pagina)
  const meta: ResolvableMeta[] = [
    { name: 'description', content: descricao },
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: s.empresa.nome },
    { property: 'og:title', content: title },
    { property: 'og:description', content: descricao },
    { property: 'og:url', content: url },
    { property: 'og:locale', content: info.ogLocale },
    ...LINGUE.filter((l) => l.codice !== lingua && lingue.includes(l.codice)).map((l) => ({
      property: 'og:locale:alternate',
      content: l.ogLocale,
    })),
    { name: 'twitter:card', content: s.seo.imagemOg ? 'summary_large_image' : 'summary' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: descricao },
  ]
  if (config.noindex) meta.push({ name: 'robots', content: 'noindex, nofollow' })
  if (s.seo.imagemOg) {
    // A imagem OG é a foto do hero com o logo: o alt do hero a descreve.
    meta.push(
      { property: 'og:image', content: absoluteUrl(s.seo.imagemOg) },
      { property: 'og:image:width', content: String(OG_LARGURA) },
      { property: 'og:image:height', content: String(OG_ALTURA) },
      { property: 'og:image:alt', content: s.hero.foto.alt },
      { name: 'twitter:image', content: absoluteUrl(s.seo.imagemOg) },
      { name: 'twitter:image:alt', content: s.hero.foto.alt },
    )
  }
  return {
    title,
    htmlAttrs: { lang: info.htmlLang },
    link: [
      { rel: 'canonical' as const, href: url },
      // hreflang (htmlLang) para os idiomas com conteúdo próprio, mais x-default (raiz, pt-BR).
      ...LINGUE.filter((l) => lingue.includes(l.codice)).map((l) => ({
        rel: 'alternate' as const,
        hreflang: l.htmlLang,
        href: canonicalUrl(percorsoIn(pagina, l.codice)),
      })),
      {
        rel: 'alternate' as const,
        hreflang: 'x-default',
        href: canonicalUrl(percorsoIn(pagina, LINGUA_PREDEFINITA)),
      },
    ],
    meta,
    // Restaurant e FAQPage só na home: é nela que o horário e as perguntas aparecem.
    script:
      pagina === '/'
        ? buildJsonLd(s, lingua, hoje).map((g) => ({
            type: 'application/ld+json',
            innerHTML: serializeJsonLd(g),
          }))
        : [],
  }
}
