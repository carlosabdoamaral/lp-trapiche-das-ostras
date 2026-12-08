<template>
  <a
    class="link-externo"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    @click="$emit('abrir')"
    >{{ texto }}<BaseIcon name="externo" :size="12" /><span class="sr-only"> {{ novaAba }}</span></a
  >
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from './BaseIcon.vue'
import { contentStore } from '../../stores/content.store'
import { etichetta } from '../../services/etichette'

/** Link de texto para fora do site (Instagram, avaliações), com ícone e aviso de nova aba. */
@Component({ components: { BaseIcon }, emits: ['abrir'] })
class LinkExterno extends Vue {
  @Prop({ type: String, required: true }) href!: string
  @Prop({ type: String, required: true }) texto!: string
  get novaAba() {
    return etichetta(contentStore.site, 'novaAba')
  }
}
export default toNative(LinkExterno)
</script>
