// Idiomas do site. Português do Brasil na raiz; espanhol e inglês com prefixo.
// Fonte única: rotas, conteúdo, validate, sitemap e llms.txt leem esta lista (sem importar Vue).
export type Lingua = 'pt' | 'es' | 'en'

export interface InfoLingua {
  /** Chave interna e rótulo do seletor (PT · ES · EN). */
  codice: Lingua
  /** Prefixo do caminho, sem barra final ('' para a raiz). */
  prefisso: string
  /** Usado em <html lang>, hreflang e inLanguage. */
  htmlLang: string
  /** Valor de og:locale. */
  ogLocale: string
  /** Nome do idioma no próprio idioma (atributo, não texto de negócio). */
  nomeNativo: string
  /** Arquivo em content/. Obrigatório para todo idioma da lista. */
  file: string
}

export const LINGUE: InfoLingua[] = [
  {
    codice: 'pt',
    prefisso: '',
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    nomeNativo: 'Português',
    file: 'site.json',
  },
  {
    codice: 'es',
    prefisso: '/es',
    htmlLang: 'es',
    ogLocale: 'es_LA',
    nomeNativo: 'Español',
    file: 'site.es.json',
  },
  {
    codice: 'en',
    prefisso: '/en',
    htmlLang: 'en',
    ogLocale: 'en_US',
    nomeNativo: 'English',
    file: 'site.en.json',
  },
]

export const LINGUA_PREDEFINITA: Lingua = 'pt'

/** Página de privacidade, com barra final (igual ao diretório gerado: privacidade/index.html). */
export const PAGINA_PRIVACIDADE = '/privacidade/'
/** Páginas pré-renderizadas em cada idioma (rotas, sitemap). */
export const PAGINE = ['/', PAGINA_PRIVACIDADE]

const escapa = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Prefixos não vazios, sem a barra inicial ('es|en'). */
const PREFISSI = LINGUE.filter((l) => l.prefisso)
  .map((l) => escapa(l.prefisso.slice(1)))
  .join('|')
const RE_LINGUA = new RegExp(`^/(${PREFISSI})(/|$)`)
const RE_PREFISSO = new RegExp(`^/(${PREFISSI})(?=/|$)`)

/** Idioma a partir de um caminho do router ('/en/privacidade/' -> 'en'). */
export function linguaDaPercorso(percorso: string): Lingua {
  const m = RE_LINGUA.exec(percorso)
  const info = m ? LINGUE.find((l) => l.prefisso === `/${m[1]}`) : undefined
  return info?.codice ?? LINGUA_PREDEFINITA
}

/** Página sem o prefixo de idioma, sempre com barra final ('/en/privacidade' -> '/privacidade/'). */
export function paginaDaPercorso(percorso: string): string {
  const pagina = percorso.replace(RE_PREFISSO, '') || '/'
  return pagina.endsWith('/') ? pagina : `${pagina}/`
}

/** Caminho de uma página num idioma: ('/', 'en') -> '/en/'. */
export function percorsoIn(pagina: string, lingua: Lingua): string {
  const info = LINGUE.find((l) => l.codice === lingua)!
  if (!info.prefisso) return pagina
  return pagina === '/' ? `${info.prefisso}/` : `${info.prefisso}${pagina}`
}
