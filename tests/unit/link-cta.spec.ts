// Contrato D19: linkCta(site, cta) em src/services/contact.ts (B4a).
import { describe, expect, it } from 'vitest'
import * as contact from '../../src/services/contact'
import { PREFIXO_WA, exemplo } from '../support/dados'
import type { SiteContent } from '../../src/types/content'

type LinkCta = (s: SiteContent, cta: string) => string
const linkCta = (s: SiteContent, cta: string) =>
  (contact as unknown as { linkCta: LinkCta }).linkCta(s, cta)

describe('contact.linkCta (D19)', () => {
  it('existe e é função', () => {
    expect(typeof (contact as Record<string, unknown>).linkCta).toBe('function')
  })

  it('whatsapp_* usa a mensagem do mesmo id', () => {
    const s = exemplo()
    const msgs = s.contato.mensagensWhatsapp as Record<string, string>
    for (const cta of ['whatsapp_mesa', 'whatsapp_entrega', 'whatsapp_festas']) {
      const href = linkCta(s, cta)
      expect(href.startsWith(PREFIXO_WA)).toBe(true)
      expect(new URL(href).searchParams.get('text')).toBe(msgs[cta])
    }
  })

  it('maps_como_chegar leva ao mapsUrl', () => {
    const s = exemplo()
    expect(linkCta(s, 'maps_como_chegar')).toBe(s.localizacao.mapsUrl)
  })

  it('mensagem com acentos, colchetes e ¿ chega intacta', () => {
    const s = exemplo()
    const msgs = s.contato.mensagensWhatsapp as Record<string, string>
    msgs.whatsapp_mesa = '¿Tienen mesa? Barrio: [Tapera]. Olá!'
    expect(new URL(linkCta(s, 'whatsapp_mesa')).searchParams.get('text')).toBe(msgs.whatsapp_mesa)
  })
})
