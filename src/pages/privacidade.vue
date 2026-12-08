<template>
  <main :id="ancoraConteudo" class="secao privacidade" tabindex="-1">
    <div class="container privacidade__coluna">
      <p class="privacidade__voltar">
        <RouterLink :to="home">{{ t('privacidadeVoltar') }}</RouterLink>
      </p>
      <p v-if="aviso" class="privacidade__aviso">{{ aviso }}</p>
      <h1 class="privacidade__titulo">{{ t('privacidadeTitulo') }}</h1>
      <p class="privacidade__data">
        <time :datetime="site.privacidade.atualizadoEm">{{ atualizada }}</time>
      </p>
      <p>{{ intro }}</p>
      <h2>{{ t('privacidadeDadosTitulo') }}</h2>
      <p>{{ t('privacidadeDados') }}</p>
      <h2>{{ t('privacidadeCookiesTitulo') }}</h2>
      <p>{{ t('privacidadeCookies') }}</p>
      <h2>{{ t('privacidadeDireitosTitulo') }}</h2>
      <p>{{ t('privacidadeDireitos') }}</p>
      <h2>{{ t('privacidadeResponsavelTitulo') }}</h2>
      <p>
        {{ site.empresa.nome }}<br /><span :lang="langEndereco">{{ endereco }}</span>
      </p>
      <p class="privacidade__voltar">
        <RouterLink :to="home">{{ t('privacidadeVoltar') }}</RouterLink>
      </p>
    </div>
  </main>
</template>

<script lang="ts">
import { Component, Setup, Vue, toNative } from 'vue-facing-decorator'
import { useHead } from '@unhead/vue'
import config from '../../site.config.ts'
import { contentStore, lingueDisponibili } from '../stores/content.store'
import { uiStore } from '../stores/ui.store'
import { buildHead } from '../services/seo'
import { etichetta, rotulo } from '../services/etichette'
import { enderecoCompleto, langEndereco } from '../services/endereco'
import { formatarDataLonga } from '../services/orari'
import type { ChiaveEtichetta } from '../config/etichette'
import { PAGINA_PRIVACIDADE, percorsoIn } from '../config/lingue'
import { ANCORA_CONTEUDO } from '../config/ancore'

/** Privacidade (D26): descrição própria no head, data de atualização e aviso de demonstração. */
@Component
class PrivacidadePage extends Vue {
  @Setup(() =>
    useHead(
      buildHead(
        contentStore.site,
        PAGINA_PRIVACIDADE,
        `${etichetta(contentStore.site, 'privacidadeTitulo')} | ${contentStore.site.empresa.nome}`,
        contentStore.lingua,
        lingueDisponibili,
        uiStore.state.hoje,
      ),
    ),
  )
  head!: unknown

  readonly ancoraConteudo = ANCORA_CONTEUDO

  get site() {
    return contentStore.site
  }
  t(k: ChiaveEtichetta) {
    return etichetta(this.site, k)
  }
  get home() {
    return percorsoIn('/', contentStore.lingua)
  }
  get endereco() {
    return enderecoCompleto(this.site.localizacao)
  }
  get langEndereco() {
    return langEndereco(contentStore.htmlLang)
  }
  get intro() {
    return rotulo(this.site, 'privacidadeIntro', { empresa: this.site.empresa.nome })
  }
  get atualizada() {
    return rotulo(this.site, 'privacidadeAtualizadaEm', {
      data: formatarDataLonga(this.site.privacidade.atualizadoEm, contentStore.htmlLang),
    })
  }
  /** Só na versão de demonstração (noindex) e se o conteúdo trouxer o aviso. */
  get aviso() {
    return config.noindex ? (this.site.privacidade.avisoDemonstracao ?? '') : ''
  }
}
export default toNative(PrivacidadePage)
</script>
