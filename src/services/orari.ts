// Módulo único de datas e horários (D15 a D17). Puro, sem Vue: importável em Node.
// Datas AAAA-MM-DD inclusivas no fuso do negócio, comparadas como texto. Nunca new Date('AAAA-MM-DD')
// (meia-noite UTC vira o dia anterior em São Paulo); formatação a partir das partes, em UTC.
import type { FaqItem, HorarioEspecial, ItemFaixa, SiteContent } from '../types/content'
import { fillTemplate } from './contact'

/** Fuso do negócio (Ribeirão da Ilha, Florianópolis). Toda conta de data usa este fuso. */
export const FUSO_NEGOCIO = 'America/Sao_Paulo'

export type Fase = 'antes' | 'durante' | 'depois'

/** 'AAAA-MM-DD' do instante `agora` no fuso do negócio (en-CA formata assim). */
export function hojeNoFuso(agora: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_NEGOCIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(agora)
}

const partes = (data: string) => data.split('-').map(Number)
const utc = (data: string) => {
  const [a, m, d] = partes(data)
  return new Date(Date.UTC(a, (m ?? 1) - 1, d ?? 1))
}
const iso = (d: Date) => d.toISOString().slice(0, 10)

/** '2027-01-23' -> '2027-01-24'. */
export function diaSeguinte(data: string): string {
  const d = utc(data)
  d.setUTCDate(d.getUTCDate() + 1)
  return iso(d)
}

export function dentroDaJanela(
  j: { exibirDe?: string; exibirAte?: string },
  hoje: string,
): boolean {
  return (!j.exibirDe || hoje >= j.exibirDe) && (!j.exibirAte || hoje <= j.exibirAte)
}

export function faseTemporada(e: { inicio: string; fim: string } | undefined, hoje: string): Fase {
  if (!e || hoje > e.fim) return 'depois'
  return hoje < e.inicio ? 'antes' : 'durante'
}

/** A temporada (máximo 1) enquanto não passou. */
export function temporadaVigente(s: SiteContent, hoje: string): HorarioEspecial | undefined {
  const t = s.horariosEspeciais?.[0]
  return faseTemporada(t, hoje) === 'depois' ? undefined : t
}

/** Primeiro item da faixa cuja janela contém `hoje`. */
export function faixaAtual(s: SiteContent, hoje: string): ItemFaixa | undefined {
  return s.faixa.find((f) => dentroDaJanela(f, hoje))
}

export function faqVisiveis(s: SiteContent, hoje: string): FaqItem[] {
  return s.faq.filter((f) => dentroDaJanela(f, hoje))
}

/** Seção Festas: conteúdo, mensagem de WhatsApp e janela (até eventos.exibirAte). */
export function festasVisiveis(s: SiteContent, hoje: string): boolean {
  return (
    !!s.eventos &&
    !!s.contato.mensagensWhatsapp.whatsapp_festas &&
    dentroDaJanela({ exibirAte: s.eventos.exibirAte }, hoje)
  )
}

/** Placeholders {inicio}, {fim}, {depois}, {abre}, {fecha} com os dados da temporada (D16). */
export function preencherSazonal(texto: string, s: SiteContent, htmlLang: string): string {
  const t = s.horariosEspeciais?.[0]
  if (!t) return fillTemplate(texto, {})
  return fillTemplate(texto, {
    inicio: formatarDataCurta(t.inicio, htmlLang),
    fim: formatarDataCurta(t.fim, htmlLang),
    depois: formatarDataCurta(diaSeguinte(t.fim), htmlLang),
    abre: formatarHora(t.abre, htmlLang),
    fecha: formatarHora(t.fecha, htmlLang),
  })
}

const ptBR = (htmlLang: string) => htmlLang.toLowerCase().startsWith('pt')

/** pt-BR: 11h30, 22h. es e en: 11:30, 22:00 (24 h). */
export function formatarHora(hhmm: string, htmlLang: string): string {
  if (!ptBR(htmlLang)) return hhmm
  const [h, m] = hhmm.split(':')
  return m === '00' ? `${Number(h)}h` : `${Number(h)}h${m}`
}

/** pt e es: 19/12. en: Dec 19 (dd/mm numérico é ambíguo em inglês). */
export function formatarDataCurta(data: string, htmlLang: string): string {
  if (htmlLang.toLowerCase().startsWith('en')) {
    return new Intl.DateTimeFormat(htmlLang, {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(utc(data))
  }
  const [, m, d] = data.split('-')
  return `${d}/${m}`
}

/** 8 de dezembro de 2026 / 8 de diciembre de 2026 / December 8, 2026. */
export function formatarDataLonga(data: string, htmlLang: string): string {
  return new Intl.DateTimeFormat(htmlLang, { dateStyle: 'long', timeZone: 'UTC' }).format(utc(data))
}

/** '2023-04' -> abr. de 2023 / abr 2023 / Apr 2023. */
export function formatarMesAno(mes: string, htmlLang: string): string {
  return new Intl.DateTimeFormat(htmlLang, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utc(`${mes}-01`))
}

/**
 * Textos da temporada enquanto ela vale (bloco de #horario e rodapé): rótulo, texto da fase
 * (antes ou durante) e o rótulo do horário regular. Depois do fim, undefined.
 */
export function textosTemporada(
  s: SiteContent,
  hoje: string,
  htmlLang: string,
): { rotulo: string; texto: string; rotuloRegular: string } | undefined {
  const t = temporadaVigente(s, hoje)
  if (!t) return undefined
  const fase = faseTemporada(t, hoje)
  return {
    rotulo: preencherSazonal(t.rotulo, s, htmlLang),
    texto: preencherSazonal(fase === 'antes' ? t.textoAntes : t.textoDurante, s, htmlLang),
    rotuloRegular: preencherSazonal(t.rotuloRegular, s, htmlLang),
  }
}
