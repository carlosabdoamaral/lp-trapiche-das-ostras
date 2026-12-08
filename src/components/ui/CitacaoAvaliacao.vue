<template>
  <figure :class="['citacao', { 'citacao--destaque': destaque, 'citacao--escuro': escuro }]">
    <p v-if="outroIdioma" class="rotulo">{{ t('citacaoOriginal') }}</p>
    <blockquote :lang="c.idioma" :cite="c.url">
      <p>{{ c.texto }}</p>
    </blockquote>
    <p v-if="outroIdioma && c.traducao" class="citacao__traducao">
      <span class="citacao__rotulo-traducao">{{ t('citacaoTraducao') }}:</span> {{ c.traducao }}
    </p>
    <figcaption class="citacao__assinatura">
      <span class="citacao__autor">{{ c.autor }}</span> · {{ c.plataforma }} · {{ data }}
    </figcaption>
  </figure>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import { contentStore } from '../../stores/content.store'
import { etichetta, rotulo } from '../../services/etichette'
import { formatarMesAno } from '../../services/orari'
import type { ChiaveEtichetta } from '../../config/etichette'
import type { Citacao } from '../../types/content'

/**
 * Citação literal de avaliação (D18). O texto fica no original com lang="pt-BR"; em es/en
 * aparecem o rótulo de original e a tradução livre marcada. Assinatura fora do lang pt-BR,
 * com a data no idioma da página.
 */
@Component
class CitacaoAvaliacao extends Vue {
  @Prop({ type: Object, required: true }) c!: Citacao
  @Prop({ type: Boolean, default: false }) destaque!: boolean
  @Prop({ type: Boolean, default: false }) escuro!: boolean
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get outroIdioma() {
    return this.c.idioma.toLowerCase() !== contentStore.htmlLang.toLowerCase()
  }
  get data() {
    const d = formatarMesAno(this.c.data, contentStore.htmlLang)
    return this.c.dataAproximada ? rotulo(contentStore.site, 'citacaoCerca', { data: d }) : d
  }
}
export default toNative(CitacaoAvaliacao)
</script>
