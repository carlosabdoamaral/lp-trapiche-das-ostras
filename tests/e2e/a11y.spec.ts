// axe (@axe-core/playwright) nas três homes e nas três páginas de privacidade, nos dois projetos.
// Todas as regras (sem filtro de tag): `region` é best-practice e moderate, então é conferida à parte.
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { IDIOMAS, PRIVACIDADE, abrir, barraVisivel, conteudo, rolarAte } from './apoio'

type Resultado = Awaited<ReturnType<AxeBuilder['analyze']>>

function resumo(r: Resultado, filtro: (v: Resultado['violations'][number]) => boolean) {
  return r.violations.filter(filtro).map((v) => ({
    id: v.id,
    impacto: v.impact,
    alvos: v.nodes.slice(0, 5).map((n) => n.target.join(' ')),
  }))
}

function conferir(r: Resultado) {
  expect(
    resumo(r, (v) => v.impact === 'serious' || v.impact === 'critical'),
    'serious/critical',
  ).toEqual([])
  expect(
    resumo(r, (v) => v.id === 'region' || v.id === 'color-contrast'),
    'region e color-contrast',
  ).toEqual([])
}

const axe = (page: Page) => new AxeBuilder({ page })

for (const p of [...IDIOMAS, ...PRIVACIDADE]) {
  test(`axe ${p.caminho}`, async ({ page }) => {
    await abrir(page, p.caminho)
    conferir(await axe(page).analyze())
  })
}

for (const idioma of IDIOMAS) {
  test(`axe ${idioma.caminho}: CTA do hero em foco e em hover`, async ({ page }) => {
    await abrir(page, idioma.caminho)
    const cta = page.locator('#inicio a[href^="https://wa.me/"]').first()
    await cta.focus()
    conferir(await axe(page).include('#inicio').withRules(['color-contrast']).analyze())
    await cta.hover()
    conferir(await axe(page).include('#inicio').withRules(['color-contrast']).analyze())
  })

  test(`axe ${idioma.caminho}: depois da rolagem (barra fixa no mobile)`, async ({
    page,
    isMobile,
  }) => {
    const e = conteudo(idioma.codigo).etichette
    await abrir(page, idioma.caminho)
    await rolarAte(page, '#destaques')
    if (isMobile) await expect.poll(() => barraVisivel(page, e.barraAria)).toBe(true)
    conferir(await axe(page).analyze())
  })
}
