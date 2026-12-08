<template>
  <section id="delivery" class="secao secao--papel entrega">
    <div class="container entrega__grade">
      <div>
        <svg
          class="onda"
          width="28"
          height="12"
          viewBox="0 0 28 12"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M2 3.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 7 0M5 8.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 7 0"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        </svg>
        <h2 class="entrega__titulo">{{ e.titulo }}</h2>
        <p v-for="l in e.linhas" :key="l">{{ l }}</p>
      </div>
      <div class="entrega__acao">
        <CtaLink cta="whatsapp_entrega" secao="entrega" variante="secundario" :texto="e.cta" />
        <p class="microtexto">{{ e.microtexto }}</p>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import CtaLink from '../ui/CtaLink.vue'
import { contentStore } from '../../stores/content.store'

/** Entrega (ux 5.7): bloco curto, mensagem M2. iFood só em texto (vem do conteúdo). */
@Component({ components: { CtaLink } })
class EntregaSection extends Vue {
  get e() {
    return contentStore.site.entrega
  }
}
export default toNative(EntregaSection)
</script>
