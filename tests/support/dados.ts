// Dados compartilhados por unitários (Vitest) e e2e (Playwright). Sem Vue, sem src/ com Vue.
// Lê do disco (process.cwd() = raiz do projeto nos dois executores) para não depender de
// import de JSON com atributos, que os dois executores tratam de forma diferente.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { SiteContent } from '../../src/types/content'

export const RAIZ = process.cwd()

export const lerJson = <T = unknown>(caminho: string): T =>
  JSON.parse(readFileSync(resolve(RAIZ, caminho), 'utf8')) as T

/** Número e prefixo de todo link de WhatsApp (ux 10). */
export const NUMERO_WHATSAPP = '5548992210671'
export const PREFIXO_WA = `https://wa.me/${NUMERO_WHATSAPP}?text=`

/** Instante do build e do relógio dos e2e: estado A (seção 15). */
export const DATA_BUILD = '2026-12-08T12:00:00-03:00'

export interface Idioma {
  codigo: 'pt' | 'es' | 'en'
  /** Caminho relativo ao baseURL do Playwright. */
  caminho: string
  htmlLang: string
  arquivo: string
}

export const IDIOMAS: Idioma[] = [
  { codigo: 'pt', caminho: './', htmlLang: 'pt-BR', arquivo: 'content/site.json' },
  { codigo: 'es', caminho: './es/', htmlLang: 'es', arquivo: 'content/site.es.json' },
  { codigo: 'en', caminho: './en/', htmlLang: 'en', arquivo: 'content/site.en.json' },
]

/** Conteúdo real do idioma, relido a cada chamada (testes podem alterar a cópia). */
export function conteudo(codigo: Idioma['codigo']): SiteContent {
  const i = IDIOMAS.find((x) => x.codigo === codigo)!
  return lerJson<SiteContent>(i.arquivo)
}

/**
 * `examples[0]` de schemas/site.schema.json: a fixture da tabela 15 da arquitetura.
 * Difere do conteúdo real (ex.: `reserva` em duas janelas, `rotuloRegular` com {depois}).
 */
export function exemplo(): SiteContent {
  const schema = lerJson<{ examples: unknown[] }>('schemas/site.schema.json')
  return structuredClone(schema.examples[0]) as SiteContent
}

/** Janela inclusiva AAAA-MM-DD comparada como texto (D15). Cópia independente para os e2e. */
export const naJanelaLocal = (j: { exibirDe?: string; exibirAte?: string }, hoje: string) =>
  (!j.exibirDe || hoje >= j.exibirDe) && (!j.exibirAte || hoje <= j.exibirAte)

/** Datas da tabela 15 e o estado esperado (A a D). */
export const DATAS_TABELA_15 = [
  { hoje: '2026-12-08', estado: 'A' },
  { hoje: '2026-12-19', estado: 'B' },
  { hoje: '2026-12-31', estado: 'B' },
  { hoje: '2027-01-01', estado: 'C' },
  { hoje: '2027-01-23', estado: 'C' },
  { hoje: '2027-01-24', estado: 'D' },
] as const
