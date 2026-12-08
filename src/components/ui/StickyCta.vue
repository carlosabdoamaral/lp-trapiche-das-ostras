<template>
  <aside
    v-if="ativo"
    ref="barra"
    :class="['barra', { 'is-visivel': visivel }]"
    :aria-label="t('barraAria')"
    :aria-hidden="visivel ? undefined : 'true'"
    :inert="!visivel"
    @focusin="comFoco = true"
    @focusout="onFocusOut"
  >
    <CtaLink
      cta="whatsapp_mesa"
      secao="barra_fixa"
      variante="primario-escuro"
      :texto="t('barraWhatsapp')"
      :tabindex="visivel ? undefined : -1"
    />
    <CtaLink
      cta="maps_como_chegar"
      secao="barra_fixa"
      variante="secundario-escuro"
      :texto="t('barraComoChegar')"
      :tabindex="visivel ? undefined : -1"
    />
  </aside>
</template>

<script lang="ts">
import { Component, Vue, Watch, toNative } from 'vue-facing-decorator'
import CtaLink from './CtaLink.vue'
import { contentStore } from '../../stores/content.store'
import { consentStore } from '../../stores/consent.store'
import { uiStore } from '../../stores/ui.store'
import { etichetta } from '../../services/etichette'
import type { ChiaveEtichetta } from '../../config/etichette'
import type {
  ConsultaMidia,
  El,
  Elemento,
  EventoFoco,
  EventoMidia,
  No,
  ObservadorTamanho,
} from '../../types/dom'
import { ANCORA_CTA_FINAL, ANCORA_HERO } from '../../config/ancore'

/**
 * Barra fixa mobile (abaixo de 900 px, ux 6). Aparece depois que o hero sai por cima; some
 * quando o CTA final ou o rodapé entram, com o menu aberto e com o banner de cookies aberto.
 * Não some com o foco dentro. Altura medida em --barra-h (padding do body e scroll-padding).
 * Só existe no navegador (mounted): sem JavaScript, ficam os CTAs de cada seção.
 */
@Component({ components: { CtaLink } })
class StickyCta extends Vue {
  montado = false
  mobile = false
  depoisHero = false
  noFim = false
  comFoco = false
  observadores: { disconnect(): void }[] = []
  fimVisivel = new Set<Elemento>()

  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get ativo() {
    return this.montado && this.mobile
  }
  get visivel() {
    const semBanner = !consentStore.necessario || consentStore.state.decided
    const regra = this.depoisHero && !this.noFim && !uiStore.state.menuAberto && semBanner
    return this.ativo && (regra || this.comFoco)
  }

  @Watch('visivel')
  onVisivel(v: boolean) {
    document.documentElement.classList.toggle('com-barra', v)
    this.$nextTick(() => this.medir())
  }

  medir() {
    const el = this.$refs.barra as El | undefined
    if (el) document.documentElement.style.setProperty('--barra-h', `${el.offsetHeight}px`)
  }
  onFocusOut(e: EventoFoco) {
    const destino = e.relatedTarget as No | null
    const barra = this.$refs.barra as El | undefined
    if (!destino || !barra?.contains(destino)) this.comFoco = false
  }

  observar() {
    this.observadores.forEach((o) => o.disconnect())
    this.observadores = []
    this.fimVisivel.clear()
    this.depoisHero = false
    this.noFim = false
    if (!window.IntersectionObserver) return
    const hero = document.getElementById(ANCORA_HERO)
    if (hero) {
      const io = new window.IntersectionObserver(([e]) => {
        this.depoisHero = !e.isIntersecting && e.boundingClientRect.top < 0
      })
      io.observe(hero)
      this.observadores.push(io)
    }
    const fim = [document.getElementById(ANCORA_CTA_FINAL), document.querySelector('footer')]
    const io = new window.IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) this.fimVisivel.add(e.target)
        else this.fimVisivel.delete(e.target)
      }
      this.noFim = this.fimVisivel.size > 0
    })
    fim.forEach((el) => el && io.observe(el))
    this.observadores.push(io)
  }

  observadorTamanho: ObservadorTamanho | null = null

  @Watch('ativo')
  onAtivo(v: boolean) {
    this.observadorTamanho?.disconnect()
    if (!v || !('ResizeObserver' in window)) return
    this.$nextTick(() => {
      const el = this.$refs.barra as El | undefined
      if (!el) return
      this.observadorTamanho = new window.ResizeObserver(() => this.medir())
      this.observadorTamanho.observe(el)
    })
  }

  consultaMobile: ConsultaMidia | null = null
  onMudancaMobile(e: EventoMidia) {
    this.mobile = e.matches
  }

  mounted() {
    this.consultaMobile = window.matchMedia('not all and (min-width: 56.25rem)')
    this.mobile = this.consultaMobile.matches
    this.consultaMobile.addEventListener('change', this.onMudancaMobile)
    this.montado = true
    this.$nextTick(() => this.observar())
  }
  beforeUnmount() {
    this.consultaMobile?.removeEventListener('change', this.onMudancaMobile)
    this.observadores.forEach((o) => o.disconnect())
    this.observadorTamanho?.disconnect()
    document.documentElement.classList.remove('com-barra')
  }
}
export default toNative(StickyCta)
</script>
