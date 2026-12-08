<template>
  <section id="destaques" class="secao secao--toalha servimos">
    <div class="container">
      <h2 class="titulo-secao">{{ s.titulo }}</h2>
      <p class="servimos__intro">{{ s.intro }}</p>

      <div
        v-for="g in grupos"
        :key="g.id"
        :class="['servimos__grupo', `servimos__grupo--${g.tipo}`]"
      >
        <!-- Lista de preparos: cartão de papel sobre a toalha (diretrizes 5.6) -->
        <template v-if="g.tipo === 'lista'">
          <div class="cartao-papel">
            <h3 class="cartao-papel__titulo">{{ g.titulo }}</h3>
            <p v-if="g.texto" class="servimos__texto">{{ g.texto }}</p>
            <ul class="cartao-papel__itens">
              <li v-for="i in g.itens" :key="i.nome" :class="{ 'is-destaque': i.destaque }">
                <span class="cartao-papel__nome">{{ i.nome }}</span>
                <span class="cartao-papel__descricao">{{ i.descricao }}</span>
              </li>
            </ul>
            <p v-if="g.tambem" class="cartao-papel__tambem">{{ g.tambem }}</p>
          </div>
          <CitacaoAvaliacao v-if="g.citacao" :c="g.citacao" escuro />
        </template>

        <!-- Fotos de pratos dissolvidas na toalha (diretrizes 5.5) -->
        <template v-else-if="g.tipo === 'fotos'">
          <h3 class="titulo-grupo">{{ g.titulo }}</h3>
          <p v-if="g.texto" class="servimos__texto">{{ g.texto }}</p>
          <ul class="pratos">
            <li v-for="f in g.fotos" :key="f.src">
              <figure :class="['prato', `prato--${cena(f.src)}`]">
                <FotoPrato
                  :foto="f"
                  sizes="(min-width: 56.25rem) 240px, (min-width: 21.25rem) 45vw, 240px"
                  :decorativa="f.alt === f.legenda"
                />
                <figcaption>{{ f.legenda }}</figcaption>
              </figure>
            </li>
          </ul>
          <div v-if="g.tambem || g.citacao" class="servimos__tambem">
            <p v-if="g.tambem">{{ g.tambem }}</p>
            <CitacaoAvaliacao v-if="g.citacao" :c="g.citacao" escuro />
          </div>
        </template>

        <!-- Grupo só com texto -->
        <template v-else>
          <h3 class="titulo-grupo">{{ g.titulo }}</h3>
          <p v-if="g.texto" class="servimos__texto">{{ g.texto }}</p>
          <p v-if="g.tambem">{{ g.tambem }}</p>
          <CitacaoAvaliacao v-if="g.citacao" :c="g.citacao" escuro />
        </template>
      </div>

      <div class="servimos__acao">
        <CtaLink
          cta="whatsapp_mesa"
          secao="servimos"
          variante="primario-escuro"
          :texto="t('ctaWhatsapp')"
        />
        <p class="microtexto">{{ s.microtexto }}</p>
        <ProofLine />
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import CtaLink from '../ui/CtaLink.vue'
import ProofLine from '../ui/ProofLine.vue'
import FotoPrato from '../ui/FotoPrato.vue'
import CitacaoAvaliacao from '../ui/CitacaoAvaliacao.vue'
import { contentStore } from '../../stores/content.store'
import { etichetta } from '../../services/etichette'
import { gruposComConteudo } from '../../services/servimos'
import type { ChiaveEtichetta } from '../../config/etichette'

/**
 * O que servimos (ux 5.4): grupos do conteúdo, cada um com lista (cartão de papel), fotos ou
 * texto, e a citação referenciada por citacaoId (D18). Sem preço.
 */
@Component({ components: { CtaLink, ProofLine, FotoPrato, CitacaoAvaliacao } })
class ServimosSection extends Vue {
  get s() {
    return contentStore.site.servimos
  }
  t(k: ChiaveEtichetta) {
    return etichetta(contentStore.site, k)
  }
  get grupos() {
    const citacoes = contentStore.site.avaliacoes.citacoes
    return gruposComConteudo(contentStore.site).map((g) => ({
      ...g,
      tipo: g.itens?.length ? 'lista' : g.fotos?.length ? 'fotos' : 'texto',
      citacao: g.citacaoId ? citacoes.find((c) => c.id === g.citacaoId) : undefined,
    }))
  }
  /** Nome da cena (img/peixe-grelhado-513.webp -> peixe-grelhado): recorte e largura por foto. */
  cena(src: string) {
    return src.replace(/^img\//, '').replace(/-\d+\.\w+$/, '')
  }
}
export default toNative(ServimosSection)
</script>
