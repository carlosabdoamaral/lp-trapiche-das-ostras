# CLAUDE.md

Landing page do **Trapiche das Ostras** (restaurante de frutos do mar no Ribeirão da Ilha, Florianópolis, SC), feita pelo time da fábrica (skills `fabrica` e `criar-landing` do repositório `skills`), com a estrutura técnica herdada do `lp-brazilian-bio-care`. Site em português do Brasil na raiz, espanhol em `/es/` e inglês em `/en/`, publicado no GitHub Pages em `/lp-trapiche-das-ostras/`. Versão de demonstração com `noindex`.

**Texto do site só em `content/site.json`; visual em `design/` e `src/styles/`; configuração em `site.config.ts`.**

## Arquitetura

| Camada       | Onde                     | Papel                                                                                  |
| ------------ | ------------------------ | -------------------------------------------------------------------------------------- |
| Conteúdo     | `content/site.json`      | Todo texto do site. Validado por `schemas/site.schema.json`                            |
| Design       | `design/tokens.json`     | Cores, tipografia, espaçamento. `scripts/build-tokens.ts` gera `src/styles/tokens.css` |
| Configuração | `site.config.ts`         | URL, base path, domínio, GA4, Formspree                                                |
| Stores       | `src/stores/*.store.ts`  | Objeto `reactive` singleton + ações. `content.store` importa o JSON estaticamente      |
| Serviços     | `src/services/`          | `analytics` (GA4 com consentimento), `contact` (wa.me, UTMs), `seo` (metas e JSON-LD)  |
| Seções       | `src/config/sections.ts` | Ordem, `enabled` e regra de dados. Seção sem dados não renderiza                       |
| Páginas      | `src/pages/`             | `index.vue` (seções) e `privacidade.vue`                                               |
| Renderização | `vite-ssg`               | HTML pré-renderizado em `dist/` (legível sem JavaScript)                               |

Componentes são classes com `vue-facing-decorator` (`@Component`, `@Prop`, `@Setup`, `toNative`), com decorators legados (`experimentalDecorators` e `oxc.decorator.legacy` no Vite).

## Regras invioláveis

1. Não inventar fatos (depoimentos, avaliações, números, prêmios). Sem avaliações reais, `depoimentos` fica vazio e a seção some.
2. Sem Pinia, Vuex, Tailwind, banco de dados ou backend.
3. Nenhum texto de empresa dentro de componentes.
4. Sem travessões (—) nos textos do site. `npm run validate` bloqueia.
5. Conteúdo visível em três idiomas: português em `content/site.json` (raiz `/`), espanhol em `content/site.es.json` (`/es/`) e inglês em `content/site.en.json` (`/en/`), mesmo schema e as mesmas chaves de rótulos. `llms.txt` fica em português. Documentos internos (`briefing/`, `design/`, comentários) podem ficar em português.
6. `window`, `document` e `localStorage` apenas em `mounted` (a pré-renderização roda em Node).

## Comandos

| Comando                   | O que faz                                                                        |
| ------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`             | Servidor local (gera tokens antes)                                               |
| `npm run build`           | `validate` + tokens + `llms.txt`/`robots.txt` + `vite-ssg build` + `sitemap.xml` |
| `npm run preview`         | Serve `dist/` em `/lp-trapiche-das-ostras/`                                       |
| `npm run lint` / `format` | ESLint / Prettier                                                                |
| `npm run typecheck`       | `vue-tsc --noEmit`                                                               |
| `npm run validate`        | Valida `site.json` e `tokens.json`                                               |
| `npm run test`            | Vitest                                                                           |
| `npm run test:e2e`        | Playwright (faz build e sobe `vite preview`)                                     |
| `npm run lhci`            | Lighthouse CI mobile sobre `dist/` (rode `build` antes)                          |

## Observações

- `lighthouserc.json` usa a URL `http://localhost:4174/lp-trapiche-das-ostras/`. Com domínio próprio (`basePath: '/'`), troque para `http://localhost:4174/`.
- Dependências fora da lista original, necessárias: `vue-router` (rotas do `vite-ssg`), `beasties` (CSS crítico), `ajv` (validação), `tsx` (scripts TS).

## Time

O time de agentes é o global (`~/.claude/agents`, instalado pelo repositório `skills`). Este projeto não tem `.claude/agents/` de propósito: agente de projeto teria prioridade sobre o global.
