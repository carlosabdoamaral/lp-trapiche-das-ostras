<template>
  <header class="cabecalho">
    <div class="container cabecalho__linha">
      <a :href="inicio" class="marca" @click="onMarca">
        <img
          class="marca__logo"
          :src="logo(64)"
          :srcset="`${logo(48)} 48w, ${logo(64)} 64w, ${logo(96)} 96w, ${logo(128)} 128w`"
          sizes="(min-width: 56.25rem) 56px, 44px"
          width="44"
          height="44"
          alt=""
        />
        <span class="marca__nome sr-only-mobile">{{ site.empresa.nome }}</span>
      </a>

      <nav v-if="menu.length" class="nav-linha" :aria-label="t('menuAria')">
        <ul>
          <li v-for="m in menu" :key="m.id">
            <a :href="m.href" @click="onItem($event, m.id)">{{ m.testo }}</a>
          </li>
        </ul>
      </nav>

      <div class="cabecalho__acoes">
        <SeletorIdioma />
        <CtaLink
          cta="whatsapp_mesa"
          secao="header"
          variante="compacto"
          compacto
          :texto="t('ctaWhatsapp')"
        />
      </div>

      <details
        v-if="menu.length"
        ref="menu"
        class="menu"
        @toggle="onToggle"
        @keydown.esc="fechar(true)"
        @focusout="onFocusOut"
      >
        <summary class="menu__botao">
          <BaseIcon class="menu__icone menu__icone--abrir" name="menu" :size="20" />
          <BaseIcon class="menu__icone menu__icone--fechar" name="fechar" :size="20" />
          <span class="menu__texto">{{ t('menu') }}</span>
        </summary>
        <nav class="menu__painel" :aria-label="t('menuAria')">
          <ul>
            <li v-for="m in menu" :key="m.id">
              <a :href="m.href" @click="onItem($event, m.id)">{{ m.testo }}</a>
            </li>
          </ul>
        </nav>
      </details>
    </div>
  </header>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from './BaseIcon.vue'
import CtaLink from './CtaLink.vue'
import SeletorIdioma from './SeletorIdioma.vue'
import { contentStore } from '../../stores/content.store'
import { uiStore } from '../../stores/ui.store'
import { etichetta } from '../../services/etichette'
import type { ChiaveEtichetta } from '../../config/etichette'
import { ANCORA_HERO } from '../../config/ancore'
import { paginaDaPercorso, percorsoIn } from '../../config/lingue'
import { navSections } from '../../config/sections'

import type { Detalhes, El, EventoFoco, EventoMouse, No } from '../../types/dom'

/**
 * Cabeçalho: logo, menu de seções (details fechado no HTML, funciona sem JavaScript),
 * seletor de idioma e atalho de WhatsApp. Não fixo no celular; fixo a partir de 900 px (CSS).
 * Links em linha a partir de 1200 px; abaixo disso, no painel do Menu.
 */
@Component({ components: { BaseIcon, CtaLink, SeletorIdioma } })
class SiteHeader extends Vue {
  get site() {
    return contentStore.site
  }
  t(k: ChiaveEtichetta) {
    return etichetta(this.site, k)
  }
  get naHome() {
    return paginaDaPercorso(this.$route?.path ?? '/') === '/'
  }
  /** Fora da home, logo e menu levam à home (carga completa) com a âncora. */
  get prefisso() {
    return this.naHome
      ? ''
      : import.meta.env.BASE_URL.replace(/\/$/, '') + percorsoIn('/', contentStore.lingua)
  }
  get inicio() {
    return this.naHome ? `#${ANCORA_HERO}` : this.prefisso
  }
  get menu() {
    return navSections(this.site, uiStore.state.hoje).map((s) => ({
      id: s.id,
      href: `${this.prefisso}#${s.id}`,
      testo: this.t(s.navKey),
    }))
  }
  logo(l: number) {
    return `${import.meta.env.BASE_URL}img/logo-circulo-${l}.webp`
  }

  get detalhes() {
    return this.$refs.menu as Detalhes | undefined
  }
  onToggle() {
    const aberto = !!this.detalhes?.open
    uiStore.setMenuAberto(aberto)
    if (aberto) document.addEventListener('click', this.onCliqueFora)
    else document.removeEventListener('click', this.onCliqueFora)
  }
  /** Clique fora do painel fecha o menu (o painel cobre o topo da página de 900 a 1199 px). */
  onCliqueFora(e: EventoMouse) {
    const alvo = e.target as No | null
    if (alvo && !this.detalhes?.contains(alvo)) this.fechar()
  }
  beforeUnmount() {
    document.removeEventListener('click', this.onCliqueFora)
  }
  fechar(devolverFoco = false) {
    const d = this.detalhes
    if (!d?.open) return
    d.open = false
    uiStore.setMenuAberto(false)
    if (devolverFoco) d.querySelector('summary')?.focus()
  }
  onFocusOut(e: EventoFoco) {
    const destino = e.relatedTarget as No | null
    if (destino && !this.detalhes?.contains(destino)) this.fechar()
  }
  onMarca(e: EventoMouse) {
    if (this.naHome) this.irPara(e, ANCORA_HERO, false)
  }
  onItem(e: EventoMouse, id: string) {
    if (this.naHome) this.irPara(e, id, true)
  }
  /** Fecha o painel, rola até a seção (sem forçar suavidade) e leva o foco ao h2. */
  irPara(e: EventoMouse, id: string, focarTitulo: boolean) {
    const alvo = document.getElementById(id)
    if (!alvo) return
    e.preventDefault()
    this.fechar()
    this.$nextTick(() => {
      const suave = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
      alvo.scrollIntoView({ behavior: suave ? 'smooth' : 'auto' })
      window.history.pushState(null, '', `#${id}`)
      const titulo = focarTitulo ? alvo.querySelector<El>('h1, h2') : null
      if (titulo) {
        titulo.setAttribute('tabindex', '-1')
        titulo.focus({ preventScroll: true })
      }
    })
  }
}
export default toNative(SiteHeader)
</script>
