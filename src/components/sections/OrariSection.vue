<template>
  <section id="horario" class="secao visita">
    <div class="container">
      <span class="linha-agua linha-agua--curta" aria-hidden="true"></span>
      <h2 class="titulo-secao">{{ v.titulo }}</h2>
      <div class="visita__grade">
        <div class="visita__horario">
          <h3 class="titulo-grupo">{{ v.tituloHorario }}</h3>
          <div v-if="temporada" class="temporada">
            <p class="rotulo">{{ temporada.rotulo }}</p>
            <p class="temporada__texto">{{ temporada.texto }}</p>
          </div>
          <p v-if="temporada" class="rotulo rotulo--suave">{{ temporada.rotuloRegular }}</p>
          <ul class="horario-regular">
            <li v-for="l in linhas" :key="l">{{ l }}</li>
          </ul>
        </div>
        <div :id="ancoraComoChegar" class="visita__chegar">
          <h3 class="titulo-grupo">{{ v.tituloComoChegar }}</h3>
          <p class="endereco" :lang="langEndereco">{{ endereco }}</p>
          <div class="visita__acoes">
            <CtaLink
              cta="maps_como_chegar"
              secao="como_chegar"
              variante="primario"
              :texto="t('ctaComoChegar')"
            />
            <button v-if="podeCopiar" type="button" class="btn btn--texto copiar" @click="copiar">
              <BaseIcon :name="copiado ? 'check' : 'copiar'" :size="20" />
              <span class="copiar__rotulos">
                <span :class="{ 'is-oculto': copiado }">{{ t('copiarEndereco') }}</span>
                <span :class="{ 'is-oculto': !copiado }">{{ t('enderecoCopiado') }}</span>
              </span>
            </button>
          </div>
          <span class="sr-only" aria-live="polite">{{ anuncio }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from '../ui/BaseIcon.vue'
import CtaLink from '../ui/CtaLink.vue'
import { contentStore } from '../../stores/content.store'
import { uiStore } from '../../stores/ui.store'
import { etichetta, linhasHorario } from '../../services/etichette'
import { textosTemporada } from '../../services/orari'
import { enderecoCompleto, langEndereco } from '../../services/endereco'
import { track } from '../../services/analytics'
import type { ChiaveEtichetta } from '../../config/etichette'
import { ANCORA_COMO_CHEGAR } from '../../config/ancore'

/**
 * Horário e como chegar (ux 5.8). Temporada enquanto vale (fase pela data), horário regular
 * sem fechamento (dia fechado com horarioFechado). Endereço em pt-BR nos três idiomas.
 * "Copiar endereço" só existe com a área de transferência (mounted); cta_click depois de copiar.
 * Coordenadas nunca são exibidas (portão 2).
 */
@Component({ components: { BaseIcon, CtaLink } })
class OrariSection extends Vue {
  readonly ancoraComoChegar = ANCORA_COMO_CHEGAR
  podeCopiar = false
  copiado = false
  anuncio = ''
  timer: number | null = null

  get v() {
    return contentStore.site.visita
  }
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get temporada() {
    return textosTemporada(contentStore.site, uiStore.state.hoje, contentStore.htmlLang)
  }
  get linhas() {
    return linhasHorario(contentStore.site, contentStore.htmlLang)
  }
  get endereco() {
    return enderecoCompleto(contentStore.site.localizacao)
  }
  get langEndereco() {
    return langEndereco(contentStore.htmlLang)
  }
  mounted() {
    this.podeCopiar = !!window.navigator.clipboard?.writeText && window.isSecureContext
  }
  beforeUnmount() {
    if (this.timer) window.clearTimeout(this.timer)
  }
  async copiar() {
    try {
      await window.navigator.clipboard.writeText(this.endereco)
    } catch {
      return // falhou: nada muda, o endereço continua selecionável
    }
    track('cta_click', { cta_id: 'copiar_endereco', secao: 'como_chegar' })
    this.copiado = true
    // Esvazia e escreve no quadro seguinte: uma segunda cópia também é anunciada.
    this.anuncio = ''
    window.requestAnimationFrame(() => (this.anuncio = this.t('enderecoCopiado')))
    if (this.timer) window.clearTimeout(this.timer)
    this.timer = window.setTimeout(() => {
      this.copiado = false
      this.anuncio = ''
    }, 3000)
  }
}
export default toNative(OrariSection)
</script>
