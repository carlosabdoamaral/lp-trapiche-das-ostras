<template>
  <section id="faq" class="secao faq">
    <div class="container">
      <span class="guarda-corpo" aria-hidden="true"></span>
      <div class="faq__grade">
        <h2 class="titulo-secao">{{ t('faqTitulo') }}</h2>
        <div class="faq__lista">
          <details
            v-for="f in itens"
            :key="f.chave"
            class="faq__item"
            @toggle="onToggle($event, f.id)"
          >
            <summary>
              <span>{{ f.pergunta }}</span><BaseIcon class="faq__icone" name="mais" :size="20" />
            </summary>
            <div class="faq__resposta">
              <p>{{ f.resposta }}</p>
              <p v-if="f.acao && f.href">
                <a
                  class="faq__acao"
                  :href="f.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  @click="onAcao(f.acao.cta)"
                  >{{ f.acao.texto }}<span class="sr-only"> {{ t('novaAba') }}</span></a
                >
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from '../ui/BaseIcon.vue'
import { contentStore } from '../../stores/content.store'
import { uiStore } from '../../stores/ui.store'
import { etichetta } from '../../services/etichette'
import { faqVisiveis } from '../../services/orari'
import { linkCta } from '../../services/contact'
import { track } from '../../services/analytics'
import type { ChiaveEtichetta } from '../../config/etichette'
import type { CtaFaq } from '../../types/content'
import type { Detalhes, Evento } from '../../types/dom'

/**
 * Perguntas frequentes (ux 5.9): todas as visíveis na data, sem compactação (D23), respostas
 * no HTML pré-renderizado. details nativo: resposta fechada fica fora da tabulação.
 * faq_open com o id da pergunta.
 */
@Component({ components: { BaseIcon } })
class FaqSection extends Vue {
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get itens() {
    const s = contentStore.site
    return faqVisiveis(s, uiStore.state.hoje).map((f) => ({
      ...f,
      chave: `${f.id}|${f.exibirDe ?? ''}|${f.exibirAte ?? ''}`,
      href: f.acao ? linkCta(s, f.acao.cta) : '',
    }))
  }
  onAcao(cta: CtaFaq) {
    track('cta_click', { cta_id: cta, secao: 'faq' })
  }
  onToggle(e: Evento, id: string) {
    if ((e.target as Detalhes | null)?.open) track('faq_open', { pergunta_id: id })
  }
}
export default toNative(FaqSection)
</script>
