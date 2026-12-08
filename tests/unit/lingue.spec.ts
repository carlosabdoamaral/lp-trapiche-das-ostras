import { describe, expect, it } from 'vitest'
import {
  LINGUA_PREDEFINITA,
  LINGUE,
  linguaDaPercorso,
  paginaDaPercorso,
  percorsoIn,
} from '../../src/config/lingue'

describe('lingue', () => {
  it('pt na raiz, es em /es/, en em /en/, nesta ordem', () => {
    expect(LINGUE.map((l) => [l.codice, l.prefisso, l.htmlLang, l.file])).toEqual([
      ['pt', '', 'pt-BR', 'site.json'],
      ['es', '/es', 'es', 'site.es.json'],
      ['en', '/en', 'en', 'site.en.json'],
    ])
    expect(LINGUA_PREDEFINITA).toBe('pt')
  })

  it('og:locale de cada idioma (D1)', () => {
    expect(Object.fromEntries(LINGUE.map((l) => [l.codice, l.ogLocale]))).toEqual({
      pt: 'pt_BR',
      es: 'es_LA',
      en: 'en_US',
    })
  })

  it('idioma a partir do caminho, com a fronteira da regex', () => {
    expect(linguaDaPercorso('/')).toBe('pt')
    expect(linguaDaPercorso('/privacidade')).toBe('pt')
    expect(linguaDaPercorso('/es/')).toBe('es')
    expect(linguaDaPercorso('/es')).toBe('es')
    expect(linguaDaPercorso('/es/privacidade')).toBe('es')
    expect(linguaDaPercorso('/en/')).toBe('en')
    expect(linguaDaPercorso('/en/privacidade')).toBe('en')
    // Caminhos que só começam com "es"/"en" não são idioma.
    expect(linguaDaPercorso('/estrela')).toBe('pt')
    expect(linguaDaPercorso('/entrega')).toBe('pt')
  })

  it('página sem o prefixo do idioma', () => {
    expect(paginaDaPercorso('/')).toBe('/')
    expect(paginaDaPercorso('/es/')).toBe('/')
    expect(paginaDaPercorso('/en')).toBe('/')
    expect(paginaDaPercorso('/en/privacidade')).toBe('/privacidade')
    expect(paginaDaPercorso('/privacidade')).toBe('/privacidade')
    expect(paginaDaPercorso('/estrela')).toBe('/estrela')
  })

  it('caminho de uma página em cada idioma', () => {
    expect(percorsoIn('/', 'pt')).toBe('/')
    expect(percorsoIn('/', 'es')).toBe('/es/')
    expect(percorsoIn('/', 'en')).toBe('/en/')
    expect(percorsoIn('/privacidade', 'pt')).toBe('/privacidade')
    expect(percorsoIn('/privacidade', 'es')).toBe('/es/privacidade')
    expect(percorsoIn('/privacidade', 'en')).toBe('/en/privacidade')
  })

  it('ida e volta: percorsoIn e linguaDaPercorso concordam', () => {
    for (const l of LINGUE)
      for (const p of ['/', '/privacidade']) {
        const caminho = percorsoIn(p, l.codice)
        expect(linguaDaPercorso(caminho)).toBe(l.codice)
        expect(paginaDaPercorso(caminho)).toBe(p)
      }
  })
})
