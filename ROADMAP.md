# ROADMAP: lp-trapiche-das-ostras

Cliente: Trapiche das Ostras, restaurante de frutos do mar no Ribeirão da Ilha, Florianópolis (SC).
Pedido: `/criar-landing Trapiche das ostras` em 08/12/2026.
Idiomas: pt-BR (raiz), es (`/es/`), en (`/en/`). Motivo: restaurante turístico da Ilha; espanhol e inglês para visitantes de fora. É decisão de produto, não fato a afirmar no site.
Destino: demonstração em `https://carlosabdoamaral.github.io/lp-trapiche-das-ostras/`, `noindex`.

## Time

Orquestrador (sessão principal, Opus). Agentes globais: pesquisador, estrategista, verificador-fatos, ux-designer, ui-designer, copywriter, localizador, arquiteto, dev-frontend, engenheiro-testes, seo-geo, revisor-codigo, revisor-seguranca, auditor-acessibilidade, auditor-performance, privacidade-legal, qa-release, devops.

## Fases e portões

| Fase | Entregas | Portão | Estado |
|---|---|---|---|
| F0 Preparação | Projeto copiado da referência (template do GitHub não é template), slug, locale, rotas do Lighthouse, CLAUDE.md, coleta do navegador | Plano escrito | Verde (08/12 11:40) |
| F1 Descoberta | `briefing/brief.json`, `pesquisa.md`, `suposicoes.md`, `fontes.md`, `perguntas-dono.md`, `estrategia.md`, `arquitetura.md` (parte 1) | verificador-fatos aprova o brief | Verde (08/12 11:55, 2ª rodada; 1ª reprovada por CEP, horário, Tripadvisor e literais) |
| F2 Experiência | `briefing/ux.md`, `design/` próprio, `content/site.json` | estrategista + auditor-acessibilidade + verificador-fatos | Verde 12:49 (funil aprovado; acessibilidade aprovada na 2ª rodada; texto pt aprovado) |
| F3 Construção | Código, es/en, testes, SEO | validate, lint, typecheck, test, build, e2e x2 | Verde 13:45 (120 unit; e2e 207/207 duas vezes) |
| F4 Revisão | Relatórios de todos os revisores | Zero bloqueantes | Em andamento (7 revisores desde 13:50) |
| F5 Lançamento | Deploy no Pages | qa-release pode-publicar + site no ar conferido | Pendente |

## Registro

- 08/12 11:20 F0: `gh repo create --template` falhou ("not a template repository"). Fallback da skill: cópia do `lp-brazilian-bio-care` sem conteúdo privado. Repositório no GitHub será criado no primeiro push.
- 08/12 11:35 Coleta no Google Maps e Instagram registrada em `briefing/coleta-navegador.md`, 12 fotos reais em `briefing/fotos-instagram/`.
- 08/12 11:55 Portão 1 verde. Decisões: CEP fora do site e do JSON-LD (Google 88064-002 x Correios 88064-710); horário regular "terça a domingo, a partir das 11h30" sem fechamento e fora do JSON-LD; temporada 19/12/2026 a 23/01/2027 11h30 às 22h em specialOpeningHoursSpecification; avaliações "em parceria" fora do site; acessibilidade, LGBTQ+, pets e pagamento fora até o dono confirmar; seção de festas até 31/12/2026; PWA removido (risco de horário velho em cache).
- Onda A (i18n e limpeza) em andamento em paralelo com F2: dev-frontend (A1, A2, A5), seo-geo (A3), analytics (A4 feito). A6 (testes) depois do dev-frontend.
