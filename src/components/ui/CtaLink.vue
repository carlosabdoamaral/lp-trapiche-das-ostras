<template>
  <a
    v-if="href"
    :class="['btn', `btn--${variante}`]"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    :tabindex="tabindex"
    @click="onClick"
  >
    <BaseIcon :name="icone" :size="20" />
    <span :class="{ 'sr-only-mobile': compacto }">{{ texto }}</span>
    <span class="sr-only"> {{ novaAba }}</span>
  </a>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from './BaseIcon.vue'
import { contentStore } from '../../stores/content.store'
import { linkCta, type CtaLink as CtaLinkId } from '../../services/contact'
import { track, type CtaSecao } from '../../services/analytics'
import { etichetta } from '../../services/etichette'

/**
 * Botão de ação externa (WhatsApp com a mensagem do idioma ou rota no Maps, D19).
 * Sempre em nova aba, com o aviso só para leitor de tela; cta_click com a seção.
 */
@Component({ components: { BaseIcon } })
class CtaLink extends Vue {
  @Prop({ type: String, required: true }) cta!: CtaLinkId
  @Prop({ type: String, required: true }) secao!: CtaSecao
  @Prop({ type: String, required: true }) texto!: string
  /** primario | secundario | primario-escuro | secundario-escuro | dourado | compacto | texto */
  @Prop({ type: String, default: 'primario' }) variante!: string
  /** Texto visível só a partir de 900 px (atalho de ícone no cabeçalho mobile). */
  @Prop({ type: Boolean, default: false }) compacto!: boolean
  @Prop({ type: Number, default: undefined }) tabindex?: number

  get href() {
    return linkCta(contentStore.site, this.cta)
  }
  get icone() {
    return this.cta === 'maps_como_chegar' ? 'rota' : 'whatsapp'
  }
  get novaAba() {
    return etichetta(contentStore.site, 'novaAba')
  }
  onClick() {
    track('cta_click', { cta_id: this.cta, secao: this.secao })
  }
}
export default toNative(CtaLink)
</script>
