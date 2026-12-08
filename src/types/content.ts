// Espelho de schemas/site.schema.json (contrato estrito, D14). Mesmos nomes de campo.
import type { CtaId } from '../services/analytics'
import type { ChiaveEtichetta } from '../config/etichette'

/** Foto com `src` relativo a BASE_URL (img/<cena>-<L>.webp) e pixels desse arquivo (D21). */
export interface Foto {
  src: string
  alt: string
  largura: number
  altura: number
}
export interface FotoLegendada extends Foto {
  legenda: string
}

/** Datas AAAA-MM-DD inclusivas no fuso do negócio (D15). */
export interface Janela {
  exibirDe?: string
  exibirAte?: string
}

export type Horario = { dias: string; diasSemana: number[] } & (
  { abre: string; fechado?: never } | { fechado: true; abre?: never }
)

export interface HorarioEspecial {
  rotulo: string
  inicio: string
  fim: string
  abre: string
  fecha: string
  textoAntes: string
  textoDurante: string
  rotuloRegular: string
}

export interface ItemFaixa extends Janela {
  tema: 'festas' | 'horario'
  texto: string
  exibirAte: string
}

export interface ItemServimos {
  nome: string
  descricao: string
  destaque?: boolean
}
export interface GrupoServimos {
  id: string
  titulo: string
  texto?: string
  itens?: ItemServimos[]
  fotos?: FotoLegendada[]
  tambem?: string
  citacaoId?: string
}

export interface Nota {
  plataforma: 'Google' | 'Tripadvisor'
  nota: number
  total: number
  dataConsulta: string
  url: string
}
export interface Citacao {
  id: string
  autor: string
  plataforma: 'Google' | 'Tripadvisor'
  /** AAAA-MM */
  data: string
  dataAproximada?: boolean
  url: string
  idioma: 'pt-BR'
  texto: string
  /** Proibida em pt, obrigatória em es/en (validate). */
  traducao?: string
}

export type CtaFaq = Exclude<CtaId, 'instagram' | 'tel' | 'copiar_endereco'>
export interface FaqItem extends Janela {
  id: string
  pergunta: string
  resposta: string
  acao?: { cta: CtaFaq; texto: string }
}

export interface Eventos {
  exibirAte: string
  titulo: string
  convite: string
  tipos: string[]
  horarioAntes: string
  horarioDurante: string
  chamada: string
  cta: string
  microtexto: string
}

export interface SiteContent {
  empresa: { nome: string; descricao: string; fundacao: number }
  schemaType: string
  culinaria: string[]
  seo: { titulo: string; descricao: string; imagemOg?: string }
  contato: {
    whatsapp: string
    telefone: string
    instagram: string
    mensagensWhatsapp: {
      whatsapp_mesa: string
      whatsapp_entrega?: string
      whatsapp_festas?: string
    }
  }
  localizacao: {
    endereco: string
    bairro: string
    cidade: string
    uf: string
    mapsUrl: string
    geo: { lat: number; lng: number }
  }
  horarios: Horario[]
  horariosEspeciais?: HorarioEspecial[]
  faixa: ItemFaixa[]
  hero: { titulo: string; apoio: string; horarioCurto: string; microtexto: string; foto: Foto }
  ambiente?: { rotulo: string; titulo: string; texto: string; foto: Foto; fotoFachada: Foto }
  servimos: { titulo: string; intro: string; microtexto: string; grupos: GrupoServimos[] }
  avaliacoes: { titulo: string; linkTexto: string; notas: Nota[]; citacoes: Citacao[] }
  eventos?: Eventos
  entrega: { titulo: string; linhas: string[]; cta: string; microtexto: string }
  visita: { titulo: string; tituloHorario: string; tituloComoChegar: string }
  faq: FaqItem[]
  ctaFinal: { titulo: string; texto: string; horarioCurto: string }
  privacidade: { descricao: string; atualizadoEm: string; avisoDemonstracao?: string }
  /** Prévia não oficial (D27). Só aparece com site.config.noindex true. */
  avisoPrevia?: string
  etichette: Record<ChiaveEtichetta, string>
}
