import type { SiteContent } from '../types/content'

/** "Rod. Baldicero Filomeno, 11156, Ribeirão da Ilha, Florianópolis, SC" (sem CEP). */
export function enderecoCompleto(l: SiteContent['localizacao']): string {
  return [l.endereco, l.bairro, l.cidade, l.uf].filter(Boolean).join(', ')
}

/** lang do endereço: nome próprio em português, marcado como pt-BR nas páginas em es e en. */
export function langEndereco(htmlLang: string): string | undefined {
  return htmlLang === 'pt-BR' ? undefined : 'pt-BR'
}
