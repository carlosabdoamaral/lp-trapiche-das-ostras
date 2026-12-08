<template>
  <p v-if="nota" :class="['prova', `prova--${tipo}`]">
    <template v-if="tipo === 'hero'">
      <Estrelas :nota="nota.nota" />
      <strong class="prova__nota">{{ valor }}</strong>
      <span>{{ frase }}</span>
    </template>
    <template v-else>{{ frase }}</template>
  </p>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import Estrelas from './Estrelas.vue'
import { contentStore } from '../../stores/content.store'
import { formatarNota, formatarNumero, rotulo } from '../../services/etichette'

/**
 * Prova social com a nota do Google (avaliacoes.notas, D10 e D18).
 * hero: estrelas + número + "650 avaliações no Google" (provaHero).
 * curta: "4,6 no Google" (provaCurta), colada aos CTAs.
 * Número e frase em texto visível; as estrelas são decorativas (aria-hidden).
 */
@Component({ components: { Estrelas } })
class ProofLine extends Vue {
  @Prop({ type: String, default: 'curta' }) tipo!: 'hero' | 'curta'
  get nota() {
    return contentStore.site.avaliacoes.notas.find((n) => n.plataforma === 'Google')
  }
  get valor() {
    return this.nota ? formatarNota(this.nota.nota, contentStore.htmlLang) : ''
  }
  get frase() {
    const n = this.nota
    if (!n) return ''
    return this.tipo === 'hero'
      ? rotulo(contentStore.site, 'provaHero', {
          total: formatarNumero(n.total, contentStore.htmlLang),
          plataforma: n.plataforma,
        })
      : rotulo(contentStore.site, 'provaCurta', { nota: this.valor, plataforma: n.plataforma })
  }
}
export default toNative(ProofLine)
</script>
