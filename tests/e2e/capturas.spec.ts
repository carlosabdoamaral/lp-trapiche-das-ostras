// Capturas de página inteira para revisão humana (não é asserção de pixel).
// Saída: entregaveis/screenshots/<idioma>-<projeto>.png e, no mobile, também 375 x 667.
import { expect, test, type Page } from '@playwright/test'
import { resolve } from 'node:path'
import { RAIZ } from '../support/dados'
import { IDIOMAS, PRIVACIDADE, abrir } from './apoio'

const PASTA = resolve(RAIZ, 'entregaveis/screenshots')

/** Fontes prontas e todas as imagens carregadas (inclusive as de carga sob demanda). */
async function prontaParaCaptura(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => {
    for (const img of document.querySelectorAll('img')) img.loading = 'eager'
  })
  await expect
    .poll(() =>
      page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)),
    )
    .toBe(true)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}

for (const idioma of IDIOMAS) {
  test(`captura ${idioma.codigo}`, async ({ page, isMobile }, info) => {
    await abrir(page, idioma.caminho)
    await prontaParaCaptura(page)
    await page.screenshot({
      path: `${PASTA}/${idioma.codigo}-${info.project.name}.png`,
      fullPage: true,
    })
    await page.screenshot({ path: `${PASTA}/${idioma.codigo}-${info.project.name}-dobra.png` })
    if (isMobile) {
      await page.setViewportSize({ width: 375, height: 667 })
      await prontaParaCaptura(page)
      await page.screenshot({ path: `${PASTA}/${idioma.codigo}-mobile-375.png`, fullPage: true })
      await page.screenshot({ path: `${PASTA}/${idioma.codigo}-mobile-375-dobra.png` })
    }
  })
}

for (const p of PRIVACIDADE) {
  test(`captura privacidade ${p.codigo}`, async ({ page }, info) => {
    await abrir(page, p.caminho)
    await prontaParaCaptura(page)
    await page.screenshot({
      path: `${PASTA}/privacidade-${p.codigo}-${info.project.name}.png`,
      fullPage: true,
    })
  })
}
