import type { SiteContent } from '../types/content'

/** Citações não referenciadas por servimos.grupos[].citacaoId (vão para Avaliações, D18). */
export function citacoesAvulsas(s: SiteContent) {
  const usadas = new Set(s.servimos.grupos.map((g) => g.citacaoId).filter(Boolean))
  return s.avaliacoes.citacoes.filter((c) => !usadas.has(c.id))
}
