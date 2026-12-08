/// <reference types="vite/client" />
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<object, object, unknown>
  export default component
}

/** Instante do build (ISO), injetado pelo Vite (`define`, D15). */
declare const __DATA_BUILD__: string
