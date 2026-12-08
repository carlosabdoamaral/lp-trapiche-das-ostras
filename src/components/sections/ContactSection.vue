<template>
  <section :id="ancora" class="secao secao--toalha cta-final">
    <div class="container cta-final__bloco">
      <span class="linha-agua linha-agua--curta" aria-hidden="true"></span>
      <h2 class="cta-final__titulo">{{ c.titulo }}</h2>
      <p class="cta-final__texto">{{ c.texto }}</p>
      <p class="cta-final__horario">{{ c.horarioCurto }}</p>
      <div class="cta-final__acoes">
        <CtaLink
          cta="whatsapp_mesa"
          secao="cta_final"
          variante="primario-escuro"
          :texto="t('ctaWhatsapp')"
        />
        <CtaLink
          cta="maps_como_chegar"
          secao="cta_final"
          variante="secundario-escuro"
          :texto="t('ctaComoChegar')"
        />
      </div>
      <ProofLine />
    </div>
    <span class="guarda-corpo guarda-corpo--escuro" aria-hidden="true"></span>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import CtaLink from '../ui/CtaLink.vue'
import ProofLine from '../ui/ProofLine.vue'
import { contentStore } from '../../stores/content.store'
import { etichetta } from '../../services/etichette'
import type { ChiaveEtichetta } from '../../config/etichette'
import { ANCORA_CTA_FINAL } from '../../config/ancore'

/**
 * CTA final (ux 5.10): convite, lugar, horário curto fixo (ctaFinal.horarioCurto; nunca o
 * horário regular), WhatsApp e Como chegar, prova curta.
 */
@Component({ components: { CtaLink, ProofLine } })
class ContactSection extends Vue {
  readonly ancora = ANCORA_CTA_FINAL
  get c() {
    return contentStore.site.ctaFinal
  }
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
}
export default toNative(ContactSection)
</script>
