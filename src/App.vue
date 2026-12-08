<template>
  <a class="pular" :href="`#${ancoraConteudo}`">{{ pular }}</a>
  <FaixaSazonal v-if="naHome" />
  <SiteHeader />
  <CookieBanner />
  <RouterView />
  <FooterSection />
  <StickyCta v-if="naHome" />
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import SiteHeader from './components/ui/SiteHeader.vue'
import FaixaSazonal from './components/ui/FaixaSazonal.vue'
import FooterSection from './components/sections/FooterSection.vue'
import CookieBanner from './components/ui/CookieBanner.vue'
import StickyCta from './components/ui/StickyCta.vue'
import { initAnalytics } from './services/analytics'
import { iniciarRevelar } from './services/revelar'
import { hojeNoFuso } from './services/orari'
import { contentStore } from './stores/content.store'
import { uiStore } from './stores/ui.store'
import { etichetta } from './services/etichette'
import { paginaDaPercorso } from './config/lingue'
import { ANCORA_CONTEUDO } from './config/ancore'

/**
 * Casca da página: pular conteúdo (primeiro focável), faixa sazonal (só na home), cabeçalho,
 * banner de cookies logo depois dele, página, rodapé e barra fixa (só na home).
 * No mounted, `hoje` passa da data do build para o dia real em America/Sao_Paulo (D15).
 */
@Component({ components: { SiteHeader, FaixaSazonal, FooterSection, CookieBanner, StickyCta } })
class App extends Vue {
  readonly ancoraConteudo = ANCORA_CONTEUDO
  get pular() {
    return etichetta(contentStore.site, 'pularConteudo')
  }
  get naHome() {
    return paginaDaPercorso(this.$route?.path ?? '/') === '/'
  }
  mounted() {
    uiStore.setHoje(hojeNoFuso(new Date()))
    initAnalytics()
    this.$nextTick(() => requestAnimationFrame(iniciarRevelar))
  }
}
export default toNative(App)
</script>
