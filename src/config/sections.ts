import type { Component } from 'vue'
import type { SiteContent } from '../types/content'
import type { ChiaveEtichetta } from './etichette'
import { ANCORA_CTA_FINAL, ANCORA_FESTAS, ANCORA_HERO, ANCORA_HORARIO } from './ancore'
import { faqVisiveis, festasVisiveis } from '../services/orari'
import { citacoesAvulsas } from '../services/avaliacoes'
import { gruposComConteudo } from '../services/servimos'
import HeroSection from '../components/sections/HeroSection.vue'
import AmbienteSection from '../components/sections/AmbienteSection.vue'
import ServimosSection from '../components/sections/ServimosSection.vue'
import AvaliacoesSection from '../components/sections/AvaliacoesSection.vue'
import FestasSection from '../components/sections/FestasSection.vue'
import EntregaSection from '../components/sections/EntregaSection.vue'
import OrariSection from '../components/sections/OrariSection.vue'
import FaqSection from '../components/sections/FaqSection.vue'
import ContactSection from '../components/sections/ContactSection.vue'

export interface SectionEntry {
  /** Igual ao id da âncora no DOM (o mesmo nos três idiomas, D5). */
  id: string
  component: Component
  enabled: boolean
  /** Dados mínimos E janela de datas (seção 14 da arquitetura). */
  hasData: (s: SiteContent, hoje: string) => boolean
  /** Rótulo do link no menu. Sem navKey, a seção não entra no menu. */
  navKey?: ChiaveEtichetta
}

// Ordem da home. Faixa, cabeçalho, rodapé e barra fixa ficam em App.vue.
export const sections: SectionEntry[] = [
  { id: ANCORA_HERO, component: HeroSection, enabled: true, hasData: () => true },
  { id: 'ambiente', component: AmbienteSection, enabled: true, hasData: (s) => !!s.ambiente },
  {
    id: 'destaques',
    component: ServimosSection,
    enabled: true,
    hasData: (s) => gruposComConteudo(s).length > 0,
    navKey: 'navPratos',
  },
  {
    id: 'avaliacoes',
    component: AvaliacoesSection,
    enabled: true,
    hasData: (s) => s.avaliacoes.notas.length > 0 || citacoesAvulsas(s).length > 0,
    navKey: 'navAvaliacoes',
  },
  {
    id: ANCORA_FESTAS,
    component: FestasSection,
    enabled: true,
    hasData: (s, hoje) => festasVisiveis(s, hoje),
    navKey: 'navFestas',
  },
  {
    id: 'delivery',
    component: EntregaSection,
    enabled: true,
    hasData: (s) => !!s.contato.mensagensWhatsapp.whatsapp_entrega,
    navKey: 'navEntrega',
  },
  {
    id: ANCORA_HORARIO,
    component: OrariSection,
    enabled: true,
    hasData: () => true,
    navKey: 'navHorario',
  },
  {
    id: 'faq',
    component: FaqSection,
    enabled: true,
    hasData: (s, hoje) => faqVisiveis(s, hoje).length > 0,
    navKey: 'navPerguntas',
  },
  { id: ANCORA_CTA_FINAL, component: ContactSection, enabled: true, hasData: () => true },
]

export function activeSections(s: SiteContent, hoje: string): SectionEntry[] {
  return sections.filter((x) => x.enabled && x.hasData(s, hoje))
}

/** Links do menu: só seções ativas com rótulo. */
export function navSections(
  s: SiteContent,
  hoje: string,
): (SectionEntry & { navKey: ChiaveEtichetta })[] {
  return activeSections(s, hoje).filter(
    (x): x is SectionEntry & { navKey: ChiaveEtichetta } => !!x.navKey,
  )
}
