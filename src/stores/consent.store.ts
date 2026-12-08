import { reactive, readonly } from 'vue'
import config from '../../site.config.ts'

const KEY = 'consent.v1'
const state = reactive({ granted: false, decided: false })
const listeners: Array<(granted: boolean) => void> = []

/** Salva a decisão. Sem armazenamento (modo privado, cota, bloqueio), vale só nesta visita. */
function persist() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ granted: state.granted }))
  } catch {
    // Armazenamento indisponível: a decisão fica só em memória.
  }
}

function decide(granted: boolean) {
  state.granted = granted
  state.decided = true
  persist()
  listeners.forEach((fn) => fn(granted))
}

export const consentStore = {
  state: readonly(state),
  /** Só há o que consentir com GA4 configurado. Sem ID (demonstração), não há banner. */
  get necessario(): boolean {
    return !!config.ga4Id
  },
  /** Lê a decisão salva. Chamar só no cliente (mounted). Padrão: recusado. */
  load() {
    if (typeof window === 'undefined') return
    try {
      const raw = window.localStorage.getItem(KEY)
      if (!raw) return
      state.granted = JSON.parse(raw).granted === true
      state.decided = true
    } catch {
      // JSON inválido ou armazenamento indisponível: segue como não decidido (recusado).
      try {
        window.localStorage.removeItem(KEY)
      } catch {
        // Sem acesso ao armazenamento.
      }
    }
  },
  accept() {
    decide(true)
  },
  reject() {
    decide(false)
  },
  onChange(fn: (granted: boolean) => void) {
    listeners.push(fn)
  },
}
