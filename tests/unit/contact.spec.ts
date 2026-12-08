import { describe, expect, it } from 'vitest'
import { fillTemplate, phoneLink, whatsappLink } from '../../src/services/contact'
import { NUMERO_WHATSAPP, PREFIXO_WA, conteudo } from '../support/dados'

const textoDe = (href: string) => new URL(href).searchParams.get('text')

describe('contact.whatsappLink', () => {
  it('monta wa.me com o número e a mensagem codificada', () => {
    const href = whatsappLink(NUMERO_WHATSAPP, 'Olá, reserva')
    expect(href).toBe(`${PREFIXO_WA}Ol%C3%A1%2C%20reserva`)
    expect(textoDe(href)).toBe('Olá, reserva')
  })

  it('preserva acentos, colchetes e sinais de pt, es e en', () => {
    for (const m of [
      'Olá, Trapiche das Ostras! Meu bairro é [Tapera ou Ribeirão da Ilha].',
      '¿Tienen mesa? Mi barrio es [Tapera].',
      "Hi! I'd like a table & the menu (2 people) #1",
    ]) {
      const href = whatsappLink(NUMERO_WHATSAPP, m)
      expect(href.startsWith(PREFIXO_WA)).toBe(true)
      expect(textoDe(href)).toBe(m)
    }
  })

  it('não acrescenta UTM nem nada além da mensagem', () => {
    const msg = 'Olá'
    // Mesmo com UTMs na URL atual, a mensagem enviada é só a do idioma.
    window.history.replaceState(null, '', '/?utm_source=ig&utm_campaign=verao')
    const href = whatsappLink(NUMERO_WHATSAPP, msg)
    expect(textoDe(href)).toBe(msg)
    expect(href).not.toMatch(/utm_/)
    expect([...new URL(href).searchParams.keys()]).toEqual(['text'])
    window.history.replaceState(null, '', '/')
  })

  it('sem mensagem, link sem ?text', () => {
    expect(whatsappLink(NUMERO_WHATSAPP)).toBe(`https://wa.me/${NUMERO_WHATSAPP}`)
  })

  it('mensagens reais de cada idioma voltam idênticas do link', () => {
    for (const c of ['pt', 'es', 'en'] as const) {
      const msgs = conteudo(c).contato?.mensagensWhatsapp ?? {}
      for (const m of Object.values(msgs) as string[])
        expect(textoDe(whatsappLink(NUMERO_WHATSAPP, m))).toBe(m)
    }
  })
})

describe('contact.phoneLink e fillTemplate', () => {
  it('telefone do Trapiche vira tel: internacional', () => {
    expect(phoneLink('+55 48 99221-0671')).toBe('tel:+5548992210671')
  })

  it('fillTemplate troca marcadores e esvazia os ausentes', () => {
    expect(fillTemplate('De {inicio} a {fim}{x}.', { inicio: '19/12', fim: '23/01' })).toBe(
      'De 19/12 a 23/01.',
    )
  })
})
