// Layout e acessibilidade de operação: 320 px, skip link, movimento reduzido, cores forçadas e alvos de 44 px.
import { expect, test, type Page } from '@playwright/test'
import { IDIOMAS, PRIVACIDADE, abrir, barraVisivel, conteudo, rolarAte } from './apoio'

const PAGINAS = [...IDIOMAS, ...PRIVACIDADE]

test.describe('320 x 640 sem rolagem horizontal', () => {
  for (const p of PAGINAS)
    test(p.caminho, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await abrir(page, p.caminho)
      const m = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }))
      expect(m.scroll).toBeLessThanOrEqual(m.client)
    })
})

test.describe('link "pular para o conteúdo"', () => {
  for (const p of PAGINAS)
    test(p.caminho, async ({ page }) => {
      const e = conteudo(p.codigo).etichette
      await abrir(page, p.caminho)
      await page.keyboard.press('Tab')
      const skip = page.locator(':focus')
      await expect(skip).toHaveAttribute('href', '#conteudo')
      await expect(skip).toHaveText(e.pularConteudo)
      await expect(skip).toBeInViewport()
      await page.keyboard.press('Enter')
      await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('conteudo')
    })
})

/**
 * Animações de movimento em andamento durante 20 quadros (transform, posição, margem).
 * Devolve uma descrição de cada animação vista; vazio = nada se moveu.
 */
function amostrarMovimento(page: Page) {
  return page.evaluate(
    () =>
      new Promise<string[]>((fim) => {
        const vistas = new Set<string>()
        const MOV = /transform|translate|scale|rotate|top|left|right|bottom|margin/i
        let n = 0
        const passo = () => {
          for (const a of document.getAnimations()) {
            const ef = a.effect as KeyframeEffect | null
            const dur = Number(ef?.getTiming().duration ?? 0)
            const props = (ef?.getKeyframes() ?? []).flatMap((k) => Object.keys(k))
            const nome =
              (a as CSSTransition).transitionProperty ?? (a as CSSAnimation).animationName ?? ''
            if (
              a.playState === 'running' &&
              dur > 20 &&
              (props.some((p) => MOV.test(p)) || MOV.test(nome))
            )
              vistas.add(
                `${(ef?.target as Element | null)?.className ?? '?'}${ef?.pseudoElement ?? ''}: ${nome || props.join(',')} ${dur}ms`,
              )
          }
          if (++n < 20) requestAnimationFrame(passo)
          else fim([...vistas])
        }
        requestAnimationFrame(passo)
      }),
  )
}

/** Abre a página e amostra o movimento logo após a carga e durante a rolagem para depois do hero. */
async function movimentoAoCarregarERolar(page: Page, caminho: string) {
  await abrir(page, caminho)
  const aoCarregar = await amostrarMovimento(page)
  const durante = amostrarMovimento(page)
  await rolarAte(page, '#destaques')
  return [...aoCarregar, ...(await durante)]
}

test.describe('prefers-reduced-motion', () => {
  for (const idioma of IDIOMAS) {
    test(`${idioma.codigo}: controle sem preferência, a amostragem vê o movimento`, async ({
      page,
    }) => {
      // Sem este controle, "nenhum movimento" com reduce poderia ser só amostragem cega.
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      const vistas = await movimentoAoCarregarERolar(page, idioma.caminho)
      expect(vistas.length).toBeGreaterThan(0)
    })

    test(`${idioma.codigo}: com reduce, sem movimento ao carregar e ao mostrar a barra`, async ({
      page,
      isMobile,
    }) => {
      const e = conteudo(idioma.codigo).etichette
      await page.emulateMedia({ reducedMotion: 'reduce' })
      expect(await movimentoAoCarregarERolar(page, idioma.caminho)).toEqual([])
      expect(
        await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
      ).not.toBe('smooth')
      if (isMobile) await expect.poll(() => barraVisivel(page, e.barraAria)).toBe(true)
    })
  }
})

