import { defineConfig, devices } from '@playwright/test'
import config from './site.config.ts'
import { DATA_BUILD } from './tests/support/dados.ts'

// E2E_PORT permite rodar com outra porta se a 4173 estiver ocupada por outro projeto.
const port = Number(process.env.E2E_PORT ?? 4173)
// Leitura do HTML de dist/ sem navegador: um projeto só, fora dos viewports.
const SO_HTML = /prerender\.spec\.ts/

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${port}${config.basePath}`,
    trace: 'retain-on-failure',
    locale: 'pt-BR',
    timezoneId: 'America/Sao_Paulo',
  },
  projects: [
    { name: 'html', testMatch: SO_HTML },
    {
      name: 'mobile-360',
      testIgnore: SO_HTML,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 360, height: 640 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'desktop',
      testIgnore: SO_HTML,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    // --bypass-lock: o Vite 8 recusa um segundo preview do mesmo projeto (outro agente pode estar
    // com o dele aberto em outra porta). Cada execução usa a própria porta (E2E_PORT).
    command: `npm run build && npx vite preview --port ${port} --strictPort --bypass-lock`,
    url: `http://localhost:${port}${config.basePath}`,
    // HTML pré-renderizado sempre no estado A (arquitetura D15), qualquer que seja o dia do teste.
    env: { ...(process.env as Record<string, string>), DATA_BUILD },
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
})
