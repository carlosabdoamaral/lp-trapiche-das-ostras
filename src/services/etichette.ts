import type { SiteContent } from '../types/content'
import type { ChiaveEtichetta } from '../config/etichette'
import { fillTemplate } from './contact'
import { formatarHora } from './orari'

/** Lê um rótulo da interface do conteúdo. Nenhum texto reserva no código. */
export function etichetta(s: SiteContent, k: ChiaveEtichetta): string {
  return s.etichette[k] ?? ''
}

/** Rótulo com placeholders preenchidos. */
export function rotulo(
  s: SiteContent,
  k: ChiaveEtichetta,
  valori: Record<string, string | number>,
): string {
  return fillTemplate(etichetta(s, k), valori)
}

/** Nota com uma casa decimal no idioma (4,6 / 4.6) (D17). */
export function formatarNota(nota: number, htmlLang: string): string {
  return new Intl.NumberFormat(htmlLang, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(nota)
}

/** Número inteiro no idioma (1.234 / 1,234). */
export function formatarNumero(n: number, htmlLang: string): string {
  return new Intl.NumberFormat(htmlLang).format(n)
}

/** Linhas do horário regular: "{dias}, a partir das {abre}" ou "{dias}: fechado" (D26). */
export function linhasHorario(s: SiteContent, htmlLang: string): string[] {
  return s.horarios.map((h) =>
    h.fechado
      ? rotulo(s, 'horarioFechado', { dias: h.dias })
      : rotulo(s, 'horarioRegular', { dias: h.dias, abre: formatarHora(h.abre, htmlLang) }),
  )
}
