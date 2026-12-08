// HTML pré-renderizado em dist/ (build com DATA_BUILD do estado A), lido sem navegador.
// Roda só no projeto "html" do playwright.config.ts, depois do build do webServer.
import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { JSDOM } from 'jsdom'
import config from '../../site.config.ts'
import { IDIOMAS, RAIZ, conteudo, naJanelaLocal } from '../support/dados'

const HOJE = '2026-12-08'
const BASE = config.siteUrl

function ler(prefixo: string, pagina = '') {
  const arquivo = resolve(RAIZ, 'dist', prefixo, pagina, 'index.html')
  return new JSDOM(readFileSync(arquivo, 'utf8')).window.document
}
const prefixoDe = (codigo: string) => (codigo === 'pt' ? '' : codigo)
const caminhoDe = (codigo: string) => (codigo === 'pt' ? '/' : `/${codigo}/`)

for (const idioma of IDIOMAS) {
  const s = conteudo(idioma.codigo)
  const msgs = s.contato.mensagensWhatsapp as Record<string, string>

  test.describe(`dist ${idioma.codigo}`, () => {
    test('home: lang, title, h1, metas, canonical, hreflang e conteúdo principal sem JavaScript', () => {
      const d = ler(prefixoDe(idioma.codigo))
      expect(d.documentElement.getAttribute('lang')).toBe(idioma.htmlLang)
      expect(d.title).toBe(s.seo.titulo)
      expect(d.querySelectorAll('h1')).toHaveLength(1)
      expect(d.querySelector('h1')!.textContent!.trim()).toBe(s.hero.titulo)
      expect(d.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(
        s.seo.descricao,
      )
      expect(d.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
        config.noindex ? 'noindex, nofollow' : undefined,
      )
      expect(d.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(
        `${BASE}${caminhoDe(idioma.codigo)}`,
      )
      const alt = Object.fromEntries(
        [...d.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => [
          l.getAttribute('hreflang'),
          l.getAttribute('href'),
        ]),
      )
      expect(alt).toEqual({
        'pt-BR': `${BASE}/`,
        es: `${BASE}/es/`,
        en: `${BASE}/en/`,
        'x-default': `${BASE}/`,
      })
      for (const id of [
        'inicio',
        'destaques',
        'avaliacoes',
        'eventos',
        'delivery',
        'horario',
        'faq',
        'contato',
      ])
        expect(d.getElementById(id), id).not.toBeNull()
      expect(d.getElementById('conteudo')).not.toBeNull()
      // FAQ do dia inteira no HTML (respostas legíveis sem JS).
      const texto = d.body.textContent!.replace(/\s+/g, ' ')
      for (const f of s.faq.filter((x) => naJanelaLocal(x, HOJE))) {
        expect(texto).toContain(f.pergunta)
        expect(texto).toContain(f.resposta.replace(/\s+/g, ' '))
      }
      // Faixa no estado A e CTA principal com a mensagem do idioma.
      expect(d.querySelector('aside a[href$="#eventos"]')).not.toBeNull()
      const wa = [...d.querySelectorAll('#inicio a[href^="https://wa.me/5548992210671?text="]')]
      expect(wa.length).toBeGreaterThan(0)
      expect(new URL(wa[0].getAttribute('href')!).searchParams.get('text')).toBe(msgs.whatsapp_mesa)
      // Menu mobile fechado no HTML.
      for (const det of d.querySelectorAll('header details'))
        expect(det.hasAttribute('open')).toBe(false)
    })

    test('JSON-LD válido: Restaurant sem aggregateRating, sem CEP, temporada e FAQPage do dia', () => {
      const d = ler(prefixoDe(idioma.codigo))
      const blocos = [...d.querySelectorAll('script[type="application/ld+json"]')].map(
        (sc) => JSON.parse(sc.textContent!) as Record<string, unknown>,
      )
      const tipos = blocos.map((b) => b['@type'])
      expect(tipos).toContain('Restaurant')
      expect(tipos).toContain('FAQPage')
      const r = blocos.find((b) => b['@type'] === 'Restaurant')!
      expect(r.inLanguage).toBe(idioma.htmlLang)
      expect(r.telephone).toBe('+55 48 99221-0671')
      const bruto = JSON.stringify(blocos)
      expect(bruto).not.toContain('aggregateRating')
      expect(bruto).not.toContain('postalCode')
      expect(bruto).not.toContain('priceRange')
      expect(r.openingHoursSpecification).toBeUndefined()
      const t = s.horariosEspeciais![0]
      expect(r.specialOpeningHoursSpecification).toEqual([
        {
          '@type': 'OpeningHoursSpecification',
          validFrom: t.inicio,
          validThrough: t.fim,
          opens: t.abre,
          closes: t.fecha,
        },
      ])
      const faq = blocos.find((b) => b['@type'] === 'FAQPage') as { mainEntity: { name: string }[] }
      expect(faq.mainEntity.map((q) => q.name)).toEqual(
        s.faq.filter((x) => naJanelaLocal(x, HOJE)).map((x) => x.pergunta),
      )
      // Nenhum "<" cru dentro dos scripts de dados.
      for (const sc of d.querySelectorAll('script[type="application/ld+json"]'))
        expect(sc.textContent).not.toContain('<')
    })

    test('privacidade: lang, h1, description própria, data e aviso de demonstração', () => {
      const d = ler(prefixoDe(idioma.codigo), 'privacidade')
      expect(d.documentElement.getAttribute('lang')).toBe(idioma.htmlLang)
      expect(d.querySelector('h1')!.textContent!.trim()).toBe(s.etichette.privacidadeTitulo)
      expect(d.querySelector('meta[name="description"]')!.getAttribute('content')).toBe(
        s.privacidade.descricao,
      )
      const texto = d.body.textContent!.replace(/\s+/g, ' ')
      if (s.privacidade.avisoDemonstracao && config.noindex)
        expect(texto).toContain(s.privacidade.avisoDemonstracao)
      const [a, m, dia] = s.privacidade.atualizadoEm.split('-').map(Number)
      const dataLonga = new Intl.DateTimeFormat(idioma.htmlLang, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(Date.UTC(a, m - 1, dia))
      expect(texto).toContain(s.etichette.privacidadeAtualizadaEm.replace('{data}', dataLonga))
      expect(d.querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe(
        `${BASE}${idioma.codigo === 'pt' ? '' : `/${idioma.codigo}`}/privacidade`,
      )
      expect(texto).not.toMatch(/\b\d{5}-?\d{3}\b/)
    })
  })
}