test.describe('forced-colors: botões com borda visível', () => {
  for (const idioma of IDIOMAS)
    test(idioma.codigo, async ({ page, isMobile }) => {
      const s = conteudo(idioma.codigo)
      await page.emulateMedia({ forcedColors: 'active' })
      await abrir(page, idioma.caminho)
      if (isMobile) {
        await rolarAte(page, '#destaques')
        await expect.poll(() => barraVisivel(page, s.etichette.barraAria)).toBe(true)
      }
      const r = await page.evaluate((maps) => {
        const alvos = [
          ...document.querySelectorAll<HTMLElement>('button'),
          ...document.querySelectorAll<HTMLElement>(
            `#inicio a[href*="wa.me"], #inicio a[href="${maps}"], #contato a[href*="wa.me"], #contato a[href="${maps}"], #eventos a[href*="wa.me"], #delivery a[href*="wa.me"], aside a[href*="wa.me"], aside a[href="${maps}"]`,
          ),
        ].filter(
          (el) =>
            el.getClientRects().length &&
            getComputedStyle(el).visibility !== 'hidden' &&
            el.closest('[aria-hidden="true"]') === null,
        )
        const semBorda = alvos
          .filter((el) => {
            const cs = getComputedStyle(el)
            return !['top', 'right', 'bottom', 'left'].some(
              (l) =>
                parseFloat(cs.getPropertyValue(`border-${l}-width`)) > 0 &&
                cs.getPropertyValue(`border-${l}-style`) !== 'none',
            )
          })
          .map((el) => el.outerHTML.slice(0, 100))
        const hero = alvos.filter((el) => el.closest('#inicio')).length
        const barra = alvos.filter((el) => el.closest('aside')).length
        return { hero, barra, semBorda }
      }, s.localizacao.mapsUrl)
      // Controle: os dois CTAs do hero (e os dois da barra no mobile) entraram na medição.
      expect(r.hero).toBeGreaterThanOrEqual(2)
      if (isMobile) expect(r.barra).toBeGreaterThanOrEqual(2)
      expect(r.semBorda).toEqual([])
    })
})

/**
 * Mede os alvos visíveis do seletor: altura mínima de 44 px (padrão do time) em todos; largura
 * de 44 px nos alvos compactos (seletor de idioma, ícones, Menu: ux 5.2 e 7) e de 24 px nos
 * demais (WCAG 2.5.8 AA). Largura de 44 px nos links de texto do menu desktop: pergunta aberta.
 */
function medirAlvos(page: Page, seletor: string) {
  return page.evaluate((sel) => {
    const alvos = [...document.querySelectorAll<HTMLElement>(sel)]
      .filter((el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden')
      .filter((el) => el.closest('[aria-hidden="true"]') === null)
      .filter((el) => el.getAttribute('href') !== '#conteudo')
    const pequenos = alvos
      .map((el) => {
        const r = el.getBoundingClientRect()
        const compacto = el.matches(
          'header a[hreflang], header summary, header button, header a[href*="wa.me"], header a[href="#inicio"]',
        )
        const larguraMin = compacto ? 44 : 24
        const ok = r.height >= 44 - 0.5 && r.width >= larguraMin - 0.5
        return ok
          ? null
          : `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`
      })
      .filter(Boolean)
    return { medidos: alvos.length, pequenos }
  }, seletor)
}

const ALVOS_GERAIS = [
  'header a',
  'header button',
  'header summary',
  '#inicio a',
  '#contato a',
  '#horario a',
  '#horario button',
  '#faq summary',
  'footer a',
].join(',')

test.describe('alvos de toque de 44 px', () => {
  for (const idioma of IDIOMAS)
    test(idioma.codigo, async ({ page, isMobile }) => {
      const e = conteudo(idioma.codigo).etichette
      await abrir(page, idioma.caminho)
      const geral = await medirAlvos(page, ALVOS_GERAIS)
      expect(geral.medidos).toBeGreaterThanOrEqual(10)
      expect(geral.pequenos).toEqual([])
      if (isMobile) {
        // Barra fixa visível.
        await rolarAte(page, '#destaques')
        await expect.poll(() => barraVisivel(page, e.barraAria)).toBe(true)
        const barra = await medirAlvos(page, 'aside a')
        expect(barra.medidos).toBeGreaterThanOrEqual(2)
        expect(barra.pequenos).toEqual([])
        // Menu mobile aberto (itens de 48 px na ux 5.2; aqui o mínimo do time, 44).
        await rolarAte(page, 'body')
        await page
          .getByRole('banner')
          .locator('summary, button[aria-expanded]')
          .filter({ hasText: e.menu })
          .click()
        const nav = page.getByRole('navigation', { name: e.menuAria })
        await expect(nav.getByRole('link').first()).toBeVisible()
        const menu = await medirAlvos(page, `nav[aria-label="${e.menuAria}"] a`)
        expect(menu.medidos).toBeGreaterThanOrEqual(5)
        expect(menu.pequenos).toEqual([])
      }
    })
})
