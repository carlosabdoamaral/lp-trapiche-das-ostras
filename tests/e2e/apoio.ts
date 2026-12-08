// Apoio dos e2e: relógio fixo, coleta de erros e seletores por nome acessível vindos do conteúdo.
import { expect, type Page } from '@playwright/test'
import {
  DATA_BUILD,
  IDIOMAS,
  PREFIXO_WA,
  conteudo,
  naJanelaLocal,
  type Idioma,
} from '../support/dados'

export { IDIOMAS, PREFIXO_WA, conteudo, naJanelaLocal, type Idioma }

/** Mesmo instante do build (estado A): o `setHoje` do mounted não troca o estado. */
export const AGORA = new Date(DATA_BUILD)
export const HOJE = '2026-12-08'

export const PRIVACIDADE = IDIOMAS.map((i) => ({ ...i, caminho: `${i.caminho}privacidade` }))

/** Relógio fixo antes de navegar. setFixedTime mantém os timers (o "Endereço copiado" volta em 3 s). */
export async function abrir(page: Page, caminho: string, agora: Date = AGORA) {
  await page.clock.setFixedTime(agora)
  await page.goto(caminho)
  await expect(page.locator('h1')).toHaveCount(1)
  await hidratada(page)
}

/**
 * Espera a hidratação do Vue (app montado em #app) e um quadro para o re-render do mounted.
 * Sem isso, teclado e clique podem agir no HTML pré-renderizado antes dos handlers, e o Vue
 * pode trocar o nó focado ao hidratar (causa da instabilidade do teste do skip link).
 */
export async function hidratada(page: Page) {
  await page.waitForFunction(
    () =>
      !!(document.querySelector('#app') as (Element & { __vue_app__?: unknown }) | null)
        ?.__vue_app__,
  )
  await page.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  )
}

/** Erros de console, exceções e respostas 4xx/5xx do próprio site. */
export function coletarErros(page: Page) {
  const erros: string[] = []
  page.on('console', (m) => {
    if (m.type() === 'error') erros.push(`console: ${m.text()}`)
  })
  page.on('pageerror', (e) => erros.push(`pageerror: ${e.message}`))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(new URL(page.url() || 'http://localhost').origin))
      erros.push(`${r.status()} ${r.url()}`)
  })
  page.on('requestfailed', (r) => erros.push(`falhou: ${r.url()} ${r.failure()?.errorText}`))
  return erros
}

/** Texto da mensagem de um link wa.me, ou null se o link não for do número do Trapiche. */
export function mensagemWa(href: string | null) {
  if (!href?.startsWith(PREFIXO_WA)) return null
  return new URL(href).searchParams.get('text')
}

/** Barra fixa mobile: aside com aria-label = etichette.barraAria. */
export const barra = (page: Page, rotulo: string) => page.locator(`aside[aria-label="${rotulo}"]`)

/** Visível de fato: sem aria-hidden, com área dentro da janela e sem visibility/opacity zero. */
export async function barraVisivel(page: Page, rotulo: string) {
  return page.evaluate((r) => {
    const el = document.querySelector(`aside[aria-label="${r}"]`)
    if (!el || el.getAttribute('aria-hidden') === 'true') return false
    const cs = getComputedStyle(el)
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0)
      return false
    const b = el.getBoundingClientRect()
    return b.height > 0 && b.top >= 0 && b.bottom <= window.innerHeight + 1
  }, rotulo)
}

/** Rola até o elemento com o topo alinhado (sem animação: o teste não espera tempo). */
export async function rolarAte(page: Page, seletor: string) {
  await page.evaluate((s) => {
    const el = document.querySelector(s)!
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY, behavior: 'instant' })
  }, seletor)
}

/** Ids de FAQ visíveis na data (cópia independente da regra de janelas). */
export const faqVisivel = (codigo: Idioma['codigo'], hoje = HOJE) =>
  conteudo(codigo).faq.filter((f) => naJanelaLocal(f, hoje))
