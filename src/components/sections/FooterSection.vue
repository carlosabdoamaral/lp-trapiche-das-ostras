<template>
  <footer class="rodape">
    <div class="container rodape__grade">
      <div class="rodape__marca">
        <img
          class="rodape__logo"
          :src="logo(96)"
          :srcset="`${logo(96)} 96w, ${logo(128)} 128w`"
          sizes="96px"
          alt=""
          width="96"
          height="96"
          loading="lazy"
          decoding="async"
        />
        <p class="rodape__nome">{{ site.empresa.nome }}</p>
        <p class="rodape__desde">{{ desde }}</p>
      </div>
      <div>
        <h2 class="rodape__rotulo">{{ t('rodapeEndereco') }}</h2>
        <p :lang="langEndereco">{{ endereco }}</p>
        <h2 class="rodape__rotulo">{{ t('rodapeContato') }}</h2>
        <ul class="rodape__links">
          <li>
            <a class="tel" :href="tel" @click="onTel">{{ site.contato.telefone }}</a>
          </li>
          <li>
            <LinkExterno
              :href="site.contato.instagram"
              :texto="t('instagram')"
              @abrir="onInstagram"
            />
          </li>
        </ul>
      </div>
      <div>
        <h2 class="rodape__rotulo">{{ t('rodapeHorario') }}</h2>
        <ul class="rodape__horario">
          <li v-for="l in linhas" :key="l">{{ l }}</li>
        </ul>
        <p v-if="temporada" class="rodape__suave">{{ temporada.rotulo }}: {{ temporada.texto }}</p>
        <h2 id="rodape-idiomas" class="rodape__rotulo">{{ t('rodapeIdiomas') }}</h2>
        <SeletorIdioma completo rotulo-id="rodape-idiomas" />
        <p class="rodape__privacidade">
          <RouterLink :to="privacidade">{{ t('privacidade') }}</RouterLink>
        </p>
      </div>
    </div>
    <div class="container rodape__base">
      <p>© {{ ano }} {{ site.empresa.nome }}</p>
      <p v-if="avisoPrevia" class="rodape__previa">{{ avisoPrevia }}</p>
    </div>
  </footer>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import LinkExterno from '../ui/LinkExterno.vue'
import SeletorIdioma from '../ui/SeletorIdioma.vue'
import { contentStore } from '../../stores/content.store'
import { uiStore } from '../../stores/ui.store'
import { etichetta, linhasHorario, rotulo } from '../../services/etichette'
import { phoneLink } from '../../services/contact'
import { enderecoCompleto, langEndereco } from '../../services/endereco'
import { textosTemporada } from '../../services/orari'
import { track } from '../../services/analytics'
import type { ChiaveEtichetta } from '../../config/etichette'
import { PAGINA_PRIVACIDADE, percorsoIn } from '../../config/lingue'
import config from '../../../site.config.ts'

/** Rodapé (ux 5.11): marca, endereço, contato, horário (temporada enquanto vale), idiomas. */
@Component({ components: { LinkExterno, SeletorIdioma } })
class FooterSection extends Vue {
  get site() {
    return contentStore.site
  }
  t(k: ChiaveEtichetta) {
    return etichetta(this.site, k)
  }
  /** Ano de `hoje` (data do build, depois o dia real), não do relógio do servidor (D15). */
  get ano() {
    return uiStore.state.hoje.slice(0, 4)
  }
  get desde() {
    return rotulo(this.site, 'rodapeDesde', { ano: this.site.empresa.fundacao })
  }
  get endereco() {
    return enderecoCompleto(this.site.localizacao)
  }
  get langEndereco() {
    return langEndereco(contentStore.htmlLang)
  }
  /** Prévia não oficial (D27): só na versão de demonstração (noindex). */
  get avisoPrevia() {
    return config.noindex ? (this.site.avisoPrevia ?? '') : ''
  }
  get temporada() {
    return textosTemporada(this.site, uiStore.state.hoje, contentStore.htmlLang)
  }
  get linhas() {
    return linhasHorario(this.site, contentStore.htmlLang)
  }
  get privacidade() {
    return percorsoIn(PAGINA_PRIVACIDADE, contentStore.lingua)
  }
  get tel() {
    return phoneLink(this.site.contato.telefone)
  }
  logo(l: number) {
    return `${import.meta.env.BASE_URL}img/logo-circulo-${l}.webp`
  }
  onTel() {
    track('cta_click', { cta_id: 'tel', secao: 'rodape' })
  }
  onInstagram() {
    track('cta_click', { cta_id: 'instagram', secao: 'rodape' })
  }
}
export default toNative(FooterSection)
</script>
