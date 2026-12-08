import { ViteSSG } from 'vite-ssg'
import type { RouteRecordRaw } from 'vue-router'
import App from './App.vue'
import { LINGUE, PAGINA_PRIVACIDADE, linguaDaPercorso, percorsoIn } from './config/lingue'
import { contentStore } from './stores/content.store'
import './styles/tokens.css'
import './styles/base.css'

const Index = () => import('./pages/index.vue')
const Privacy = () => import('./pages/privacidade.vue')

// Mesmas páginas em cada idioma: / e /privacidade/ (pt), /es/, /en/ ...
const routes: RouteRecordRaw[] = [
  ...LINGUE.flatMap((l) => [
    { path: percorsoIn('/', l.codice), component: Index },
    { path: percorsoIn(PAGINA_PRIVACIDADE, l.codice), component: Privacy },
  ]),
  // Caminho desconhecido: home do idioma do caminho (/es/qualquer -> /es/). Rota dinâmica, fora
  // do pré-render; no GitHub Pages chega pelo 404.html (cópia da home).
  {
    path: '/:pathMatch(.*)*',
    redirect: (to) => percorsoIn('/', linguaDaPercorso(to.path)),
  },
]

export const createApp = ViteSSG(
  App,
  {
    routes,
    base: import.meta.env.BASE_URL,
    scrollBehavior: (to) => (to.hash ? { el: to.hash } : { top: 0 }),
  },
  ({ router }) => {
    // O idioma segue o caminho (também no pré-render, uma rota por vez).
    router.beforeEach((to) => {
      contentStore.setLingua(linguaDaPercorso(to.path))
    })
  },
)
