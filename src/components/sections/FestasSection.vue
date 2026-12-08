<template>
  <section v-if="e" id="eventos" class="secao secao--profunda festas">
    <div class="container festas__grade">
      <div>
        <h2 class="festas__titulo">{{ e.titulo }}</h2>
        <p class="festas__convite">{{ e.convite }}</p>
        <ul class="festas__tipos">
          <li v-for="tipo in e.tipos" :key="tipo">{{ tipo }}</li>
        </ul>
      </div>
      <div class="festas__acao">
        <p class="festas__horario">{{ horario }}</p>
        <p class="festas__chamada">{{ e.chamada }}</p>
        <CtaLink cta="whatsapp_festas" secao="festas" variante="dourado" :texto="e.cta" />
        <p class="microtexto">{{ e.microtexto }}</p>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import CtaLink from '../ui/CtaLink.vue'
import { contentStore } from '../../stores/content.store'
import { uiStore } from '../../stores/ui.store'
import { faseTemporada, preencherSazonal } from '../../services/orari'

/** Festas de fim de ano (ux 5.6), até eventos.exibirAte. Horário pela fase da temporada. */
@Component({ components: { CtaLink } })
class FestasSection extends Vue {
  get e() {
    return contentStore.site.eventos
  }
  get horario() {
    const s = contentStore.site
    if (!this.e) return ''
    const fase = faseTemporada(s.horariosEspeciais?.[0], uiStore.state.hoje)
    const texto = fase === 'antes' ? this.e.horarioAntes : this.e.horarioDurante
    return preencherSazonal(texto, s, contentStore.htmlLang)
  }
}
export default toNative(FestasSection)
</script>
