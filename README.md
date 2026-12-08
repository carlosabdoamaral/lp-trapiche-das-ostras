# lp-trapiche-das-ostras

Landing page de demonstração do **Trapiche das Ostras**, restaurante de frutos do mar no Ribeirão da Ilha, Florianópolis (SC). Em aprovação pelo restaurante; publicada com `noindex`.

- Português na raiz, espanhol em `/es/`, inglês em `/en/`.
- Site: https://carlosabdoamaral.github.io/lp-trapiche-das-ostras/

## Stack

Vue 3, vite-ssg (HTML pré-renderizado), vue-facing-decorator. Conteúdo em `content/site*.json`, validado por `schemas/site.schema.json`. Visual em `design/tokens.json` e `src/styles/`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor local |
| `npm run build` | Valida conteúdo, gera tokens e faz o build em `dist/` |
| `npm run preview` | Serve `dist/` |
| `npm run lint` / `npm run typecheck` | ESLint / vue-tsc |
| `npm run test` / `npm run test:e2e` | Vitest / Playwright |

## Datas

Faixa da temporada, seção de festas e FAQ mudam conforme a data do build (fuso America/Sao_Paulo). O workflow de deploy republica todo dia às 00:05 de São Paulo.
