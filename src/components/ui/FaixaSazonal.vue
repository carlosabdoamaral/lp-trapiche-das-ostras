<template>
  <aside v-if="item" class="faixa" :aria-label="t('faixaAria')">
    <a :class="['faixa__link', `faixa__link--${item.tema}`]" :href="`#${destino}`" @click="onClick">
      <span>{{ texto }}</span>
      <BaseIcon name="seta" :size="16" />
    </a>
  </aside>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from './BaseIcon.vue'
import { contentStore } from '../../stores/content.store'
import { uiStore } from '../../stores/ui.store'
import { faixaAtual, festasVisiveis, preencherSazonal } from '../../services/orari'
import { track } from '../../services/analytics'
import { etichetta } from '../../services/etichette'
import { ANCORA_FESTAS, ANCORA_HORARIO } from '../../config/ancore'
import type { ChiaveEtichetta } from '../../config/etichette'

/**
 * Faixa sazonal antes do cabeçalho (seções 8 e 15). Rola com a página; altura reservada no CSS.
 * Item pela data (`hoje`); link para #eventos (festas) ou #horario. Some quando não há item.
 */
@Component({ components: { BaseIcon } })
class FaixaSazonal extends Vue {
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get item() {
    return faixaAtual(contentStore.site, uiStore.state.hoje)
  }
  get destino() {
    const festas =
      this.item?.tema === 'festas' && festasVisiveis(contentStore.site, uiStore.state.hoje)
    return festas ? ANCORA_FESTAS : ANCORA_HORARIO
  }
  get texto() {
    return this.item
      ? preencherSazonal(this.item.texto, contentStore.site, contentStore.htmlLang)
      : ''
  }
  onClick() {
    if (this.item) track('banner_click', { tema: this.item.tema })
  }
}
export default toNative(FaixaSazonal)
</script>
