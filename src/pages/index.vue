<template>
  <main :id="ancoraConteudo" tabindex="-1">
    <component :is="sec.component" v-for="sec in list" :key="sec.id" />
  </main>
</template>

<script lang="ts">
import { Component, Setup, Vue, toNative } from 'vue-facing-decorator'
import { useHead } from '@unhead/vue'
import { contentStore, lingueDisponibili } from '../stores/content.store'
import { uiStore } from '../stores/ui.store'
import { activeSections } from '../config/sections'
import { ANCORA_CONTEUDO } from '../config/ancore'
import { buildHead } from '../services/seo'

@Component
class IndexPage extends Vue {
  // Head com o `hoje` do build (D24): robôs leem o HTML pré-renderizado.
  @Setup(() =>
    useHead(
      buildHead(
        contentStore.site,
        '/',
        contentStore.site.seo.titulo,
        contentStore.lingua,
        lingueDisponibili,
        uiStore.state.hoje,
      ),
    ),
  )
  head!: unknown

  readonly ancoraConteudo = ANCORA_CONTEUDO

  get list() {
    return activeSections(contentStore.site, uiStore.state.hoje)
  }
}
export default toNative(IndexPage)
</script>
