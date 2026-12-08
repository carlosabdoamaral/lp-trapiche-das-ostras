# Prompt para Claude Code: Criar Repositório Template de Landing Pages

> Rode na pasta onde o repositório deve ser criado. Modelo: Claude Opus 5.5.

---

## Objetivo

Criar o repositório **`landing-template`**: a estrutura base padrão usada pela Fábrica de Landing Pages (`prompt-canonico-landing-page.md`).
O template precisa compilar, passar no CI e publicar no GitHub Pages **sem nenhum conteúdo de cliente**, usando dados de exemplo neutros.

---

## Etapas

| # | Etapa | Critério de pronto |
|---|---|---|
| 1 | Criar projeto Vue 3 + TS + Vite | `npm run dev` abre a página |
| 2 | Instalar e configurar dependências | Lista abaixo instalada e configurada |
| 3 | Criar estrutura de pastas | Igual à seção "Estrutura" |
| 4 | Implementar stores, serviços e seções base | Página exemplo renderiza todas as seções |
| 5 | Configurar SEO, PWA e pré-renderização | `dist/index.html` contém o texto do site sem JS |
| 6 | Configurar testes | `npm run test` e `npm run test:e2e` passando |
| 7 | Criar workflows do GitHub | `ci.yml` e `deploy.yml` válidos |
| 8 | Criar `.claude/agents/` | Um arquivo por agente do time |
| 9 | Documentar | `README.md` e `CLAUDE.md` completos |
| 10 | Publicar no GitHub | Repositório criado e marcado como template |

---

## Dependências

| Tipo | Pacotes |
|---|---|
| Base | `vue`, `vue-facing-decorator`, `vite`, `typescript`, `vue-tsc` |
| Pré-renderização | `vite-ssg`, `@unhead/vue` |
| PWA | `vite-plugin-pwa` |
| Sitemap | `vite-ssg-sitemap` (ou script próprio em `scripts/`) |
| Testes | `vitest`, `@vue/test-utils`, `jsdom`, `@playwright/test` |
| Qualidade | `eslint`, `eslint-plugin-vue`, `@typescript-eslint/*`, `prettier` |
| Lighthouse | `@lhci/cli` |

Proibido: Pinia, Vuex, Tailwind, qualquer banco de dados, qualquer backend.

---

## Estrutura

```
landing-template/
├── .claude/agents/
│   ├── pesquisador.md
│   ├── estrategista.md
│   ├── copywriter.md
│   ├── designer.md
│   ├── dev-frontend.md
│   ├── seo-geo.md
│   ├── analytics.md
│   ├── devops.md
│   ├── qa.md
│   └── social-media.md
├── .github/workflows/
│   ├── ci.yml
│   └── deploy.yml
├── briefing/.gitkeep
├── content/site.json
├── design/
│   ├── tokens.json
│   └── diretrizes.md
├── entregaveis/.gitkeep
├── public/
│   ├── llms.txt
│   ├── robots.txt
│   ├── favicon.svg
│   └── img/.gitkeep
├── scripts/
│   ├── build-tokens.ts        # tokens.json -> src/styles/tokens.css
│   ├── build-llms.ts          # site.json -> public/llms.txt
│   └── validate-content.ts    # valida site.json contra o schema
├── schemas/
│   ├── site.schema.json
│   ├── tokens.schema.json
│   └── brief.schema.json
├── src/
│   ├── components/
│   │   ├── sections/
│   │   │   ├── HeroSection.vue
│   │   │   ├── ValueSection.vue
│   │   │   ├── ServicesSection.vue
│   │   │   ├── AboutSection.vue
│   │   │   ├── DifferentialsSection.vue
│   │   │   ├── TestimonialsSection.vue   # só renderiza se houver dados
│   │   │   ├── FaqSection.vue
│   │   │   ├── LocationSection.vue
│   │   │   ├── ContactSection.vue
│   │   │   └── FooterSection.vue
│   │   └── ui/
│   │       ├── BaseButton.vue
│   │       ├── BaseCard.vue
│   │       ├── BaseIcon.vue
│   │       ├── WhatsAppFloat.vue
│   │       └── CookieBanner.vue
│   ├── stores/
│   │   ├── content.store.ts
│   │   └── consent.store.ts
│   ├── services/
│   │   ├── analytics.ts
│   │   ├── contact.ts
│   │   └── seo.ts             # metas + JSON-LD a partir do site.json
│   ├── styles/
│   │   ├── tokens.css         # gerado
│   │   └── base.css
│   ├── config/sections.ts
│   ├── pages/
│   │   ├── index.vue
│   │   └── privacidade.vue
│   ├── types/content.ts
│   ├── App.vue
│   └── main.ts
├── tests/
│   ├── unit/
│   └── e2e/smoke.spec.ts
├── .nvmrc
├── .editorconfig
├── .prettierrc
├── eslint.config.js
├── lighthouserc.json
├── site.config.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
├── CLAUDE.md
└── README.md
```

---

## Especificações

