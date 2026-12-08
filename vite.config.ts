import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import config from './site.config.ts'

// Data do build (D15) fixada uma vez: o Vite avalia esta config no build do cliente e no do SSR,
// e os dois precisam da mesma data. DATA_BUILD=... testa outra data.
process.env.DATA_BUILD ??= new Date().toISOString()

export default defineConfig({
  base: config.basePath,
  // Estado por data do HTML pré-renderizado.
  define: {
    __DATA_BUILD__: JSON.stringify(process.env.DATA_BUILD),
  },
  // vue-facing-decorator: decorators legados (experimentalDecorators) transpilados pelo oxc.
  oxc: { decorator: { legacy: true } },
  // Pacote CJS: embutido no bundle SSR do vite-ssg.
  ssr: { noExternal: ['vue-facing-decorator'] },
  // Sem PWA (D12): service worker com autoUpdate mostraria horário antigo a quem já visitou.
  plugins: [vue()],
  ssgOptions: {
    script: 'async',
    formatting: 'minify',
    dirStyle: 'nested',
    // Uma rota por vez: o idioma atual vive no store compartilhado.
    concurrency: 1,
    beastiesOptions: {
      publicPath: config.basePath,
      // CSS completo no fim do body: o crítico (inline) pinta a primeira dobra sem esperar o
      // arquivo. 'media' e 'swap' usam onload inline, que a CSP (script-src 'self') bloqueia.
      preload: 'body',
      // Fontes da primeira dobra (Alegreya 800 e Jost) ficam pré-carregadas no index.html; a
      // itálica 500 só aparece abaixo da dobra.
      preloadFonts: false,
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.spec.ts'],
  },
})
