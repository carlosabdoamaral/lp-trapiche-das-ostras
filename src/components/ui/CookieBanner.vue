<template>
  <aside
    v-if="visivel"
    ref="caixa"
    class="cookie"
    :aria-label="t('cookieAria')"
    @focusin="onFocusIn"
  >
    <p>
      {{ t('cookieTexto') }}
      <RouterLink :to="privacidade">{{ t('privacidade') }}</RouterLink>
    </p>
    <div class="cookie__acoes">
      <button type="button" class="btn btn--secundario-escuro" @click="recusar">
        {{ t('cookieRecusar') }}
      </button>
      <button type="button" class="btn btn--secundario-escuro" @click="aceitar">
        {{ t('cookieAceitar') }}
      </button>
    </div>
  </aside>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import { consentStore } from '../../stores/consent.store'
import { contentStore } from '../../stores/content.store'
import { etichetta } from '../../services/etichette'
import type { ChiaveEtichetta } from '../../config/etichette'
import { PAGINA_PRIVACIDADE, percorsoIn } from '../../config/lingue'
import { ANCORA_CONTEUDO } from '../../config/ancore'
import type { El, EventoFoco, ObservadorTamanho } from '../../types/dom'

/**
 * Banner de consentimento (diretrizes 5.13): só com GA4 configurado (na demonstração não
 * aparece). Aceitar e Recusar com o mesmo peso (LGPD). Não modal; no DOM logo depois do
 * cabeçalho. Fixo embaixo; estático no fluxo abaixo de 340 px ou com pouca altura (CSS).
 * Enquanto fixo, a altura vai para --cookie-h (scroll-padding-bottom, classe com-cookie).
 * Depois da escolha, o foco volta ao elemento de antes do banner, ou ao conteúdo.
 */
@Component
class CookieBanner extends Vue {
  montado = false
  observador: ObservadorTamanho | null = null
  focoAnterior: El | null = null

  get visivel() {
    return this.montado && consentStore.necessario && !consentStore.state.decided
  }
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get privacidade() {
    return percorsoIn(PAGINA_PRIVACIDADE, contentStore.lingua)
  }
  mounted() {
    this.montado = true
    this.$nextTick(() => {
      const el = this.$refs.caixa as El | undefined
      if (!el || !('ResizeObserver' in window)) return
      this.observador = new window.ResizeObserver(() => this.medir(el))
      this.observador.observe(el)
      this.medir(el)
    })
  }
  medir(el: El) {
    const fixo = window.getComputedStyle(el).position === 'fixed'
    const html = document.documentElement
    html.classList.toggle('com-cookie', fixo)
    if (fixo) html.style.setProperty('--cookie-h', `${el.offsetHeight}px`)
    else html.style.removeProperty('--cookie-h')
  }
  onFocusIn(e: EventoFoco) {
    const caixa = this.$refs.caixa as El | undefined
    const de = e.relatedTarget as El | null
    if (de && caixa && !caixa.contains(de)) this.focoAnterior = de
  }
  liberar() {
    this.observador?.disconnect()
    this.observador = null
    document.documentElement.style.removeProperty('--cookie-h')
    document.documentElement.classList.remove('com-cookie')
  }
  devolverFoco() {
    const anterior = this.focoAnterior
    this.$nextTick(() => {
      const alvo =
        anterior && document.contains(anterior)
          ? anterior
          : document.getElementById(ANCORA_CONTEUDO)
      alvo?.focus({ preventScroll: true })
    })
  }
  beforeUnmount() {
    this.liberar()
  }
  aceitar() {
    this.liberar()
    consentStore.accept()
    this.devolverFoco()
  }
  recusar() {
    this.liberar()
    consentStore.reject()
    this.devolverFoco()
  }
}
export default toNative(CookieBanner)
</script>
