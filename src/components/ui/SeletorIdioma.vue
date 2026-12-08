<template>
  <nav
    :class="['idiomas', { 'idiomas--completo': completo }]"
    :aria-label="rotuloId ? undefined : aria"
    :aria-labelledby="rotuloId || undefined"
  >
    <ul>
      <li v-for="l in lingue" :key="l.codice">
        <a
          :href="l.href"
          :hreflang="l.htmlLang"
          :lang="l.htmlLang"
          :aria-current="l.attiva ? 'page' : undefined"
          @click="onLingua($event, l.codice)"
          ><template v-if="completo">{{ l.nomeNativo }}</template
          ><template v-else
            >{{ l.codice.toUpperCase() }}<span class="sr-only"> {{ l.nomeNativo }}</span></template
          ></a
        >
      </li>
    </ul>
  </nav>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import { contentStore, lingueDisponibili } from '../../stores/content.store'
import { track } from '../../services/analytics'
import { etichetta } from '../../services/etichette'
import type { Ancora, EventoMouse } from '../../types/dom'
import { LINGUE, paginaDaPercorso, percorsoIn, type Lingua } from '../../config/lingue'

/**
 * Links reais para a mesma página em cada idioma (carga completa: head e lang corretos).
 * No clique, leva o hash atual (ids iguais nos três idiomas, D5). Cabeçalho: código visível
 * (PT ES EN) e nome nativo oculto; rodapé (completo): nome nativo visível.
 */
@Component
class SeletorIdioma extends Vue {
  @Prop({ type: Boolean, default: false }) completo!: boolean
  /** id de um título visível que nomeia o grupo (rodapé); sem ele, aria-label. */
  @Prop({ type: String, default: '' }) rotuloId!: string

  get aria() {
    return etichetta(contentStore.site, this.completo ? 'rodapeIdiomas' : 'idiomaAria')
  }
  get lingue() {
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    const pagina = paginaDaPercorso(this.$route?.path ?? '/')
    return LINGUE.filter((l) => lingueDisponibili.includes(l.codice)).map((l) => ({
      ...l,
      href: base + percorsoIn(pagina, l.codice),
      attiva: l.codice === contentStore.lingua,
    }))
  }
  onLingua(e: EventoMouse, para: Lingua) {
    const de = contentStore.lingua
    if (de !== para) track('lang_switch', { de, para })
    const a = e.currentTarget as Ancora | null
    const hash = window.location.hash
    if (a && hash && !a.href.includes('#')) a.href = a.href + hash
  }
}
export default toNative(SeletorIdioma)
</script>
