/**
 * Link wa.me com a mensagem do idioma da página. Sem UTMs no texto: o visitante veria a
 * linha "[utm_...]" na mensagem. A origem do clique é medida pelo evento cta_click.
 */
export function whatsappLink(numero: string, mensagem = '') {
  const q = mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''
  return `https://wa.me/${numero}${q}`
}

export function phoneLink(telefone: string) {
  return `tel:${telefone.replace(/[^\d+]/g, '')}`
}

/** Troca os marcadores {chave} de um modelo de texto. Chaves ausentes ficam vazias. */
export function fillTemplate(modello: string, valori: Record<string, string | number>) {
  return modello.replace(/\{(\w+)\}/g, (_, k: string) => (k in valori ? String(valori[k]) : ''))
}

/** CTAs que levam a um link externo (WhatsApp com mensagem do idioma ou rota no Maps). */
export type CtaLink = 'whatsapp_mesa' | 'whatsapp_entrega' | 'whatsapp_festas' | 'maps_como_chegar'

interface ConteudoCta {
  contato: { whatsapp: string; mensagensWhatsapp: Partial<Record<string, string>> }
  localizacao: { mapsUrl: string }
}

/** Destino de um CTA (D19). WhatsApp sem mensagem do idioma devolve '' (o CTA não renderiza). */
export function linkCta(site: ConteudoCta, cta: CtaLink): string {
  if (cta === 'maps_como_chegar') return site.localizacao.mapsUrl
  const mensagem = site.contato.mensagensWhatsapp[cta]
  return mensagem ? whatsappLink(site.contato.whatsapp, mensagem) : ''
}
