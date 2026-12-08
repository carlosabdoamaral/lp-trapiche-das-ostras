<template>
  <section v-if="a" id="ambiente" class="secao ambiente">
    <div class="container ambiente__grade">
      <div class="ambiente__texto">
        <p class="sobretitulo">{{ a.rotulo }}</p>
        <h2 class="titulo-secao">{{ a.titulo }}</h2>
        <p class="ambiente__paragrafo">{{ a.texto }}</p>
      </div>
      <figure class="ambiente__fachada">
        <FotoPrato :foto="a.fotoFachada" sizes="(min-width: 56.25rem) 40vw, 80vw" />
      </figure>
    </div>
    <figure class="ambiente__deck">
      <FotoPrato :foto="a.foto" sizes="100vw" />
    </figure>
  </section>
</template>

<script lang="ts">
import { Component, Vue, toNative } from 'vue-facing-decorator'
import FotoPrato from '../ui/FotoPrato.vue'
import { contentStore } from '../../stores/content.store'

/** O lugar: rótulo, título, texto, fachada e o deck sobre o mar em largura total. */
@Component({ components: { FotoPrato } })
class AmbienteSection extends Vue {
  get a() {
    return contentStore.site.ambiente
  }
}
export default toNative(AmbienteSection)
</script>
