import { reactive, readonly } from 'vue'
import type { SiteContent } from '../types/content'
import { LINGUE, LINGUA_PREDEFINITA, type Lingua } from '../config/lingue'

// Importação estática (eager): o texto entra no HTML pré-renderizado.
// Sem fallback: todo idioma de LINGUE precisa do próprio arquivo (o build falha se faltar).
const file = import.meta.glob<SiteContent>('../../content/site*.json', {
  eager: true,
  import: 'default',
})

export const contenuti = Object.fromEntries(
  LINGUE.map((l) => {
    const c = file[`../../content/${l.file}`]
    if (!c) throw new Error(`content/${l.file} não encontrado (idioma ${l.codice}).`)
    return [l.codice, c]
  }),
) as Record<Lingua, SiteContent>

/** Idiomas publicados: todos os de LINGUE (cada um tem arquivo próprio). */
export const lingueDisponibili: Lingua[] = LINGUE.map((l) => l.codice)

const state = reactive<{ lingua: Lingua; contenuti: Record<Lingua, SiteContent> }>({
  lingua: LINGUA_PREDEFINITA,
  contenuti,
})

export const contentStore = {
  state: readonly(state),
  get lingua(): Lingua {
    return state.lingua
  },
  /** htmlLang do idioma atual (pt-BR, es, en): lang, Intl e comparação com citacoes[].idioma. */
  get htmlLang(): string {
    return LINGUE.find((l) => l.codice === state.lingua)!.htmlLang
  },
  get site(): SiteContent {
    return state.contenuti[state.lingua] as SiteContent
  },
  setLingua(l: Lingua) {
    state.lingua = l
  },
}
