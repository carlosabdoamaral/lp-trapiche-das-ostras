import type { GrupoServimos, SiteContent } from '../types/content'

/** Grupo com algo a mostrar (texto, itens ou fotos). Mesmo filtro na seção e no hasData. */
export function grupoTemConteudo(g: GrupoServimos): boolean {
  return !!(g.texto || g.itens?.length || g.fotos?.length)
}

/** Grupos de "O que servimos" que renderizam, na ordem do conteúdo. */
export function gruposComConteudo(s: SiteContent): GrupoServimos[] {
  return s.servimos.grupos.filter(grupoTemConteudo)
}