### Padrão de código (igual ao Tracker CIS)
- Componentes como classes com `vue-facing-decorator` (`@Component`, `@Prop`, `toNative`).
- Stores: módulo que exporta um objeto `reactive` singleton e funções de ação. Exemplo:
  ```ts
  import { reactive, readonly } from 'vue'
  const state = reactive({ granted: false, decided: false })
  export const consentStore = {
    state: readonly(state),
    accept() { state.granted = true; state.decided = true; persist() },
    reject() { state.granted = false; state.decided = true; persist() },
  }
  ```
- Nenhum texto de empresa dentro de componentes. Tudo vem de `content/site.json`.

### `src/config/sections.ts`
Lista ordenada `{ id, component, enabled }`. O `index.vue` renderiza por essa lista. Seção com dados vazios não renderiza.

### `content/site.json`
Empresa fictícia neutra ("Empresa Exemplo"), com todos os campos do `site.schema.json` preenchidos, inclusive `nicho`, `contato`, `servicos`, `faq`, `seo` e `schemaType`.

### `design/tokens.json`
Cores (primária, secundária, fundo, texto, sucesso, alerta), tipografia (família títulos, família corpo, escala), espaçamento, raios, sombras. `build-tokens.ts` gera variáveis CSS. Rodar em `predev` e `prebuild`.

### `site.config.ts`
```ts
export default {
  siteUrl: 'https://usuario.github.io/landing-template',
  basePath: '/landing-template/',   // '/' se houver domínio próprio
  customDomain: '',                 // gera CNAME se preenchido
  ga4Id: '',
  formspreeId: '',
  locale: 'pt-BR',
}
```

### Analytics e LGPD
- `analytics.ts` só injeta o GA4 se `consentStore.state.granted` e `ga4Id` existirem.
- Eventos: `click_whatsapp`, `click_phone`, `submit_form`, `click_maps`, `scroll_75`, `click_cta_principal`.
- `CookieBanner.vue` com Aceitar e Recusar de mesmo destaque.

### Scripts do `package.json`
`dev`, `build`, `preview`, `lint`, `format`, `typecheck`, `test`, `test:e2e`, `validate`, `lhci`.
`build` deve rodar `validate` + `build-tokens` + `build-llms` antes do `vite-ssg build`.

### Workflows
- `ci.yml`: push e PR → `npm ci`, `lint`, `typecheck`, `validate`, `test`, `build`, Lighthouse CI.
- `deploy.yml`: push na `main` e `workflow_dispatch` → build, `404.html`, `CNAME` opcional, `actions/upload-pages-artifact` + `actions/deploy-pages`. Permissões `pages: write`, `id-token: write`.
- Node pela `.nvmrc`, cache de npm habilitado.

### `lighthouserc.json`
Metas mobile: performance ≥ 0.9, accessibility ≥ 0.95, best-practices ≥ 0.95, seo = 1.

### `.claude/agents/*.md`
Um arquivo por agente com frontmatter do Claude Code:
```md
---
name: copywriter
description: Escreve todos os textos da landing page em PT-BR a partir do briefing. Use na fase de Criação.
model: sonnet
tools: Read, Write, Edit, WebFetch
---
```
Corpo: responsabilidade, entradas, saídas e regras, conforme a seção 2 e 10 do prompt canônico.
Modelos: `opus` para estrategista e designer; `sonnet` para os demais.

### `CLAUDE.md`
Resumo da arquitetura, regras invioláveis (não inventar fatos, sem Pinia, sem banco, sem travessões, PT-BR), comandos, e instrução: "Para criar um site de cliente, use o prompt canônico e preencha apenas `content/`, `design/` e `site.config.ts`".

### `README.md`
Tabelas curtas: o que é, como usar o template, comandos, como publicar, como configurar domínio.

---

## Publicação no GitHub

O repositório já existe e já está clonado nesta pasta (conta pessoal, nome `landing-template`).

1. Commit `chore: estrutura inicial do landing-template` e `git push` para a `main`.
2. Se `gh` estiver autenticado:
   ```bash
   gh repo edit --template
   gh api -X POST repos/{owner}/landing-template/pages -f build_type=workflow
   ```
3. Se `gh` não estiver autenticado, pare e mostre os comandos para eu rodar.
4. Ajuste `siteUrl` no `site.config.ts` para `https://<usuario>.github.io/landing-template` usando o dono real do remote (`git remote get-url origin`).
5. Mantenha os arquivos `prompt-canonico-landing-page.md` e `prompt-criar-template-landing.md` em `/prompts`.

---

## Validação final (obrigatória antes de encerrar)

| Verificação | Comando |
|---|---|
| Instalação limpa | `rm -rf node_modules && npm ci` |
| Qualidade | `npm run lint && npm run typecheck` |
| Conteúdo | `npm run validate` |
| Testes | `npm run test && npm run test:e2e` |
| Build | `npm run build` e conferir que `dist/index.html` tem o texto do hero |
| Lighthouse | `npm run lhci` |

Ao final, mostre um resumo em tabela: o que foi criado, resultado de cada verificação e qualquer pendência.
