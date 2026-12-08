<template>
  <section :id="ancora" class="hero">
    <div class="container hero__grade">
      <div class="hero__texto">
        <h1 class="hero__titulo">{{ hero.titulo }}</h1>
        <div class="hero__corpo">
          <p class="hero__apoio">{{ hero.apoio }}</p>
          <ProofLine tipo="hero" />
          <p class="hero__horario">{{ hero.horarioCurto }}</p>
          <div class="hero__acoes">
            <CtaLink
              class="hero__cta-principal"
              cta="whatsapp_mesa"
              secao="hero"
              variante="primario"
              :texto="t('ctaWhatsapp')"
            />
            <p class="microtexto hero__micro">{{ hero.microtexto }}</p>
            <CtaLink
              class="hero__cta-secundario"
              cta="maps_como_chegar"
              secao="hero"
              variante="secundario"
              :texto="t('ctaComoChegar')"
            />
          </div>
        </div>
      </div>
      <figure class="hero__foto">
        <FotoPrato
          :foto="hero.foto"
          sizes="(min-width: 56.25rem) 360px, min(60vw, 240px)"
          prioridade
        />
      </figure>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import ProofLine from '../ui/ProofLine.vue'
import CtaLink from '../ui/CtaLink.vue'
import FotoPrato from '../ui/FotoPrato.vue'
import { contentStore } from '../../stores/content.store'
import { etichetta } from '../../services/etichette'
import type { ChiaveEtichetta } from '../../config/etichette'
import { ANCORA_HERO } from '../../config/ancore'

/**
 * Hero (ux 5.3): h1, apoio, prova, horário curto fixo (hero.horarioCurto, igual em todos os
 * estados por data; nunca o horário regular), WhatsApp, microtexto, Como chegar, foto.
 */
@Component({ components: { ProofLine, CtaLink, FotoPrato } })
class HeroSection extends Vue {
  readonly ancora = ANCORA_HERO
  get hero() {
    return contentStore.site.hero
  }
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
}
export default toNative(HeroSection)
</script>
