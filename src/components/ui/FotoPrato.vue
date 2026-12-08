<template>
  <picture>
    <source type="image/avif" :srcset="srcset('avif')" :sizes="sizes" />
    <source type="image/webp" :srcset="srcset('webp')" :sizes="sizes" />
    <img
      :src="url(foto.src)"
      :alt="alt"
      :width="foto.largura"
      :height="foto.altura"
      :loading="prioridade ? undefined : 'lazy'"
      :fetchpriority="prioridade ? 'high' : undefined"
      decoding="async"
    />
  </picture>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import type { Foto } from '../../types/content'

/** Variante intermediária: só existe quando a nativa tem ao menos 400 px (scripts/gerar-fotos.py). */
const MEDIA = 360
const LIMITE_MEDIA = 400

/**
 * Foto com variantes avif e webp em 240 px, 360 px e na largura nativa (D21). O conteúdo guarda
 * só o src maior (img/<cena>-<L>.webp); as demais saem do mesmo nome.
 */
@Component
class FotoPrato extends Vue {
  @Prop({ type: Object, required: true }) foto!: Foto
  @Prop({ type: String, required: true }) sizes!: string
  @Prop({ type: Boolean, default: false }) prioridade!: boolean
  /** Alt vazio quando a legenda visível já descreve a foto. */
  @Prop({ type: Boolean, default: false }) decorativa!: boolean

  get alt() {
    return this.decorativa ? '' : this.foto.alt
  }
  url(p: string) {
    return import.meta.env.BASE_URL + p
  }
  srcset(formato: 'avif' | 'webp') {
    const base = this.foto.src.replace(/-\d+\.\w+$/, '')
    const l = this.foto.largura
    const larguras = [240, ...(l >= LIMITE_MEDIA ? [MEDIA] : []), l]
    return larguras.map((w) => `${this.url(`${base}-${w}.${formato}`)} ${w}w`).join(', ')
  }
}
export default toNative(FotoPrato)
</script>
