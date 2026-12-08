// Estados por data no navegador: HTML do build (estado A) corrigido no mounted pelo relógio do visitante.
import { expect, test } from '@playwright/test'
import { IDIOMAS, abrir, barraVisivel, conteudo, faqVisivel } from './apoio'

for (const idioma of IDIOMAS) {
  const s = conteudo(idioma.codigo)
  const e = s.etichette
  const faixa = (page: import('@playwright/test').Page) =>
    page.getByRole('complementary', { name: e.faixaAria })

  test.describe(`datas ${idioma.codigo}`, () => {
    test('02/01/2027 (estado C): sem Festas, faixa leva a #horario, FAQ sem festas', async ({
      page,
    }) => {
      await abrir(page, idioma.caminho, new Date('2027-01-02T12:00:00-03:00'))
      await expect(page.locator('#eventos')).toHaveCount(0)
      await expect(faixa(page).getByRole('link')).toHaveAttribute('href', /#horario$/)
      await expect(page.locator('#faq details')).toHaveCount(
        faqVisivel(idioma.codigo, '2027-01-02').length,
      )
      const nav = page.getByRole('navigation', { name: e.menuAria })
      await expect(nav.getByRole('link', { name: e.navFestas, includeHidden: true })).toHaveCount(0)
      await expect(page.locator('a[href$="#eventos"]')).toHaveCount(0)
    })

    test('31/12/2026 23h em São Paulo (02h UTC de 01/01): Festas ainda aparece', async ({
      page,
    }) => {
      await abrir(page, idioma.caminho, new Date('2027-01-01T02:00:00Z'))
      await expect(page.locator('#eventos')).toHaveCount(1)
    })

    test('24/01/2027 (estado D): sem faixa, sem temporada e sem rótulo do regular', async ({
      page,
    }) => {
      await abrir(page, idioma.caminho, new Date('2027-01-24T12:00:00-03:00'))
      await expect(faixa(page)).toHaveCount(0)
      await expect(page.locator('#eventos')).toHaveCount(0)
      const t = s.horariosEspeciais![0]
      await expect(page.locator('#horario')).not.toContainText(t.rotulo)
      if (!t.rotuloRegular.includes('{'))
        await expect(page.locator('#horario')).not.toContainText(t.rotuloRegular)
      await expect(page.locator('#faq details')).toHaveCount(
        faqVisivel(idioma.codigo, '2027-01-24').length,
      )
    })

    test('23/01/2027 23h em São Paulo: temporada e faixa ainda aparecem', async ({ page }) => {
      await abrir(page, idioma.caminho, new Date('2027-01-24T02:00:00Z'))
      await expect(faixa(page).getByRole('link')).toHaveAttribute('href', /#horario$/)
      await expect(page.locator('#horario')).toContainText(s.horariosEspeciais![0].rotulo)
    })

    test('sem JavaScript: estado do build (A), FAQ funciona, sem barra e sem "Copiar endereço"', async ({
      browser,
      baseURL,
    }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL })
      const page = await ctx.newPage()
      await page.goto(idioma.caminho)
      await expect(page.locator('html')).toHaveAttribute('lang', idioma.htmlLang)
      await expect(page.locator('h1')).toHaveText(s.hero.titulo)
      await expect(faixa(page).getByRole('link')).toHaveAttribute('href', /#eventos$/)
      await expect(page.locator('#eventos')).toHaveCount(1)
      const itens = page.locator('#faq details')
      await expect(itens).toHaveCount(faqVisivel(idioma.codigo).length)
      await itens.first().locator('summary').click()
      await expect(itens.first()).toHaveAttribute('open', '')
      await expect(
        page.locator('#horario').getByRole('button', { name: e.copiarEndereco }),
      ).toHaveCount(0)
      expect(await barraVisivel(page, e.barraAria)).toBe(false)
      // Menu mobile em details fechado por padrão no HTML.
      const menu = page.getByRole('banner').locator('details')
      if (await menu.count()) await expect(menu.first()).not.toHaveAttribute('open', '')
      // CTAs inline continuam no HTML.
      expect(await page.locator('#inicio a[href^="https://wa.me/"]').count()).toBeGreaterThan(0)
      await ctx.close()
    })
  })
}
