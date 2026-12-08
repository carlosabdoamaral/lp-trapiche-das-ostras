<template>
  <section id="avaliacoes" class="secao avaliacoes">
    <div class="container avaliacoes__grade">
      <div class="avaliacoes__notas">
        <h2 class="titulo-secao">{{ a.titulo }}</h2>
        <ul v-if="notas.length" class="notas">
          <li v-for="n in notas" :key="n.plataforma" class="nota">
            <span class="nota__numero">{{ n.valor }}</span>
            <span class="nota__texto">
              <Estrelas :nota="n.nota" />
              <span class="nota__plataforma">{{ n.plataforma }}</span>
              <span>{{ n.total }}</span>
            </span>
          </li>
        </ul>
        <p v-if="contagem" class="nota__contagem">{{ contagem }}</p>
      </div>
      <div class="avaliacoes__citacoes">
        <CitacaoAvaliacao v-for="(c, i) in citacoes" :key="c.id" :c="c" :destaque="i === 0" />
        <p v-if="google" class="avaliacoes__link">
          <LinkExterno :href="google.url" :texto="a.linkTexto" @abrir="onLink" />
        </p>
      </div>
    </div>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import Estrelas from '../ui/Estrelas.vue'
import LinkExterno from '../ui/LinkExterno.vue'
import CitacaoAvaliacao from '../ui/CitacaoAvaliacao.vue'
import { contentStore } from '../../stores/content.store'
import { formatarNota, formatarNumero, rotulo } from '../../services/etichette'
import { formatarDataLonga } from '../../services/orari'
import { track } from '../../services/analytics'
import { citacoesAvulsas } from '../../services/avaliacoes'

/**
 * Avaliações (ux 5.5): notas do Google e do Tripadvisor em texto, data da contagem, citações
 * não usadas em O que servimos (a primeira com ênfase) e link para a ficha do Google.
 */
@Component({ components: { Estrelas, LinkExterno, CitacaoAvaliacao } })
class AvaliacoesSection extends Vue {
  get a() {
    return contentStore.site.avaliacoes
  }
  get notas() {
    const lang = contentStore.htmlLang
    return this.a.notas.map((n) => ({
      ...n,
      valor: formatarNota(n.nota, lang),
      total: rotulo(contentStore.site, 'notaTotal', { total: formatarNumero(n.total, lang) }),
    }))
  }
  get contagem() {
    const d = this.a.notas[0]?.dataConsulta
    return d
      ? rotulo(contentStore.site, 'notasContagem', {
          data: formatarDataLonga(d, contentStore.htmlLang),
        })
      : ''
  }
  get citacoes() {
    return citacoesAvulsas(contentStore.site)
  }
  get google() {
    return this.a.notas.find((n) => n.plataforma === 'Google')
  }
  onLink() {
    track('review_link_click', { origem: 'google', secao: 'avaliacoes' })
  }
}
export default toNative(AvaliacoesSection)
</script>
