import { reactive, readonly } from 'vue'
import { hojeNoFuso } from '../services/orari'

// Estado da interface compartilhado entre componentes (sem biblioteca).
// `hoje` começa na data do build (D15): servidor e primeira renderização do cliente coincidem;
// App.vue troca pelo dia real no mounted e as seções por data reagem.
const state = reactive({
  hoje: hojeNoFuso(new Date(__DATA_BUILD__)),
  menuAberto: false,
})

export const uiStore = {
  state: readonly(state),
  setHoje(hoje: string) {
    state.hoje = hoje
  },
  setMenuAberto(v: boolean) {
    state.menuAberto = v
  },
}
