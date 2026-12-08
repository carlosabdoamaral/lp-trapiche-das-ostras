// Jornadas da home por idioma (pt, es, en) nos projetos mobile-360 e desktop, no estado A (build de 08/12).
import { expect, test } from '@playwright/test'
import config from '../../site.config.ts'
import {
  IDIOMAS,
  PREFIXO_WA,
  abrir,
  barra,
  barraVisivel,
  coletarErros,
  conteudo,
  faqVisivel,
  mensagemWa,
  rolarAte,
} from './apoio'

for (const idioma of IDIOMAS) {
  const s = conteudo(idioma.codigo)
  const e = s.etichette
  const msgs = s.contato.mensagensWhatsapp as Record<string, string>
  const mapsUrl = s.localizacao.mapsUrl

  test.describe(`home ${idioma.codigo}`, () => {
    test('carrega sem erro, com lang, title, h1, canonical e âncoras internas existentes', async ({
      page,
    }) => {
      const erros = coletarErros(page)
      await abrir(page, idioma.caminho)
      await expect(page.locator('html')).toHaveAttribute('lang', idioma.htmlLang)
      await expect(page).toHaveTitle(s.seo.titulo)
      await expect(page.locator('h1')).toHaveText(s.hero.titulo)
      const caminho = idioma.caminho.replace(/^\.\//, '/')
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${config.siteUrl}${caminho}`,
      )
      // Toda âncora interna aponta para um id que existe (nenhum link quebrado para seção sumida).
      const quebradas = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
          .map((a) => a.getAttribute('href')!.slice(1))
          .filter((id) => id && !document.getElementById(decodeURIComponent(id))),
      )
      expect(quebradas).toEqual([])
      // Links internos para outras páginas respondem 200 (sem 404).
      const internos = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLAnchorElement>('a[href]')]
          .map((a) => a.href.split('#')[0])
          .filter((h) => h.startsWith(location.origin)),
      )
      for (const url of [...new Set(internos)]) {
        const r = await page.request.get(url)
        expect(r.status(), url).toBe(200)
      }
      expect(erros).toEqual([])
    })

    test('CTA WhatsApp do hero na primeira dobra, com o número e a mensagem do idioma', async ({
      page,
    }, info) => {
      await abrir(page, idioma.caminho)
      const wa = page.locator(`#inicio a[href^="https://wa.me/"]`).first()
      await expect(wa).toBeVisible()
      await expect(wa).toBeInViewport({ ratio: 1 })
      expect(mensagemWa(await wa.getAttribute('href'))).toBe(msgs.whatsapp_mesa)
      await expect(wa).toHaveAttribute('target', '_blank')
      await expect(wa).toHaveAttribute('rel', /noopener/)
      const rota = page.locator(`#inicio a[href="${mapsUrl}"]`).first()
      await expect(rota).toBeVisible()
      const caixa = (await rota.boundingBox())!
      if (info.project.name === 'mobile-360') {
        // Arquitetura 18: em 360 x 640 o "Como chegar" do hero termina até 500 px.
        expect(caixa.y + caixa.height).toBeLessThanOrEqual(500)
      } else {
        expect(caixa.y + caixa.height).toBeLessThanOrEqual(page.viewportSize()!.height)
      }
    })

    test('cada CTA leva ao destino certo: wa.me com a mensagem da seção ou mapsUrl', async ({
      page,
    }) => {
      await abrir(page, idioma.caminho)
      const links = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLAnchorElement>(
            'a[href*="wa.me"], a[href*="google.com/maps"]',
          ),
        ].map((a) => ({
          href: a.getAttribute('href')!,
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel') ?? '',
          secao:
            a.closest('section[id]')?.id ??
            (a.closest('header')
              ? 'header'
              : a.closest('aside')
                ? 'aside'
                : a.closest('footer')
                  ? 'footer'
                  : 'outro'),
        })),
      )
      expect(links.length).toBeGreaterThan(0)
      const validas = Object.values(msgs)
      for (const l of links) {
        expect(l.target, l.href).toBe('_blank')
        expect(l.rel, l.href).toContain('noopener')
        if (l.href.includes('wa.me')) {
          expect(l.href.startsWith(PREFIXO_WA), l.href).toBe(true)
          expect(validas, l.href).toContain(mensagemWa(l.href))
        } else {
          expect(l.href).toBe(mapsUrl)
        }
      }
      const mensagensDa = (secao: string) =>
        links
          .filter((l) => l.secao === secao && l.href.includes('wa.me'))
          .map((l) => mensagemWa(l.href))
      expect(mensagensDa('header')).toEqual([msgs.whatsapp_mesa])
      expect(new Set(mensagensDa('inicio'))).toEqual(new Set([msgs.whatsapp_mesa]))
      expect(new Set(mensagensDa('contato'))).toEqual(new Set([msgs.whatsapp_mesa]))
      expect(new Set(mensagensDa('eventos'))).toEqual(new Set([msgs.whatsapp_festas]))
      expect(new Set(mensagensDa('delivery'))).toEqual(new Set([msgs.whatsapp_entrega]))
      for (const secao of ['inicio', 'horario', 'contato'])
        expect(
          links.some((l) => l.secao === secao && l.href === mapsUrl),
          secao,
        ).toBe(true)
      // Nunca o link da bio (wa.me/message/...).
      expect(links.some((l) => l.href.includes('wa.me/message'))).toBe(false)
    })

    test('faixa do estado A leva a #eventos, com o texto preenchido', async ({ page }) => {
      await abrir(page, idioma.caminho)
      const link = page.getByRole('complementary', { name: e.faixaAria }).getByRole('link')
      await expect(link).toHaveAttribute('href', /#eventos$/)
      await expect(link).not.toHaveText(/[{}]/)
      await link.click()
      await expect(page).toHaveURL(/#eventos$/)
      await expect(page.locator('#eventos')).toBeInViewport()
    })

    test('FAQ: perguntas visíveis do dia; abre com clique e com teclado; ação com destino certo', async ({
      page,
    }) => {
      await abrir(page, idioma.caminho)
      const vis = faqVisivel(idioma.codigo)
      const itens = page.locator('#faq details')
      await expect(itens).toHaveCount(vis.length)
      for (const [i, f] of vis.entries())
        await expect(itens.nth(i).locator('summary')).toHaveText(f.pergunta)
      await expect(itens.first()).not.toHaveAttribute('open', '')
      await itens.first().locator('summary').click()
      await expect(itens.first()).toHaveAttribute('open', '')
      await expect(itens.first().getByText(vis[0].resposta)).toBeVisible()
      await itens.nth(1).locator('summary').focus()
      await page.keyboard.press('Enter')
      await expect(itens.nth(1)).toHaveAttribute('open', '')
      await page.keyboard.press('Space')
      await expect(itens.nth(1)).not.toHaveAttribute('open', '')
      // Ação de cada pergunta (acao.cta) com o destino do próprio id.
      for (const [i, f] of vis.entries()) {
        if (!f.acao) continue
        const item = itens.nth(i)
        if ((await item.getAttribute('open')) === null) await item.locator('summary').click()
        const a = item.getByRole('link', {
          name: new RegExp(`^${f.acao.texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
        })
        const href = await a.getAttribute('href')
        if (f.acao.cta === 'maps_como_chegar') expect(href).toBe(mapsUrl)
        else expect(mensagemWa(href)).toBe(msgs[f.acao.cta])
      }
    })

    test('FAQ fechada: o conteúdo da resposta não recebe foco', async ({ page }) => {
      await abrir(page, idioma.caminho)
      const itens = page.locator('#faq details')
      await expect(itens.first()).not.toHaveAttribute('open', '')
      await itens.first().locator('summary').focus()
      await page.keyboard.press('Tab')
      const foco = await page.evaluate(() => {
        const a = document.activeElement!
        const d = a.closest('details')
        const todos = [...document.querySelectorAll('#faq details')]
        return { tag: a.tagName, indice: d ? todos.indexOf(d) : -1 }
      })
      expect(foco).toEqual({ tag: 'SUMMARY', indice: 1 })
    })

    test('Copiar endereço copia o endereço sem CEP e anuncia "copiado"', async ({
      page,
      context,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await abrir(page, idioma.caminho)
      const l = s.localizacao
      const botao = page
        .locator('#horario')
        .getByRole('button', { name: e.copiarEndereco, exact: true })
      await expect(botao).toBeVisible()
      await botao.click()
      // O nome acessível do botão troca para "copiado" e o anúncio sai em aria-live.
      const copiadoBtn = page
        .locator('#horario')
        .getByRole('button', { name: e.enderecoCopiado, exact: true })
      await expect(copiadoBtn).toBeVisible()
      await expect(page.locator('#horario [aria-live="polite"]')).toHaveText(e.enderecoCopiado)
      const copiado = await page.evaluate(() => navigator.clipboard.readText())
      expect(copiado).toBe([l.endereco, l.bairro, l.cidade, l.uf].join(', '))
      expect(copiado).not.toMatch(/\b\d{5}-?\d{3}\b/)
      // Volta ao rótulo original depois de cerca de 3 s (timers reais; só a data é fixa).
      await expect(botao).toBeVisible()
    })

    test('seletor de idioma no cabeçalho leva à rota equivalente e mantém a âncora', async ({
      page,
    }) => {
      for (const destino of IDIOMAS.filter((d) => d.codigo !== idioma.codigo)) {
        await abrir(page, `${idioma.caminho}#horario`)
        const seletor = page.getByRole('banner').getByRole('navigation', { name: e.idiomaAria })
        await expect(seletor.locator(`a[hreflang="${idioma.htmlLang}"]`)).toHaveAttribute(
          'aria-current',
          'page',
        )
        await seletor.locator(`a[hreflang="${destino.htmlLang}"]`).click()
        const sufixo = destino.codigo === 'pt' ? '/' : `/${destino.codigo}/`
        await expect(page).toHaveURL(new RegExp(`${sufixo.replace(/\//g, '\\/')}#horario$`))
        await expect(page.locator('html')).toHaveAttribute('lang', destino.htmlLang)
        await expect(page.locator('h1')).toHaveText(conteudo(destino.codigo).hero.titulo)
      }
    })

    test('rodapé repete o seletor com os nomes completos', async ({ page }) => {
      await abrir(page, idioma.caminho)
      const rodape = page.getByRole('contentinfo')
      for (const [lang, nome] of [
        ['pt-BR', 'Português'],
        ['es', 'Español'],
        ['en', 'English'],
      ])
        await expect(rodape.locator(`a[hreflang="${lang}"]`)).toHaveText(nome)
    })

    test('menu com os 6 itens do estado A; item leva à seção e põe o foco no h2', async ({
      page,
    }) => {
      await abrir(page, idioma.caminho)
      const nav = page.getByRole('navigation', { name: e.menuAria })
      const links = nav.getByRole('link')
      if (!(await links.first().isVisible())) {
        await page
          .getByRole('banner')
          .locator('summary, button[aria-expanded]')
          .filter({ hasText: e.menu })
          .click()
      }
      await expect(links).toHaveText([
        e.navPratos,
        e.navAvaliacoes,
        e.navFestas,
        e.navEntrega,
        e.navHorario,
        e.navPerguntas,
      ])
      await links.filter({ hasText: e.navHorario }).click()
      await expect(page).toHaveURL(/#horario$/)
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.activeElement?.tagName +
              '@' +
              document.activeElement?.closest('section')?.id,
          ),
        )
        .toBe('H2@horario')
    })

    test('barra fixa: no mobile aparece depois do hero, não cobre conteúdo e some no CTA final; no desktop nunca', async ({
      page,
      isMobile,
    }) => {
      await abrir(page, idioma.caminho)
      expect(await barraVisivel(page, e.barraAria)).toBe(false)
      await rolarAte(page, '#destaques')
      if (isMobile) {
        await expect.poll(() => barraVisivel(page, e.barraAria)).toBe(true)
        const b = barra(page, e.barraAria)
        const hrefs = await b
          .getByRole('link')
          .evaluateAll((as) => as.map((a) => a.getAttribute('href')))
        expect(hrefs).toHaveLength(2)
        expect(mensagemWa(hrefs[0])).toBe(msgs.whatsapp_mesa)
        expect(hrefs[1]).toBe(mapsUrl)
        const altura = (await b.boundingBox())!.height
        const padding = await page.evaluate(() =>
          parseFloat(getComputedStyle(document.body).paddingBottom),
        )
        expect(padding).toBeGreaterThanOrEqual(altura - 1)
        await rolarAte(page, '#contato')
        await expect.poll(() => barraVisivel(page, e.barraAria)).toBe(false)
        await rolarAte(page, 'footer')
        await expect.poll(() => barraVisivel(page, e.barraAria)).toBe(false)
      } else {
        // Dois quadros de animação: o IntersectionObserver já respondeu à rolagem.
        await page.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        )
        expect(await barraVisivel(page, e.barraAria)).toBe(false)
      }
    })

    test('sem botão flutuante de WhatsApp em nenhum ponto da rolagem', async ({ page }) => {
      await abrir(page, idioma.caminho)
      const flutuantes = () =>
        page.evaluate(() =>
          [...document.querySelectorAll<HTMLAnchorElement>('a[href*="wa.me"]')]
            .filter((a) => !a.closest('header') && !a.closest('aside'))
            .filter((a) => {
              for (let el: Element | null = a; el; el = el.parentElement)
                if (getComputedStyle(el).position === 'fixed') return true
              return false
            })
            .map((a) => a.outerHTML.slice(0, 120)),
        )
      expect(await flutuantes()).toEqual([])
      await rolarAte(page, '#destaques')
      expect(await flutuantes()).toEqual([])
      await expect(page.locator('.wa-float')).toHaveCount(0)
    })

    test('demonstração sem banner de cookies e sem GA4', async ({ page }) => {
      const google: string[] = []
      page.on('request', (r) => {
        if (/googletagmanager|google-analytics/.test(r.url())) google.push(r.url())
      })
      await abrir(page, idioma.caminho)
      expect(config.ga4Id).toBe('')
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page.getByRole('button', { name: e.cookieAceitar })).toHaveCount(0)
      await expect(page.getByText(e.cookieTexto)).toHaveCount(0)
      await expect(page.locator('html')).not.toHaveClass(/cookie-aperto/)
      expect(google).toEqual([])
    })

    if (idioma.codigo !== 'pt') {
      test('citações em português marcadas com lang="pt-BR" e com tradução', async ({ page }) => {
        await abrir(page, idioma.caminho)
        const originais = page.locator('#avaliacoes [lang="pt-BR"], #destaques [lang="pt-BR"]')
        expect(await originais.count()).toBeGreaterThan(0)
        await expect(page.locator('#avaliacoes')).toContainText(e.citacaoOriginal)
        const c = s.avaliacoes.citacoes.find(
          (x) => !s.servimos.grupos.some((g) => g.citacaoId === x.id),
        )!
        await expect(page.locator('#avaliacoes')).toContainText(c.traducao!)
      })
    } else {
      test('citações em pt: sem rótulo de original e sem tradução', async ({ page }) => {
        await abrir(page, idioma.caminho)
        const avaliacoes = page.locator('#avaliacoes')
        await expect(avaliacoes).toBeVisible()
        await expect(avaliacoes).not.toContainText(e.citacaoOriginal)
        await expect(avaliacoes).not.toContainText(e.citacaoTraducao)
        // Os textos originais aparecem como estão no conteúdo.
        const c = s.avaliacoes.citacoes.find(
          (x) => !s.servimos.grupos.some((g) => g.citacaoId === x.id),
        )!
        await expect(avaliacoes).toContainText(c.texto)
      })
    }
  })
}
