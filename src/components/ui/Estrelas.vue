<template>
  <span class="estrelas" aria-hidden="true">
    <span class="estrelas__base"
      ><BaseIcon v-for="n in 5" :key="n" name="estrela" :size="size"
    /></span>
    <span class="estrelas__cheias" :style="{ width: `${(nota / 5) * 100}%` }"
      ><BaseIcon v-for="n in 5" :key="n" name="estrela" :size="size"
    /></span>
  </span>
</template>

<script lang="ts">
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import BaseIcon from './BaseIcon.vue'

/** Cinco estrelas com preenchimento proporcional. Decorativas: o número está sempre em texto. */
@Component({ components: { BaseIcon } })
class Estrelas extends Vue {
  @Prop({ type: Number, required: true }) nota!: number
  @Prop({ type: Number, default: 14 }) size!: number
}
export default toNative(Estrelas)
</script>
