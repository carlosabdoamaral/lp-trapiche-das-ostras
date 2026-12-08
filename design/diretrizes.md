# Diretrizes de design: Trapiche das Ostras

Dono: ui-designer. F2, 08/12/2026. Conceito, referências, tratamento de fotos e revisão anti-genérico em `design/direcao-de-arte.md`. Valores em `design/tokens.json` (gera `src/styles/tokens.css` via `scripts/build-tokens.ts`). Contraste recalculável com `python -X utf8 design/contraste.py design/tokens.json`.

Conceito: **"A mesa posta no trapiche"**. A toalha azul-marinho das fotos é a página onde os pratos repousam, o creme do selo é o papel do cardápio, a linha do horizonte da baía atravessa o layout.

Regra geral: nada de cor, espaço, fonte, raio, sombra ou duração solta no CSS. Só variáveis de `tokens.css`. Valores que não viram variável (pontos de quebra em `@media`) estão listados na seção 4.

---

## 1. Paleta por papel

Origem das cores amostradas com PIL em 08/12/2026 (JPEG de 150 a 640 px; confirmar com o dono se há manual de marca, P2).

| Token (`--cor-*`) | Hex | Papel | Origem |
|---|---|---|---|
| `fundo` | `#F7F1E6` | Fundo geral das seções claras | Creme do logo clareado para leitura longa |
| `superficie` | `#F2E4C9` | Papel: cartão de cardápio, faixa de entrega, botão primário sobre escuro | Canto do logo (média `#F2E4C9`) |
| `texto` | `#102033` | Corpo de texto em fundo claro | Entre a tinta do logo (`#0D1B1A`) e o marinho das artes |
| `texto-suave` | `#46536A` | Microtexto, datas, plataforma da avaliação | Derivado de `texto` |
| `primaria` | `#0B2240` | Ação em fundo claro (botão primário), títulos, links, borda do secundário | Marinho das artes (`#01203F`, `#011E3C`) dessaturado |
| `primaria-texto` | `#F7F1E6` | Texto sobre `primaria` | = `fundo` |
| `primaria-hover` | `#18355E` | Hover do botão primário claro | Derivado de `primaria` |
| `secundaria` | `#1A2A4C` | Fundo "toalha": O que servimos, CTA final | Toalha das fotos (`#111F3B` a `#283760`) |
| `secundaria-profunda` | `#081A30` | Faixa sazonal, Festas, rodapé, barra fixa, banner de cookies; botão primário ativo | Marinho das artes escurecido |
| `sobre-escuro` | `#F7F1E6` | Texto e bordas sobre `secundaria` e `secundaria-profunda` | = `fundo` |
| `sobre-escuro-suave` | `#C4CBD6` | Microtexto sobre escuro | Derivado |
| `acento` | `#DAAE3F` | Dourado raro: título e botão de Festas, destaque da faixa sazonal. **Só sobre escuro** | Arte de festas, 29/11 (média dos dourados saturados) |
| `acento-hover` | `#E8C463` | Hover do botão dourado | Derivado |
| `acento-texto` | `#081A30` | Texto sobre `acento` | = `secundaria-profunda` |
| `linha` | `#D9CBB0` | Filetes decorativos em fundo claro; fundo de botão claro pressionado | Derivado de `superficie` |
| `linha-escuro` | `#34466B` | Filetes decorativos sobre escuro; hover do secundário escuro | Derivado de `secundaria` |
| `mare` | `#6F8A91` | Linha d'água (decorativa). **Nunca texto** | Água da baía na foto do trapiche |
| `foco-claro` | `#0B2240` | Contorno de foco em fundo claro | = `primaria` |
| `foco-escuro` | `#E9C46A` | Contorno de foco em fundo escuro | Dourado clareado |
| `desabilitado-fundo` / `desabilitado-texto` | `#DDD6C8` / `#4B5261` | Estado desabilitado | Neutros |
| `sucesso` | `#2E6B4F` | Confirmação | Neutro de sistema |
| `alerta` | `#9C3B1E` | Erro | Neutro de sistema |

Sem modo escuro: o conceito já alterna seções claras e escuras.

---

## 2. Contraste WCAG 2.2 AA (calculado)

Calculado por `design/contraste.py` (luminância relativa com canais linearizados; razão = (L1 + 0,05) / (L2 + 0,05)), lendo `design/tokens.json` em 08/12/2026. Resultado: **0 falhas** nos pares obrigatórios. Mínimos: 4,5:1 texto normal; 3:1 texto grande, bordas e ícones de componentes e contorno de foco. Todo par foi testado contra o mínimo de texto normal, mesmo quando o uso é texto grande.

| Frente | Fundo | Hex | Razão | Mínimo | Resultado | Uso |
|---|---|---|---|---|---|---|
| `texto` | `fundo` | #102033 / #F7F1E6 | 14.63:1 | texto normal 4.5 | passa | Corpo de texto em seções claras |
| `texto` | `superficie` | #102033 / #F2E4C9 | 13.10:1 | texto normal 4.5 | passa | Corpo no cartão de cardápio, faixa de entrega |
| `textoSuave` | `fundo` | #46536A / #F7F1E6 | 6.90:1 | texto normal 4.5 | passa | Microtexto, data e plataforma das avaliações |
| `textoSuave` | `superficie` | #46536A / #F2E4C9 | 6.18:1 | texto normal 4.5 | passa | Microtexto no cartão de cardápio e na faixa de entrega |
| `primaria` | `fundo` | #0B2240 / #F7F1E6 | 14.18:1 | texto normal 4.5 | passa | Títulos, link, texto do botão secundário, seletor de idioma ativo |
| `primaria` | `superficie` | #0B2240 / #F2E4C9 | 12.69:1 | texto normal 4.5 | passa | Títulos e botão secundário sobre papel |
| `primariaTexto` | `primaria` | #F7F1E6 / #0B2240 | 14.18:1 | texto normal 4.5 | passa | Texto do botão primário (claro) |
| `primariaTexto` | `primariaHover` | #F7F1E6 / #18355E | 10.93:1 | texto normal 4.5 | passa | Botão primário em hover |
| `primariaTexto` | `secundariaProfunda` | #F7F1E6 / #081A30 | 15.56:1 | texto normal 4.5 | passa | Botão primário ativo (pressionado) |
| `primaria` | `linha` | #0B2240 / #D9CBB0 | 9.96:1 | texto normal 4.5 | passa | Botão secundário claro ativo (pressionado) |
| `sobreEscuro` | `secundaria` | #F7F1E6 / #1A2A4C | 12.63:1 | texto normal 4.5 | passa | Texto em seção toalha (O que servimos, CTA final) |
| `sobreEscuroSuave` | `secundaria` | #C4CBD6 / #1A2A4C | 8.69:1 | texto normal 4.5 | passa | Legenda e microtexto na seção toalha |
| `sobreEscuro` | `secundariaProfunda` | #F7F1E6 / #081A30 | 15.56:1 | texto normal 4.5 | passa | Faixa sazonal, Festas, rodapé, barra fixa, banner de cookies |
| `sobreEscuroSuave` | `secundariaProfunda` | #C4CBD6 / #081A30 | 10.71:1 | texto normal 4.5 | passa | Microtexto no rodapé e em Festas |
| `primaria` | `superficie` | #0B2240 / #F2E4C9 | 12.69:1 | texto normal 4.5 | passa | Botão primário escuro (fundo papel, texto marinho) |
| `primaria` | `fundo` | #0B2240 / #F7F1E6 | 14.18:1 | texto normal 4.5 | passa | Botão primário escuro em hover |
| `primaria` | `linha` | #0B2240 / #D9CBB0 | 9.96:1 | texto normal 4.5 | passa | Botão primário escuro ativo |
| `sobreEscuro` | `linhaEscuro` | #F7F1E6 / #34466B | 8.36:1 | texto normal 4.5 | passa | Botão secundário escuro em hover |
| `acento` | `secundariaProfunda` | #DAAE3F / #081A30 | 8.42:1 | texto normal 4.5 | passa | Título 'Festas de fim de ano' e destaque da faixa sazonal |
| `acento` | `secundaria` | #DAAE3F / #1A2A4C | 6.83:1 | texto normal 4.5 | passa | Estrelas e ornamento dourado em seção toalha (se usado) |
| `acentoTexto` | `acento` | #081A30 / #DAAE3F | 8.42:1 | texto normal 4.5 | passa | Botão dourado de Festas |
| `acentoTexto` | `acentoHover` | #081A30 / #E8C463 | 10.42:1 | texto normal 4.5 | passa | Botão dourado em hover |
| `desabilitadoTexto` | `desabilitadoFundo` | #4B5261 / #DDD6C8 | 5.42:1 | texto normal 4.5 | passa | Botão desabilitado (isento pela WCAG, mantido legível) |
| `alerta` | `fundo` | #9C3B1E / #F7F1E6 | 6.11:1 | texto normal 4.5 | passa | Mensagem de erro |
| `sucesso` | `fundo` | #2E6B4F / #F7F1E6 | 5.61:1 | texto normal 4.5 | passa | Mensagem de confirmação |
| `primaria` | `fundo` | #0B2240 / #F7F1E6 | 14.18:1 | componente / foco 3.0 | passa | Borda 2 px do botão secundário claro; ícone do acordeão; marcador do idioma ativo |
| `primaria` | `superficie` | #0B2240 / #F2E4C9 | 12.69:1 | componente / foco 3.0 | passa | Borda do selo de destaque no cartão de cardápio |
| `sobreEscuro` | `secundaria` | #F7F1E6 / #1A2A4C | 12.63:1 | componente / foco 3.0 | passa | Borda 2 px do botão secundário escuro (toalha) |
| `sobreEscuro` | `secundariaProfunda` | #F7F1E6 / #081A30 | 15.56:1 | componente / foco 3.0 | passa | Borda 2 px do botão secundário escuro (barra fixa, rodapé) |
| `superficie` | `secundaria` | #F2E4C9 / #1A2A4C | 11.30:1 | componente / foco 3.0 | passa | Limite do botão primário escuro contra a toalha |
| `superficie` | `secundariaProfunda` | #F2E4C9 / #081A30 | 13.92:1 | componente / foco 3.0 | passa | Limite do botão primário escuro contra o marinho profundo |
| `acento` | `secundariaProfunda` | #DAAE3F / #081A30 | 8.42:1 | componente / foco 3.0 | passa | Limite do botão dourado contra o marinho profundo |
| `primaria` | `fundo` | #0B2240 / #F7F1E6 | 14.18:1 | componente / foco 3.0 | passa | Limite do botão primário claro contra o fundo |
| `primaria` | `superficie` | #0B2240 / #F2E4C9 | 12.69:1 | componente / foco 3.0 | passa | Limite do botão primário claro contra o papel |
| `focoClaro` | `fundo` | #0B2240 / #F7F1E6 | 14.18:1 | componente / foco 3.0 | passa | Contorno de foco em fundo claro |
| `focoClaro` | `superficie` | #0B2240 / #F2E4C9 | 12.69:1 | componente / foco 3.0 | passa | Contorno de foco sobre papel (cartão de cardápio, entrega) |
| `focoEscuro` | `secundaria` | #E9C46A / #1A2A4C | 8.50:1 | componente / foco 3.0 | passa | Contorno de foco na toalha |
| `focoEscuro` | `secundariaProfunda` | #E9C46A / #081A30 | 10.47:1 | componente / foco 3.0 | passa | Contorno de foco no marinho profundo |
| `primaria` | `superficie` | #0B2240 / #F2E4C9 | 12.69:1 | texto normal 4.5 | passa | Texto do link pular conteúdo (fundo papel) * |
| `secundariaProfunda` | `superficie` | #081A30 / #F2E4C9 | 13.92:1 | componente / foco 3.0 | passa | Pular conteúdo: anel interno marinho contra o fundo papel do link * |
| `secundariaProfunda` | `fundo` | #081A30 / #F7F1E6 | 15.56:1 | componente / foco 3.0 | passa | Pular conteúdo: anel interno marinho contra o cabeçalho creme (sem faixa) * |
| `focoEscuro` | `secundariaProfunda` | #E9C46A / #081A30 | 10.47:1 | componente / foco 3.0 | passa | Pular conteúdo: anel externo dourado contra o anel interno e a faixa; a técnica C40 pede 9:1 entre as duas cores do anel * |
| `mare` | `fundo` | #6F8A91 / #F7F1E6 | 3.27:1 | decorativo  | isento (não informa) | Linha d'água (horizonte) em fundo claro |
| `linha` | `fundo` | #D9CBB0 / #F7F1E6 | 1.42:1 | decorativo  | isento (não informa) | Filetes divisórios em fundo claro |
| `linhaEscuro` | `secundaria` | #34466B / #1A2A4C | 1.51:1 | decorativo  | isento (não informa) | Filetes divisórios na toalha |

\* Pares do link "Pular para o conteúdo" (5.3, correção do portão 2), calculados em 08/12/2026 com a mesma fórmula e os mesmos valores de `tokens.json`. Ainda não estão na lista `P` de `design/contraste.py`: a edição do script ficou pendente nesta tarefa (ver relatório). Quando entrarem, a tabela gerada pelo script deve repetir exatamente estas quatro linhas. O dourado sozinho contra o creme dá 1,49:1, por isso o anel é de duas cores e nunca só `foco-escuro`.

**Pares proibidos** (calculados para ninguém usar):

| Frente | Fundo | Hex | Razão | Por que é proibido |
|---|---|---|---|---|
| `acento` | `fundo` | #DAAE3F / #F7F1E6 | 1.85:1 | Dourado como texto em fundo claro |
| `acento` | `superficie` | #DAAE3F / #F2E4C9 | 1.65:1 | Dourado como texto sobre papel |
| `mare` | `fundo` | #6F8A91 / #F7F1E6 | 3.27:1 | Maré como texto |
| `primaria` | `secundaria` | #0B2240 / #1A2A4C | 1.12:1 | Marinho sobre toalha |
| `focoEscuro` | `superficie` | #E9C46A / #F2E4C9 | 1.33:1 | Foco dourado herdado dentro do cartão de papel |
| `branco` | `verdeWhatsApp` | #FFFFFF / #25D366 | 1.98:1 | Branco sobre verde do WhatsApp |

Texto sobre foto: não existe neste projeto. Nenhuma foto recebe texto por cima.

---

## 3. Tipografia

### Famílias e carregamento

| Variável | Família | Arquivos | Peso aprox. (woff2, subset latin) |
|---|---|---|---|
| `--fonte-titulos` | Alegreya 800 (normal) e Alegreya 500 (itálico) | 2 | 24,7 KB + 24,4 KB |
| `--fonte-corpo` | Jost 400 a 600 (variável) | 1 | 26,6 KB |

Total baixado em pt, es e en: cerca de 76 KB (só os três arquivos latin). O subset `latin` cobre até U+00FF (ã, õ, ç, é, ñ, ¿, ¡). O `latin-ext` vem no CSS com `unicode-range` e só é baixado se aparecer um caractere dele; incluir não custa nada.

**Decisão do orquestrador (08/12/2026): fontes auto-hospedadas no site, sem CDN do Google**, por privacidade (o Google Fonts receberia o IP do visitante) e desempenho (sem conexão a outro domínio).

Arquivos já colocados em `public/fonts/` (baixados do Google Fonts em 08/12/2026, formato conferido como woff2), com as licenças SIL OFL 1.1 ao lado (`OFL-alegreya.txt`, `OFL-jost.txt`):

| Arquivo | Família, estilo, peso | Subset |
|---|---|---|
| `alegreya-800-latin.woff2` / `alegreya-800-latin-ext.woff2` | Alegreya, normal, 800 | latin / latin-ext |
| `alegreya-italic-500-latin.woff2` / `alegreya-italic-500-latin-ext.woff2` | Alegreya, itálico, 500 | latin / latin-ext |
| `jost-400-600-latin.woff2` / `jost-400-600-latin-ext.woff2` | Jost, normal, 400 a 600 (variável) | latin / latin-ext |

`@font-face` para o dev-frontend (caminho a partir do `basePath`; seis blocos, um por arquivo, todos com `font-display: swap`):

```css
@font-face { font-family: 'Alegreya'; font-style: normal; font-weight: 800; font-display: swap;
  src: url('/fonts/alegreya-800-latin.woff2') format('woff2');
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'Alegreya'; font-style: normal; font-weight: 800; font-display: swap;
  src: url('/fonts/alegreya-800-latin-ext.woff2') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF; }
/* Repetir os dois blocos para Alegreya italic 500 (alegreya-italic-500-*.woff2)
   e para Jost normal com font-weight: 400 600 (jost-400-600-*.woff2), com os mesmos unicode-range. */
```

`<link rel="preload" href="…/fonts/alegreya-800-latin.woff2" as="font" type="font/woff2" crossorigin>` só para esse arquivo (o do h1). Nenhum `<link>` para `fonts.googleapis.com` ou `fonts.gstatic.com`.

Fallback (já está nas variáveis): Georgia para Alegreya; `system-ui` para Jost. Para reduzir o salto de layout, o dev pode declarar uma face de fallback com `size-adjust` medido no navegador; não é obrigatório.

### Escala e uso

| Variável | Valor | Uso | Família, peso, altura de linha |
|---|---|---|---|
| `--texto-hero` | `clamp(1.875rem, 1.2rem + 3.6vw, 4rem)` | h1 | Alegreya 800, `1.04`, rastreio `-0.01em`, `max-width: 14em`, `text-wrap: balance` |
| `--texto-numero` | `clamp(3.25rem, 2.4rem + 4vw, 5.5rem)` | Nota "4,6" na seção de avaliações | Alegreya 800, `1`, `font-variant-numeric: lining-nums` |
| `--texto-xxl` | `clamp(1.875rem, 1.3rem + 2.4vw, 3rem)` | h2 de seção | Alegreya 800, `1.04`, `max-width: 18em` |
| `--texto-xl` | `clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)` | h3, grupos do cartão de cardápio, nome no rodapé | Alegreya 800, `1.2` |
| `--texto-destaque` | `clamp(1.125rem, 0.95rem + 0.9vw, 1.625rem)` | Linha de apoio do hero, citação de avaliação, frase afetiva | Alegreya itálico 500, `1.3` |
| `--texto-lg` | `1.25rem` | Pergunta do FAQ, horário regular, convite de Festas | Jost 400 ou 600, `1.45` |
| `--texto-base` | `1.0625rem` (17 px) | Corpo, botões | Jost 400, `1.6`; botões Jost 600 |
| `--texto-sm` | `0.9375rem` (15 px) | Microtexto, legenda de prato, navegação, faixa sazonal | Jost 400 ou 500, `1.5` |
| `--texto-xs` | `0.8125rem` (13 px) | Sobretítulo em caixa alta, selo de destaque, data da contagem | Jost 600, caixa alta, rastreio `0.12em` |

Regras:
- Corpo nunca abaixo de `--texto-base`; parágrafo com `max-width: var(--espaco-largura-texto)` (40 rem, cerca de 70 caracteres).
- **h1 em até 3 linhas a 360 px** (`ux.md` 4.1), na prática até 55 caracteres. Medido com Alegreya 800 a 30,7 px (tela de 320), 32,2 px (360) e 32,7 px (375): "Ostras y mariscos frente al mar en el Ribeirão da Ilha" (54) e equivalentes em pt e en quebram em 3 linhas nas três larguras.
- Caixa alta só em rótulos curtos (até 4 palavras). Título nunca em caixa alta.
- `font-synthesis: none` para não gerar negrito ou itálico falso.
- Números de horário e telefone com `font-variant-numeric: tabular-nums`.

Nome tipográfico no cabeçalho desktop (a partir de 900 px; o logo fica ilegível abaixo de 64 px, então o nome acompanha): "Trapiche das Ostras" em `--fonte-titulos` 800, caixa alta, `1.0625rem`, rastreio `0.06em`, cor `--cor-primaria`, em uma linha. No celular o nome não aparece (falta largura, `ux.md` 5.2; o h1 logo abaixo diz o lugar). É texto (vem de `empresa.nome`), não imagem, e não substitui o logo.

---

## 4. Espaço, grade, raio, sombra, movimento, camadas

| Grupo | Variáveis | Notas |
|---|---|---|
| Espaço | `--espaco-xs` 4 px, `sm` 8, `md` 16, `lg` 24, `xl` 40, `xxl` 64 | Ritmo interno de componentes |
| Seção | `--espaco-secao` `clamp(3.5rem, 2rem + 6vw, 7rem)` | Padding vertical de toda seção (56 px a 375, 112 px no desktop) |
| Grade | `--espaco-gutter` `clamp(1rem, 0.5rem + 2.5vw, 2.5rem)`; `--espaco-largura-max` 75 rem (1200 px); `--espaco-largura-texto` 40 rem | Contêiner: `width: min(100% - 2 * gutter, largura-max)`. Desktop: 12 colunas, `gap` = gutter |
| Toque | `--espaco-alvo-toque` 44 px | Mínimo de altura e largura de todo alvo interativo |
| Alturas mínimas | `--espaco-barra-fixa` 64 px (sem a área segura); `--espaco-faixa-sazonal` 52 px; `--espaco-cabecalho-mobile` 56 px; `--espaco-cabecalho-desktop` 76 px; `--espaco-botao` 48 px | Base do orçamento da primeira dobra (6.1). Sempre como `min-height`, nunca `height`: com texto ampliado, zoom ou rótulo longo o bloco cresce em vez de cortar. Onde outra regra depende da altura real (barra fixa, banner de cookies), o script mede com `ResizeObserver` e grava em `--barra-h` / `--cookie-h` no `html` (variáveis de execução, fora de `tokens.json`); o token é só o valor inicial |
| Raio | `--raio-nenhum` 0 (fotos); `--raio-sm` 2 px (botões, selos); `--raio-md` 4 px (cartão de papel, banner); `--raio-circulo` 50 % (logo) | Sem pílula e sem arco |
| Sombra | `--sombra-papel` (cartão de cardápio na toalha, banner de cookies); `--sombra-barra` (barra fixa); `--sombra-foto` (foto do hero em fundo claro) | Nenhuma outra sombra |

Pontos de quebra (os do `ux.md`; não viram variável, usar estes valores em `@media`): `21.25rem` (340 px, abaixo disso a grade de fotos vira 1 coluna), `37.5rem` (600 px, tablet), `56.25rem` (900 px, grade de 12 colunas, cabeçalho fixo, sem barra fixa), `68.75rem` (1100 px, perguntas em duas colunas), `75rem` (1200 px, links do menu em linha).

Grupos que estão em `tokens.json` mas que `scripts/build-tokens.ts` **ainda não emite** (o schema aceita; o `validate` passa). O dev-frontend precisa acrescentar ao script, depois das linhas atuais:

```ts
emit('peso', tokens.tipografia.pesos)
emit('altura-linha', tokens.tipografia.alturasLinha)
emit('rastreio', tokens.tipografia.rastreio)
emit('movimento', tokens.movimento)
emit('camada', tokens.camadas)
```

Isso gera `--peso-titulo`, `--peso-destaque`, `--peso-corpo`, `--peso-corpo-forte`, `--altura-linha-*`, `--rastreio-titulo|rotulo|marca`, `--movimento-rapido|medio|lento|curva|curva-saida|deslocamento` e `--camada-cabecalho|barra-fixa|cookie|pular-conteudo`.

Movimento: `--movimento-rapido` 150 ms (cor de botão, sublinhado), `--movimento-medio` 240 ms (acordeão, barra fixa, entrada dos pratos), `--movimento-lento` 600 ms (linha d'água do hero, uma vez), `--movimento-curva` `cubic-bezier(0.2, 0.7, 0.2, 1)` para entradas, `--movimento-curva-saida` `cubic-bezier(0.4, 0, 1, 1)` para saídas, `--movimento-deslocamento` 12 px. Detalhe por efeito em `direcao-de-arte.md`, seção 8.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important; transition-delay: 0s !important; scroll-behavior: auto !important;
  }
}
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
```

Os atrasos também vão a zero: a entrada em sequência dos pratos (60 ms por prato) usa `transition-delay`, e sem zerar o atraso o prato ficaria invisível por alguns instantes mesmo sem animação.

---

## 5. Componentes e estados

Estrutura, ordem, ênfase e comportamento vêm de `briefing/ux.md`; aqui ficam medidas, cores e estados.

Regras comuns a todo elemento interativo:
- Alvo mínimo 44 x 44 px (inclui padding), com pelo menos 8 px entre alvos vizinhos. Exceções: 4 px entre os links do seletor de idioma, e 4 px entre os grupos do cabeçalho mobile abaixo de `21.25rem` (340 px), para caber em 320 px (5.3).
- **Foco visível**: `:focus-visible { outline: 2px solid var(--cor-foco-claro); outline-offset: 3px; }`. Dentro de fundo escuro (toalha, Festas, faixa, rodapé, barra fixa, banner) troca para `--cor-foco-escuro`. Superfície clara dentro de fundo escuro volta para o foco claro: `.cartao-papel :focus-visible { outline-color: var(--cor-foco-claro); }` (o cartão de papel na toalha é o único caso; o dourado sobre papel daria 1,33:1). Nunca `outline: none` sem substituto. Contraste do contorno contra o fundo vizinho na tabela da seção 2 (mínimo 8,4:1).
- Foco não encoberto (WCAG 2.4.11): a partir de 900 px, `html { scroll-padding-top: calc(var(--espaco-cabecalho-desktop) + var(--espaco-md)); }` (cabeçalho fixo). Abaixo de 900 px, com a barra fixa visível, `scroll-padding-bottom: calc(var(--barra-h, var(--espaco-barra-fixa)) + env(safe-area-inset-bottom) + var(--espaco-md))`. Em produção, enquanto o banner de cookies estiver aberto **e com `position: fixed`** (no modo estático de 5.13 a regra não se aplica), `scroll-padding-bottom: calc(var(--cookie-h) + var(--espaco-md))` (a barra não aparece ao mesmo tempo, então as duas regras nunca somam). As classes que ligam cada regra (`html.com-barra`, `html.com-cookie`) são postas e tiradas no `mounted`.
- **Modo de cores forçadas** (alto contraste do Windows): todo botão tem `border: 2px solid transparent` no estado padrão (os que já têm borda colorida mantêm a sua). A borda transparente vira uma borda visível na cor do sistema, então nenhum botão perde o contorno quando o fundo some. Ícones (WhatsApp, rota, cópia, visto, nova aba, estrela, "+" do acordeão, três traços e "×" do menu, seta da faixa) são sempre SVG com `currentColor`, nunca pseudo-elemento com `background`. Regras específicas no bloco `@media (forced-colors: active)` em 5.15.
- Hover só em `@media (hover: hover)`, para não "grudar" no toque. Nenhuma informação aparece só no hover.

### 5.1 Botões

Medidas: `min-height: var(--espaco-botao)` (48 px, a do orçamento da primeira dobra no `ux.md` 4.1; nunca `height`, para o rótulo poder quebrar em duas linhas); `border: 2px solid transparent` em toda variante sem borda própria (5.15); padding `0 var(--espaco-lg)`; Jost 600 `--texto-base`, rastreio `0.01em`; ícone 20 px à esquerda com `gap: 10px`; `--raio-sm`; largura total no celular (hero, seções, barra fixa) e largura do conteúdo a partir de 600 px. Ícones (WhatsApp, rota, cópia, nova aba) em SVG monocromático `currentColor`, `aria-hidden="true"`.

| Variante | Onde | Padrão | Hover | Foco | Ativo | Desabilitado |
|---|---|---|---|---|---|---|
| **Primário claro** | Hero (WhatsApp M1); "Como chegar" dentro de `#como-chegar` (ação principal dessa seção) | Fundo `primaria`, texto `primaria-texto` | Fundo `primaria-hover`; ícone desloca 2 px à direita | Contorno `foco-claro` 2 px, afastamento 3 px | Fundo `secundaria-profunda`, `translateY(1px)` | Fundo `desabilitado-fundo`, texto `desabilitado-texto`, `cursor: not-allowed`, sem hover |
| **Secundário claro** | Hero ("Como chegar"); Entrega (M2, ação da seção) | Transparente, borda 2 px `primaria`, texto `primaria` | Fundo `superficie` (sobre `fundo`) ou `fundo` (sobre `superficie`) | Igual ao primário | Fundo `linha` | Borda e texto `desabilitado-texto` |
| **Primário escuro** | O que servimos (M1, na toalha), CTA final, barra fixa | Fundo `superficie`, texto `primaria` | Fundo `fundo` | Contorno `foco-escuro` | Fundo `linha` | Como acima |
| **Secundário escuro** | CTA final e barra fixa ("Como chegar") | Transparente, borda 2 px `sobre-escuro`, texto `sobre-escuro` | Fundo `linha-escuro` | Contorno `foco-escuro` | Fundo `secundaria-profunda` | Borda e texto `sobre-escuro-suave` |
| **Dourado** | Só em Festas (M3) | Fundo `acento`, texto `acento-texto` | Fundo `acento-hover` | Contorno `foco-escuro` | `translateY(1px)` | Não se aplica |
| **Texto com ícone** (ênfase baixa) | "Copiar endereço" | Sem fundo nem borda, texto `primaria` sublinhado 1 px, ícone de cópia; 44 px de altura | Sublinhado 2 px | Contorno `foco-claro` | `translateY(1px)` | Não se aplica |
| **Ícone** (atalho de WhatsApp no cabeçalho mobile) | Cabeçalho abaixo de 900 px | 44 x 44, ícone 22 px `primaria`, borda 2 px `primaria`, `--raio-sm`, nome acessível pela chave `ctaWhatsapp` + `novaAba` | Fundo `superficie` | Contorno `foco-claro` | Fundo `linha` | Não se aplica |
| **Compacto** (WhatsApp no cabeçalho desktop, texto visível) | Cabeçalho a partir de 900 px | Secundário claro com altura 44 px e `--texto-sm` (ênfase média, menor que o do hero, como pede o `ux.md`) | Igual | Igual | Igual | Não se aplica |
| **Texto com ícone, copiado** (estado de sucesso de "Copiar endereço") | Como chegar, por 3 s depois de copiar | Rótulo da chave `enderecoCopiado`, ícone de visto no lugar do de cópia, texto `primaria` (14,18:1 sobre `fundo`), sublinhado some; mesma largura do estado padrão | Sem mudança | Contorno `foco-claro` (o foco continua no botão) | Sem mudança | Não se aplica |

Estado "copiado" do botão de copiar (Como chegar, 5.10):
- **Visível**: por 3 s o rótulo vira o da chave `enderecoCopiado` e o ícone de cópia vira um visto (a forma muda, não só a cor), sem mudar a largura (largura mínima fixada pelo rótulo maior entre `copiarEndereco` e `enderecoCopiado` no idioma). Depois de 3 s volta ao padrão. O foco fica no botão o tempo todo.
- **Anunciado**: uma região `<span class="visualmente-oculto" aria-live="polite">` ao lado do botão, **já presente e vazia no DOM antes do clique** (região criada junto com o texto não é anunciada). A cada cópia bem-sucedida: esvaziar a região e, no quadro seguinte (`requestAnimationFrame`), escrever o texto de `enderecoCopiado`, para que uma segunda cópia também seja anunciada; esvaziar de novo quando o estado volta ao padrão. Não usar `aria-live` no próprio botão (o nome acessível mudaria e seria lido duas vezes).
- **Falha**: se `navigator.clipboard.writeText` rejeitar, o botão continua no estado padrão, nada é anunciado e o evento `copiar_endereco` não dispara. Não há chave de erro (o schema fecha em 51 chaves); o endereço continua visível e selecionável logo acima.
- Só existe com a API de área de transferência (renderizado no `mounted`); sem JavaScript o botão não aparece.

Hierarquia: em cada bloco, um primário só; nunca dois botões de WhatsApp diferentes na mesma tela; nunca mais de dois botões lado a lado. Microtexto sob o botão em Jost 400 `--texto-xs`, `texto-suave` (ou `sobre-escuro-suave`), `margin-top: var(--espaco-xs)`.

Links de texto: cor herdada, sublinhado 1 px com `text-underline-offset: 0.2em`; hover sublinhado 2 px; foco como acima. Links que abrem nova aba levam o ícone de nova aba (12 px) e o texto oculto da chave `novaAba`.

### 5.2 Faixa sazonal

- **Marco**: `<aside aria-label>` com a chave `faixaAria` ("Aviso da temporada"), no DOM logo depois do link de pular conteúdo e **antes** do `<header>`, fora do `main`. Escolhido no lugar de pô-la dentro do `header`: a faixa não é navegação nem identidade do site, e como `aside` rotulado o leitor de tela a lista entre os marcos com nome próprio e pode pulá-la. Dentro, só o link. Quando a faixa não renderiza (estado D, privacidade), o `aside` também não existe.
- Primeiro bloco visível, acima do cabeçalho, largura total, **rola com a página**. Fundo `secundaria-profunda`, texto `sobre-escuro` em Jost 500 `--texto-sm`, `line-height: 1.4`.
- Altura reservada: `min-height: var(--espaco-faixa-sazonal)` (52 px, duas linhas em 360 px), também no HTML pré-renderizado; padding `5px var(--espaco-gutter)`. A partir de 900 px, uma linha centralizada com `min-height: 44px`.
- Quando as festas valem, "Festas de fim de ano" vai em `acento` Jost 600. Seta `→` em SVG `currentColor` `aria-hidden` no fim.
- A faixa inteira é um link (`#eventos` ou `#horario`, conforme o estado da data). Hover: sublinhado 2 px. Foco: contorno `foco-escuro` com `outline-offset: -4px`.
- Sem botão de fechar, sem animação. No estado D (a partir de 24/01/2027) não renderiza.

### 5.3 Cabeçalho e menu

Mobile (abaixo de 900 px), **não fixo**:
- Altura `--espaco-cabecalho-mobile` (56 px), fundo `fundo`, filete inferior 1 px `linha`.
- Esquerda: logo circular 44 px (link para `#inicio` na página inicial e para a página inicial do idioma, `/`, `/es/` ou `/en/` com o `basePath`, na privacidade; nome acessível = nome do restaurante). Sem o nome escrito (não cabe; o h1 logo abaixo o diz).
- Direita, nesta ordem: seletor PT ES EN (5.4), botão de ícone do WhatsApp (5.1), botão "Menu".
- **Largura (medida a 320 px, 288 px úteis com gutter de 16 px)**: logo 44 + seletor 140 (3 x 44 + 2 x 4) + WhatsApp 44 + Menu 44 = 272 px de alvos. Entre os quatro grupos (logo, seletor, WhatsApp, Menu): **4 px abaixo de `21.25rem`** (340 px), total 272 + 3 x 4 = **284 px**, cabe em 288; a partir de `21.25rem`, 8 px entre grupos (296 px, cabe nos 308 úteis de 340). O logo fica à esquerda com `margin-inline-end: auto`; os outros três grupos encostam à direita. Nenhum alvo encolhe abaixo de 44 x 44. Os 320 px CSS são a largura do critério de refluxo (WCAG 1.4.10, equivalente a 1280 px com zoom de 400%), então o cabeçalho cabe em uma linha nesse caso. Para texto ampliado sem zoom de página (1.4.4), o contêiner usa `flex-wrap: wrap`: se os rótulos crescerem, os grupos da direita descem para uma segunda linha em vez de criar rolagem horizontal.
- Botão "Menu": `summary` de `details` (ou botão com `aria-expanded`/`aria-controls` no `mounted`), 44 x 44, texto visível "Menu" (chave `menu`) em Jost 600 `--texto-xs` caixa alta acima de um ícone SVG de 20 px com três traços de 2 px em `currentColor` (`primaria`); aberto, troca para o SVG de "×" (a forma muda, não depende de cor). Fechado no HTML pré-renderizado.
- Fechamento do menu (em todas as larguras em que ele existe): ao escolher um item (o painel fecha e o foco segue para o `h2` da seção, como no `ux.md`) e com Esc (o foco volta para o botão "Menu"). **De 900 a 1199 px**, onde o painel abre sob o cabeçalho fixo e cobre o topo da seção, ele também fecha quando o foco sai do painel e do botão (`focusout` com `relatedTarget` fora do `details`) e com clique fora dele.
- Links do menu: na página inicial, `#ancora`; na privacidade, a página inicial do idioma com a âncora (`/#destaques`, `/es/#destaques` e assim por diante, com o `basePath`), já que as seções não existem ali.
- Painel do menu: abaixo de 900 px, abre **empurrando o conteúdo** logo abaixo do cabeçalho (não sobrepõe, não é modal). De 900 a 1199 px, sobrepõe o topo da página sob o cabeçalho fixo (ver Desktop abaixo). Fundo `superficie`, filete inferior 1 px `linha`. Itens em lista vertical, cada um com 48 px de altura, Jost 500 `--texto-base`, `texto`, separados por filete `linha`; hover sublinhado; foco claro. Sem animação de altura (abre direto).

Desktop (a partir de 900 px), **fixo** (`position: sticky; top: 0`, camada `--camada-cabecalho`):
- Altura `--espaco-cabecalho-desktop` (76 px), fundo `fundo`, filete inferior `linha`.
- Logo 56 px + nome tipográfico (seção 3) em uma linha.
- De 900 a 1199 px: os links de seção ficam no mesmo botão "Menu", com o painel abrindo sob o cabeçalho fixo. A partir de 1200 px: links em linha, Jost 500 `--texto-sm`, `texto`, hover sublinhado 2 px `primaria`; seção em vista com `aria-current="location"` e sublinhado 2 px (opcional).
- À direita: seletor de idioma e botão compacto de WhatsApp com texto.

Link "Pular para o conteúdo" (chave `pularConteudo`) é o **primeiro elemento focável, antes da faixa**, e leva a `#conteudo`: o próprio `<main id="conteudo" tabindex="-1">`, **em todas as páginas** (inicial e privacidade nos três idiomas), para o foco ir de fato para o início do conteúdo e o próximo Tab seguir dali. O `main` não mostra contorno ao receber foco por esse caminho (`main:focus { outline: none; }` é a única exceção permitida, porque o `main` não é controle). `#inicio` continua como âncora do hero para o menu e o logo.

Estilo do link com foco: fora da tela até receber foco; com foco, `position: fixed` no canto superior esquerdo (`top` e `left` = `var(--espaco-sm)`), camada `--camada-pular-conteudo`, `min-height: var(--espaco-alvo-toque)`, padding `var(--espaco-sm) var(--espaco-md)`, fundo `superficie`, texto `primaria` em Jost 600 `--texto-base` (12,69:1), `--raio-sm`. Anel de foco em duas cores (técnica C40 da WCAG), para funcionar tanto sobre a faixa marinho quanto sobre o cabeçalho creme: `outline: 2px solid var(--cor-foco-escuro); outline-offset: 2px; box-shadow: 0 0 0 2px var(--cor-secundaria-profunda);`. O anel interno marinho contrasta com o fundo do link (13,92:1) e com o creme do cabeçalho (15,56:1); o externo dourado contrasta com o marinho interno e com a faixa (10,47:1, acima dos 9:1 que a técnica pede entre as duas cores). Pares na seção 2. Em cores forçadas a sombra some e fica o contorno do sistema.

### 5.4 Seletor de idioma

- Três links reais na ordem PT, ES, EN. Texto visível: o código. Nome acessível: código + nome nativo em texto visualmente oculto ("PT Português"), para conter o texto visível (WCAG 2.5.3). Cada link com `lang` e `hreflang` do destino. Grupo em `<nav aria-label>` (chave `idiomaAria`).
- Cada link 44 x 44 px, Jost 600 `--texto-sm`, rastreio `0.08em`, 4 px entre os alvos.
- Padrão: `texto-suave`. Hover: `texto` + sublinhado 1 px. Atual: `aria-current="page"`, cor `primaria`, **sublinhado 2 px** com afastamento 6 px (indicador que não depende só de cor). Foco claro.
- No rodapé: nomes completos (Português, Español, English), cada link com `lang` e `hreflang` do destino ("Português" com `lang="pt-BR"`, "Español" com `lang="es"`, "English" com `lang="en"`), em lista vertical no celular, `sobre-escuro-suave`, atual em `sobre-escuro` com sublinhado 2 px, foco escuro, 44 px de altura por link.

### 5.5 Cartão de prato (grade de 6 fotos, sem preço)

- `<figure>` com `<img>` e `<figcaption>`. Não é interativo: sem hover, sem link, sem sombra.
- Foto em 3:4 com máscara radial que dissolve a borda na toalha:
  `mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%);` (mais `-webkit-mask-image`).
- Legenda abaixo da foto (nunca sobre ela): nome descritivo do prato em Jost 600 `--texto-sm`, `sobre-escuro`, `margin-top: var(--espaco-sm)`.
- Larguras: no celular, 2 colunas com `gap: 12px` (158 x 211 px em 360; ver seção 6); abaixo de 340 px, 1 coluna com a foto limitada a 240 px e centralizada. A partir de 900 px, 3 colunas x 2 linhas, cada foto com `max-width: 240px` (260 px para o peixe grelhado, **180 px** para a capa do vídeo de camarão), centralizada na coluna, sem esticar. O `ux.md` permite até 300 x 400; uso o limite menor para a foto não amolecer em tela 2x (`direcao-de-arte.md`, seção 6).
- Nunca mostrar preço, "R$" ou "consulte o preço" no cartão.

### 5.6 Cartão de papel (bloco "Ostras")

- Único cartão claro dentro da toalha; contém o `h3` Ostras e os três itens com a linha que explica cada um. Fundo `superficie`, padding `var(--espaco-xl) var(--espaco-lg)`, `--raio-md`, filete duplo do selo e sombra:
  `border: 1px solid var(--cor-primaria); box-shadow: inset 0 0 0 5px var(--cor-superficie), inset 0 0 0 6px var(--cor-primaria), var(--sombra-papel);`
- `h3` em Alegreya 800 `--texto-xl`, `primaria`. Cada item: nome em Jost 600 `--texto-base` `texto` e explicação em Jost 400 `--texto-sm` `texto-suave`; itens separados por filete 1 px `linha`.
- Destaque das gratinadas (mais citadas nas avaliações): selo em Jost 600 `--texto-xs`, caixa alta, `primaria`, borda 1 px `primaria`, `--raio-sm`, padding `2px 6px`, ao lado do nome, **mais** o nome em `--texto-lg` (o destaque não depende de cor). Nunca dourado.
- Foco dentro do cartão: `--cor-foco-claro` (ver regras comuns).
- Sem miniatura de foto (o `ux.md` a deixa opcional; a foto do hero já foi vista e repetida na toalha ficaria fora do conceito).

### 5.7 Avaliações

- **Bloco de nota** (Google e Tripadvisor, lado a lado no celular): sem caixa, filete superior 2 px `primaria`. Número em Alegreya 800 `--texto-numero`, `primaria`; ao lado ou abaixo, a plataforma e "650 avaliações" em Jost 500 `--texto-sm` `texto`. Linha da data da contagem em Jost 400 `--texto-xs` `texto-suave`, uma vez para os dois blocos. Estrelas: 5 SVGs de 14 px `primaria`, preenchimento parcial proporcional, `aria-hidden="true"`; número e contagem sempre em texto. Valores vêm dos campos de avaliação do conteúdo.
- **Citação** (sem caixa e sem sombra): filete superior 2 px `primaria` de 48 px; texto literal em Alegreya itálico `--texto-destaque`, `texto`, entre aspas tipográficas; assinatura "Nome · Plataforma · data" em Jost 400 `--texto-sm` `texto-suave`, nome em 600; data com `citacaoCerca` quando `dataAproximada`. A primeira (Bruna L.) com ênfase maior: `font-size: var(--texto-xl)` no itálico. Em pt: só a citação e a assinatura.
- **Citação em `/es/` e `/en/`** (a tradução livre é obrigatória, D18). Um `<figure>` com quatro partes, nesta ordem no DOM e na leitura (de cima para baixo, sem reordenar por CSS):
  1. Rótulo visível da chave `citacaoOriginal` (texto do arquivo do idioma), num `<p>` no idioma da página, Jost 600 `--texto-xs` caixa alta, `texto-suave`, `margin-bottom: var(--espaco-xs)`.
  2. A citação literal num `<blockquote lang="pt-BR">`, com o mesmo tratamento da versão em pt (Alegreya itálico `--texto-destaque`, `texto`, aspas tipográficas). Só o texto original fica dentro do `lang="pt-BR"`.
  3. A tradução num `<p>` no idioma da página (sem `lang` próprio), `margin-top: var(--espaco-sm)`: o rótulo da chave `citacaoTraducao` em Jost 600 `--texto-sm` seguido de dois-pontos e do texto de `traducao` em Jost 400 `--texto-base`, cor `texto-suave` (6,90:1 sobre `fundo`). Ênfase menor que a citação (sans, sem itálico, cor suave), mas corpo legível; sem aspas, para não parecer outra citação literal.
  4. A assinatura num `<figcaption>`, fora do `blockquote` e fora do `lang="pt-BR"` (fica no idioma da página): nome, plataforma e data formatada no idioma da página (mês por extenso no idioma; `citacaoCerca` quando `dataAproximada`).
- Mesmo tratamento para as citações dentro da toalha (Luiza S., Nereide M.), inclusive as quatro partes em es e en, trocando `texto` por `sobre-escuro`, `texto-suave` por `sobre-escuro-suave` (8,69:1 sobre `secundaria`) e o filete por `sobre-escuro`.
- Link "Ver avaliações no Google": link de texto com ícone de nova aba, ênfase baixa.

### 5.8 Festas de fim de ano (`#eventos`, até 31/12/2026)

- Fundo `secundaria-profunda`: a única seção com dourado, para quem vem da faixa reconhecer que chegou.
- `h2` em Alegreya itálico 500 `--texto-xxl`, `acento` (eco do "Fim de Ano" dourado da arte). Frase de convite em Jost 400 `--texto-lg` `sobre-escuro`.
- Lista das quatro ocasiões: vertical, cada item em Jost 500 `--texto-base` `sobre-escuro` com marcador de traço de 16 x 2 px em `acento`, 44 px de altura por linha, filete 1 px `linha-escuro` entre itens.
- Linha de horário em Jost 600 `--texto-base`; "Reserve sua data!" em Alegreya itálico `--texto-destaque` `sobre-escuro`; botão dourado; microtexto (campos a completar) em `sobre-escuro-suave`.
- Sem foto e sem ícones de emoji.

### 5.9 Entrega (`#delivery`)

- Bloco curto em `superficie`. Celular: onda tripla + `h2` em Alegreya 800 `--texto-xl` (tamanho de h3 de propósito: seção curta) + linhas de texto + botão secundário claro em largura total (cerca de 220 px de altura no total). A partir de 900 px: uma linha em grade 7/5, texto à esquerda, botão à direita. iFood só em texto, sem logo nem link.

### 5.10 Horário e como chegar (`#horario`, bloco `#como-chegar`)

- **Bloco de temporada** (só enquanto vale): fundo `superficie`, barra de 4 px `primaria` à esquerda, padding `var(--espaco-md) var(--espaco-lg)`, `--raio-md` nos cantos da direita. Rótulo em Jost 600 `--texto-xs` caixa alta `primaria`; datas e horário em Alegreya 800 `--texto-xl` `primaria`. Ênfase maior que o horário regular, como pede o `ux.md`.
- **Horário regular**: uma linha por item de `horarios`, Jost 500 `--texto-lg` `texto`, `tabular-nums`. Item aberto com a chave `horarioRegular` ("Terça a domingo, a partir das 11h30"); item com `fechado: true` com a chave `horarioFechado` ("Segunda: fechado"), mesma fonte, mesma cor e logo abaixo (o dia fechado é dito em texto, não por cor nem por risco). Enquanto a temporada vale (estados A a C, até 23/01/2027), rótulo de `horariosEspeciais[0].rotuloRegular` ("Fora da temporada") em Jost 600 `--texto-xs` caixa alta `texto-suave` acima das linhas; o texto vem do conteúdo, nunca fixo no componente. A partir de 24/01/2027 (estado D), sem bloco de temporada e sem rótulo: só as linhas do horário. Sem tabela por dia, sem hora de fechamento do expediente, sem "hoje", sem "aberto agora".
- **Como chegar**: endereço em Alegreya 800 `--texto-xl` `texto`, texto selecionável, num elemento próprio com `lang="pt-BR"` nas páginas es e en (o endereço não é traduzido; a mesma regra vale no rodapé, 5.14); botão primário claro "Como chegar"; botão de texto "Copiar endereço" com o estado de sucesso visível e anunciado descrito em 5.1. Sem mapa embutido e sem coordenadas visíveis (a latitude e a longitude ficam só no JSON-LD, D26).

### 5.11 Acordeão (perguntas, `#faq`)

- `details`/`summary` (ou botão com `aria-expanded`). Lista com filete superior 2 px `primaria` e filetes 1 px `linha` entre itens. `summary` de largura total, altura mínima 48 px, padding vertical `var(--espaco-md)`, Jost 600 `--texto-lg` `texto`; ícone "+" de 20 px em SVG `currentColor` (`primaria`), duas barras de 2 px, à direita, `aria-hidden`; esconder o marcador nativo (`list-style: none`, `::-webkit-details-marker { display: none }`).
- Aberto: ícone gira 45° (vira "×") e a pergunta fica em `primaria`: a forma do controle muda, não só a cor. Resposta em Jost 400 `--texto-base` `texto`, `padding-bottom: var(--espaco-lg)`, presente no HTML pré-renderizado; links inline sublinhados.
- Todas as perguntas visíveis (5 ou 6), sem "ver todas". Abrir uma não fecha as outras.
- Hover: pergunta sublinhada 1 px. Foco: contorno `foco-claro` com `outline-offset: 2px`.
- **Resposta fechada não é focável nem lida**. Com `details` nativo sem animação isso já acontece. Se a abertura for animada (`grid-template-rows: 0fr` para `1fr`, `direcao-de-arte.md` seção 8), o painel fica no DOM e precisa, enquanto fechado, de `visibility: hidden` e do atributo `inert`. Ao abrir: tira `inert` e põe `visibility: visible` no início. Ao fechar: `visibility` só vira `hidden` no fim da transição (`transition: grid-template-rows var(--movimento-medio), visibility 0s linear var(--movimento-medio)`), e `inert` volta no mesmo momento. Links dentro de resposta fechada nunca recebem Tab.
- Com `prefers-reduced-motion: reduce`: abre e fecha direto, sem animar altura nem girar o ícone (o ícone troca de "+" para "×" de uma vez).

### 5.12 Barra fixa (abaixo de 900 px)

- Fixa no pé da tela, fundo `secundaria-profunda`, `--sombra-barra`, padding `var(--espaco-sm) var(--espaco-gutter)` + `env(safe-area-inset-bottom)`. Dois botões de mesma largura com `gap: var(--espaco-sm)`: primário escuro "WhatsApp" e secundário escuro "Como chegar", `min-height: var(--espaco-botao)` (48 px), ícone. A barra também usa `min-height: var(--espaco-barra-fixa)`, nunca `height`. Rótulo até 14 caracteres; a 320 px ou com zoom, o rótulo quebra em duas linhas (o botão cresce), nunca corta.
- Aparece quando o hero saiu inteiro da tela; some quando o CTA final ou o rodapé entram e com o menu aberto. Em produção (com `ga4Id`) também some enquanto o banner de cookies estiver aberto; na demonstração (`ga4Id` vazio) não há banner, então nada a suprime por esse motivo e ela segue só as regras anteriores. Entra com `translateY(100%)` para 0 em `--movimento-medio`; com `prefers-reduced-motion`, sem animação. Escondida: `aria-hidden` e links fora da tabulação (`inert`). **Com o foco dentro dela, não se esconde**: se o CTA final ou o rodapé entrarem na tela enquanto um botão da barra tem foco, ela espera o foco sair (`focusout`) para sumir, para o foco nunca cair num elemento escondido.
- Visível: `body { padding-bottom: calc(var(--barra-h, var(--espaco-barra-fixa)) + env(safe-area-inset-bottom)); }` e o `scroll-padding-bottom` das regras comuns. `--barra-h` é a altura real medida com `ResizeObserver` (cresce quando o rótulo quebra em duas linhas ou com texto ampliado); sem JavaScript a barra não existe.
- Em `<aside>` com `aria-label` (chave `barraAria`). Camada `--camada-barra-fixa`.
- Sem botão flutuante de WhatsApp (o `WhatsAppFloat` já foi removido).

### 5.13 Banner de cookies

- **Só existe em produção**, com `ga4Id` preenchido em `site.config.ts` (`consentStore.necessario`, arquitetura seção 9). Na demonstração (`ga4Id` vazio) o componente não renderiza e não há cookie de medição. As regras abaixo valem para quando ele existir.
- **Marco e posição no DOM**: `<aside aria-label>` com a chave `cookieAria`, logo depois do `<header>` e antes do `<main>`, para ser alcançado cedo por Tab e pelo leitor de tela e aparecer na lista de marcos com nome próprio. Não é `dialog` (não é modal). Visualmente: `position: fixed; bottom: 0`.
- **Altura**: 140 px em 360 px é **meta** do `ux.md` 4.1, não `max-height`. Nada de altura máxima nem de `overflow: hidden`: com texto ampliado ou outro idioma ele cresce. Conta da meta a 360 px (296 px úteis dentro do padding `var(--espaco-md)`): texto em Jost 400 `--texto-xs` (13 px, `line-height: 1.5`) em até 3 linhas (59 px) + `var(--espaco-sm)` + botões de 44 px lado a lado + padding de 16 px em cima e embaixo = cerca de 140 px. Medido com as métricas de `jost-400-600-latin.woff2`: o `cookieTexto` atual em pt (100 caracteres) ocupa 578 px a 13 px, ou seja, 2 linhas. A meta vale enquanto o `cookieTexto` de cada idioma couber em 3 linhas (até cerca de 150 caracteres); es e en ainda não foram medidos (conteúdo de B2). A altura real é medida e gravada em `--cookie-h`, usada no `scroll-padding-bottom` (regras comuns de 5) enquanto ele estiver aberto **e fixo**; no modo estático (item abaixo) a classe `html.com-cookie` não é aplicada, porque o banner não cobre nada.
- **Telas estreitas e zoom alto**: abaixo de `21.25rem` (340 px, inclui 320 px) ou com pouca altura útil (`@media (max-height: 31.25rem)`, caso de zoom alto e celular deitado), o banner deixa de ser fixo e vira `position: static`, no fluxo, entre o cabeçalho e o hero: empurra a página em vez de cobrir a metade da tela.
- Largura total no celular. A partir de 900 px: canto inferior esquerdo, `max-width: 28rem`.
- **Foco depois de Aceitar ou Recusar**: o banner some e o foco vai para o elemento que tinha foco antes de o usuário entrar no banner (guardado no `focusin` do banner); se não havia nenhum (entrou direto, ou o elemento sumiu), vai para `#conteudo` (o `main` com `tabindex="-1"`). Nunca fica no `body`.
- Fundo `secundaria-profunda`, texto `sobre-escuro`, link de privacidade sublinhado, `--raio-md` só no desktop, `--sombra-papel`.
- "Aceitar" e "Recusar" com o **mesmo peso visual** (dois secundários escuros). Não modal, não prende o foco. Camada `--camada-cookie`. A barra fixa não aparece enquanto ele está aberto.

### 5.14 Rodapé

- Fundo `secundaria-profunda`, texto `sobre-escuro`, microtexto `sobre-escuro-suave`. Logo circular 96 px, nome em Alegreya 800 `--texto-xl`, "desde 2007" em Alegreya itálico.
- Celular: uma coluna. A partir de 900 px: três colunas (marca; contato e endereço; horário, idiomas e privacidade).
- **Rótulos dos grupos são títulos `h2`**: `rodapeEndereco`, `rodapeContato`, `rodapeHorario` e `rodapeIdiomas`, estilizados como rótulo (Jost 600 `--texto-xs`, caixa alta, rastreio `0.12em`, `sobre-escuro-suave`). O rodapé fica fora do `main` e o `h2` é o nível que segue o `h1` da página sem pular nível; assim quem navega por títulos chega a endereço, contato e horário. O nome do restaurante, "desde 2007" e o logo não são título (`<p>`). Na privacidade, os mesmos `h2`.
- Endereço do rodapé num elemento com `lang="pt-BR"` nas páginas es e en (inclusive a privacidade em es e en), como em 5.10.
- Bloco de horário (título da chave `rodapeHorario`): as linhas de `horarios` com `horarioRegular` e `horarioFechado`, como em 5.10, em Jost 400 `--texto-base` `sobre-escuro` com `tabular-nums`; enquanto a temporada vale, a linha da temporada (`textoAntes` ou `textoDurante`) em `sobre-escuro-suave` logo abaixo. No estado D, só as linhas regulares.
- Links com sublinhado e 44 px de altura (espaçamento vertical); telefone em `tabular-nums`. Seletor de idioma com nomes completos e `lang` por link (5.4). Padding inferior extra no celular quando a barra fixa estiver visível (a barra some quando o rodapé entra, então basta o padding normal da seção).

### 5.15 Cores forçadas (alto contraste do Windows)

No modo de cores forçadas o navegador troca cores de texto, fundo e borda pelas do sistema e remove `box-shadow`. O que precisa continuar visível é a forma dos controles e os indicadores de estado:

```css
@media (forced-colors: active) {
  /* Botões: a borda transparente do estado padrão vira borda do sistema; reforço explícito */
  .botao, .botao-icone, .botao-texto, .botao-menu { border: 2px solid ButtonText; }
  .botao[disabled], .botao[aria-disabled="true"] { border-color: GrayText; color: GrayText; }
  /* Foco: contorno do sistema (a sombra do pular conteúdo some) */
  :focus-visible { outline: 2px solid Highlight; outline-offset: 3px; }
  /* Ícones SVG acompanham o texto */
  svg { forced-color-adjust: auto; color: currentColor; }
  /* Superfícies que dependiam de fundo ou sombra para existir ganham borda */
  .cartao-papel, .bloco-temporada, .aviso-demonstracao, .banner-cookies, .barra-fixa { border: 1px solid CanvasText; }
  /* Faixa sazonal: o link precisa parecer link sem a cor de fundo */
  .faixa a { text-decoration: underline; }
  /* Idioma atual e item aberto do acordeão já usam sublinhado e troca de ícone, que sobrevivem */
}
```

Os nomes de classe são ilustrativos; o dev usa os do componente. Elementos decorativos (linha d'água, guarda-corpo, onda tripla, máscara das fotos) podem sumir neste modo sem perda de informação.

---

## 6. Layout por seção

Ordem, âncoras, conteúdo interno e ênfases seguem `briefing/ux.md` (seções 3 a 6). Celular desenhado para 360 x 640 (pior caso do `ux.md`) e conferido em 320 e 375 px; margem lateral 16 px (`--espaco-gutter` vale 1 rem até cerca de 360 px). Tablet de 600 a 899 px; desktop a partir de 900 px (grade de 12 colunas, contêiner de 75 rem).

### 6.1 Orçamento da primeira dobra (360 x 640, com os tokens deste arquivo)

| Bloco | Medida | Acumulado |
|---|---|---|
| Faixa sazonal (2 linhas reservadas) | 52 px (`--espaco-faixa-sazonal`) | 52 |
| Cabeçalho mobile | 56 px (`--espaco-cabecalho-mobile`) | 108 |
| Respiro superior do hero | 16 px (`--espaco-md`) | 124 |
| h1, 3 linhas | `--texto-hero` a 360 px = 32,2 px x 1,04 x 3 = 100 px | 224 |
| Respiro 8 + apoio em **1 linha** (Alegreya itálico `--texto-destaque` 18,4 px x 1,3) | 8 + 24 | 256 |
| Respiro 8 + prova (número Alegreya 800 1,25 rem + estrelas + "650 avaliações no Google") | 8 + 24 | 288 |
| Respiro 4 + `hero.horarioCurto` ("A partir das 11h30", Jost `--texto-base` x 1,4) | 4 + 24 | 316 |
| Respiro 16 + botão primário (WhatsApp) | 16 + 48 | 380 |
| Respiro 4 + microtexto (`--texto-xs`) | 4 + 20 | 404 |
| Respiro 8 + botão secundário (Como chegar) | 8 + 48 | **460** |
| Foto do hero começa | + 16 | 476 |

O que fica abaixo do hero depende do ambiente. A pilha acima é a mesma nos dois estados:

| Estado | O que ocupa o pé da tela na primeira pintura | Espaço livre para o hero | Segundo botão termina | Critério |
|---|---|---|---|---|
| **Demonstração** (`ga4Id` vazio, o publicado hoje) | Nada: não há banner, e a barra fixa só entra quando o hero sai inteiro da tela (5.12). Mesmo que ela estivesse visível, ocuparia de 576 a 640 px (64 px + área segura) | 0 a 640 px | cerca de 460 px | e2e da arquitetura (seção 18): "Como chegar" do hero termina até 500 px em 360 x 640 |
| **Produção** (`ga4Id` preenchido, primeira visita) | Banner de cookies fixo com meta de 140 px (5.13), de cerca de 500 a 640 px; a barra fixa não aparece enquanto ele estiver aberto. Abaixo de 340 px o banner fica estático entre o cabeçalho e o hero, e o hero desce a altura do banner (aceito: a 320 px a prioridade é não cobrir a tela) | 0 a cerca de 500 px | cerca de 460 px, 40 px acima do banner | `ux.md` 4.1: os dois botões inteiros acima do banner aberto, captura em 360 x 640 e 375 x 667 nos três idiomas |

No estado D (a partir de 24/01/2027) a faixa sazonal não renderiza: toda a pilha sobe 52 px e o segundo botão termina em cerca de 408 px, nos dois ambientes.

Folga e o que a consome: o orçamento conta o apoio em **1 linha** e o h1 em 3. A linha de apoio será encurtada para até 40 caracteres: medido com a fonte real (Alegreya itálico 500, métricas do arquivo `alegreya-italic-500-latin.woff2`), 37 a 41 caracteres de texto comum em pt, es e en ocupam de 255 a 275 px a 18,4 px (360 px de tela, 328 px úteis) e cerca de 270 px a 18,1 px (320 px de tela, 288 px úteis): cabe em uma linha nas três larguras. O texto atual em `content/site.json` tem 66 caracteres e quebra em 2 linhas (+24 px, segundo botão em cerca de 484 px): ainda dentro do critério de 500 px da demonstração, mas a 16 px do banner em produção. Por isso o limite de 40 vale para os três idiomas. Quebra do h1 medida com a fonte real a 360 px (Alegreya 800, 32 px, 328 px úteis): títulos de 50 a 54 caracteres em pt, es e en ficam em 3 linhas. Se o texto final passar do orçamento, encurta o texto (copywriter, localizador), não a escala.

`hero.horarioCurto` é texto fixo do conteúdo, igual nos estados A a D: o hero nunca lê `etichette.horarioRegular`, o texto da temporada nem o dia fechado, então essa linha não muda de altura com a data.

### 6.2 Seções

| # | Seção (âncora) | Fundo | Celular | Desktop (≥ 900 px) |
|---|---|---|---|---|
| 0 | Faixa sazonal (sem id) | `secundaria-profunda` | 52 px reservados, link inteiro | 1 linha centralizada, 44 px |
| 1 | Cabeçalho (sem id) | `fundo` | Não fixo, 56 px: logo 44 · PT ES EN · ícone WhatsApp · Menu | Fixo, 76 px: logo 56 + nome · links (≥ 1200 px; de 900 a 1199 no Menu) · PT ES EN · WhatsApp compacto |
| 2 | Hero (`#inicio`) | `fundo` | Ordem do DOM: h1, apoio (1 linha), prova, `hero.horarioCurto` (fixo, "A partir das 11h30", em todos os estados), botão primário, microtexto, botão secundário, foto (orçamento em 6.1). **Foto depois dos botões**, em 3:4, alinhada à direita, `width: min(60vw, 240px)` (cerca de 216 x 288 a 360 px; 432 px de imagem em tela 2x, nítida), com a linha d'água saindo do horizonte da foto (29 % da altura) até a borda esquerda da tela | Colunas 1 a 7: h1, apoio, prova, `hero.horarioCurto`, botões lado a lado (primário à esquerda), microtexto. Colunas 9 a 12: foto 3:4 com 360 x 480 px, moldura de filete duplo e `--sombra-foto`; no DOM depois do texto. A linha d'água sai do horizonte da foto até a borda esquerda; o h1 termina acima dela. Sem segunda foto sobreposta. Cabe em 1440 x 900 abaixo do cabeçalho |
| 3 | O que servimos (`#destaques`) | `secundaria` (toalha) | h2 + linha de abertura (`sobre-escuro`); cartão de papel "Ostras" (5.6) em largura total; citação de Luiza S. na toalha; `h3` "Peixes e frutos do mar" + **grade de 6 fotos** em 2 colunas, `gap: 12px`, cada foto 3:4 (158 x 211 a 360 px), legenda embaixo; abaixo de 340 px, 1 coluna; linha "Também citados pelos clientes" + citação de Nereide M.; `h3` Petiscos, porções e drinques + uma linha; botão primário escuro (M1) + microtexto + prova curta "4,6 no Google" | Topo em duas colunas: cartão "Ostras" nas colunas 1 a 6, citação de Luiza S. nas colunas 7 a 12 (centrada na vertical). Grade de 6 fotos em **3 colunas x 2 linhas** com `max-width: 51rem` centralizada (fotos até 240 px, coluna do meio deslocada 32 px para baixo, efeito de pratos postos na mesa). Faixa final em duas colunas: "Também citados" + Nereide M. à esquerda, botão + microtexto + prova à direita |
| 4 | Avaliações (`#avaliacoes`) | `fundo` | h2; dois blocos de nota lado a lado (Google, Tripadvisor) + linha da data da contagem; três citações empilhadas com 40 px entre elas, a de Bruna L. primeiro e maior; link "Ver avaliações no Google" | Notas empilhadas nas colunas 1 a 4; citações nas colunas 5 a 12: Bruna L. em cima, maior, e as outras duas lado a lado embaixo. Sem carrossel |
| 5 | Festas de fim de ano (`#eventos`, até 31/12/2026) | `secundaria-profunda` | Uma coluna: h2 dourado, convite, lista das 4 ocasiões, horário, "Reserve sua data!", botão dourado em largura total, microtexto | Duas colunas alinhadas ao topo: h2, convite e lista nas colunas 1 a 6; horário, "Reserve sua data!", botão e microtexto nas colunas 8 a 12 |
| 6 | Entrega (`#delivery`) | `superficie` | Bloco de cerca de 220 px: onda tripla, h2, textos, botão secundário claro | Uma linha 7/5: texto à esquerda, botão à direita |
| 7 | Horário e como chegar (`#horario`, bloco `#como-chegar`) | `fundo` | Linha d'água curta; h2; `h3` Horário: bloco de temporada (até 23/01/2027) + rótulo `rotuloRegular` ("Fora da temporada", só enquanto a temporada vale) + linhas `horarioRegular` e `horarioFechado`; `h3` Como chegar: endereço, botão primário claro "Como chegar", botão de texto "Copiar endereço" (estado copiado em 5.1) | Duas colunas iguais: Horário (1 a 6) e Como chegar (7 a 12), com os dois botões lado a lado |
| - | Divisor guarda-corpo | `fundo` | 14 px, cor `linha`, largura do contêiner | Igual |
| 8 | Perguntas frequentes (`#faq`) | `fundo` | h2; acordeão com todas as perguntas (5 ou 6) | Até 1099 px: coluna única de cerca de 760 px (47,5 rem) centralizada. A partir de 1100 px: h2 nas colunas 1 a 4, lista nas colunas 5 a 12 |
| 9 | CTA final (`#contato`) | `secundaria` (toalha) | Linha d'água curta; h2 "Esperamos por você!" em Alegreya itálico `--texto-xxl` `sobre-escuro`; `ctaFinal.texto` (bairro) em Jost 400 `--texto-base` `sobre-escuro` e, na linha seguinte, `ctaFinal.horarioCurto` (fixo, "A partir das 11h30", em todos os estados; nunca `etichette.horarioRegular`) em Jost 600 `--texto-base` `sobre-escuro` com `tabular-nums`; primário escuro e secundário escuro empilhados; prova curta; guarda-corpo em `linha-escuro` na borda inferior | Bloco centrado de 40 rem, botões lado a lado |
| 10 | Rodapé (sem id) | `secundaria-profunda` | Uma coluna | Três colunas |
| - | Barra fixa | `secundaria-profunda` | Abaixo de 900 px, regras em 5.12 | Não existe |
| P | Privacidade (`/privacidade`, `/es/privacidade`, `/en/privacidade`) | `fundo` | Sem faixa sazonal e sem barra fixa; cabeçalho e rodapé iguais; coluna única de 40 rem. Ordem: link de voltar (chave `privacidadeVoltar`, link de texto); **aviso de demonstração** (`privacidade.avisoDemonstracao`, só se o campo existir e `site.config.noindex` for `true`; some na publicação real): bloco com fundo `superficie`, barra de 4 px `primaria` à esquerda, padding `var(--espaco-sm) var(--espaco-md)`, `--raio-md` nos cantos da direita, texto Jost 500 `--texto-sm` `texto` (13,10:1), parágrafo comum sem `role="alert"`; h1 (`privacidadeTitulo`) em `--texto-xxl`; logo abaixo do h1, **data de atualização** com a chave `privacidadeAtualizadaEm` e `privacidade.atualizadoEm` em data longa no idioma, num `<time datetime="AAAA-MM-DD">`, Jost 400 `--texto-sm` `texto-suave` (6,90:1); intro e blocos com h2 em `--texto-xl` e corpo Jost `--texto-base`; link de voltar de novo no fim. `privacidade.descricao` vai só na meta `description` (não aparece na página) | Igual, centralizada |

Ritmo vertical: toda seção usa `padding-block: var(--espaco-secao)`, exceto faixa, hero (topo `--espaco-md` no celular e `--espaco-xxl` no desktop), entrega (`calc(var(--espaco-secao) / 2)`) e rodapé.

---

## 7. Elementos gráficos (SVG para implementar)

Todos decorativos (`aria-hidden="true"`), em `currentColor` ou via `mask-image` com `background-color` de token.

**Guarda-corpo** (padrão repetido na horizontal, 24 x 14):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="14" viewBox="0 0 24 14"><path d="M0 1h24M11 1v13M0 13.5h24" fill="none" stroke="#000" stroke-width="2"/></svg>
```

Uso: `height: 14px; background-color: var(--cor-linha); mask: url(guarda-corpo.svg) repeat-x left center / 24px 14px;`.

**Onda tripla** (28 x 12):

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="28" height="12" viewBox="0 0 28 12"><path d="M2 3.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 7 0M5 8.5c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 7 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
```

**Linha d'água**: elemento de 1 px (`block-size: 1px; background: var(--cor-mare)`), posicionado no hero com `top: calc(<topo da foto> + 0.29 * <altura da foto>)`. Com a foto em 3:4 e largura `W`, a altura é `W * 4 / 3` e o horizonte fica em `W * 0.3867` a partir do topo da foto.

**Filete duplo da foto do hero**: `outline: 1px solid var(--cor-primaria); outline-offset: 6px; border: 1px solid var(--cor-primaria);` (a foto não é focável, então `outline` aqui não conflita com foco).

---

## 8. Imagens e logo

Fotos: proporções, recortes por foto, larguras máximas, formatos, `srcset` e `sizes` em `direcao-de-arte.md`, seção 6. O texto alternativo das fotos vem só do conteúdo (`content/site.json`, `site.es.json`, `site.en.json`, redigido a partir de `briefing/copy.md`); as diretrizes não sugerem `alt`. Direito de uso (decisão do orquestrador, 08/12/2026): as fotos públicas do Instagram do próprio cliente valem para a demonstração, com a origem registrada em `briefing/assets/ORIGEM.md`; produção depende da confirmação do dono (P2).

### Logo e favicon (gerados em `public/img/`)

Gerados de `briefing/assets/logo/logo-perfil-150.jpg` (150 x 150, única versão existente) com PIL, redução LANCZOS, sem nitidez artificial e sem ampliar. A versão circular aplica só uma máscara transparente fora do aro externo (centro 74,5 / 74,5, raio 63 px, 3 px de creme além do aro). Nenhum traço do logo foi alterado.

| Arquivo | Tamanho | Fundo | Uso |
|---|---|---|---|
| `logo-150.png`, `logo-150.webp` | 150 x 150 | Creme opaco | Manifest do PWA, `apple-touch-icon`, Open Graph de apoio. Já referenciado em `index.html`, `vite.config.ts`, `SiteHeader.vue` e `FooterSection.vue` |
| `logo-96.*`, `logo-64.*`, `logo-48.*` | 96, 64, 48 | Creme opaco | Só sobre `superficie` (`#F2E4C9`, o mesmo creme do JPEG, então o quadrado não aparece) |
| `logo-circulo-128.*`, `-96.*`, `-64.*`, `-48.*` | 128, 96, 64, 48 | Transparente fora do aro | **Padrão do site**: cabeçalho e rodapé, sobre qualquer fundo |
| `favicon.ico` | 16, 32, 48 | Transparente | `<link rel="icon" href="…/img/favicon.ico" sizes="48x48">` |
| `favicon-32.png` | 32 | Transparente | `<link rel="icon" type="image/png" sizes="32x32" href="…/img/favicon-32.png">` |

Uso no cabeçalho: `<img src="logo-circulo-64.webp" srcset="logo-circulo-48.webp 48w, logo-circulo-64.webp 64w, logo-circulo-96.webp 96w, logo-circulo-128.webp 128w" sizes="(min-width: 56.25rem) 56px, 44px" width="44" height="44" alt="">`. No celular o nome não aparece ao lado, então o link do logo leva como nome acessível o nome do restaurante (de `empresa.nome`). Rodapé: 96 px CSS com `logo-circulo-96` e `-128`. O logo nunca passa de 128 px CSS (acima disso amplia o original).

Especificação para o dev-frontend (arquivos dele): `index.html` com os dois `<link rel="icon">` acima, `<link rel="apple-touch-icon" href="…/img/logo-150.png">` e `<meta name="theme-color" content="#081A30">`; manifest com `theme_color: '#081A30'`, `background_color: '#F7F1E6'`, ícone `img/logo-150.png` (150 x 150, `purpose: 'any'`). O manifest fica limitado a 150 px (sem ícone de 192 ou 512 nem `maskable`) até o dono mandar o vetor ou um PNG grande (P2).

---

## 9. Troca de variáveis (CSS atual da Bio Care para os tokens novos)

O `src/styles/base.css` e os componentes ainda usam nomes do cliente anterior. Quando o dev-frontend refizer o CSS por estas diretrizes:

| Variável antiga | Variável nova | Observação |
|---|---|---|
| `--cor-primaria` (terracota) | `--cor-primaria` | Mesmo nome, agora marinho |
| `--cor-primaria-texto` | `--cor-primaria-texto` | Agora creme |
| `--cor-secundaria` (espresso) | `--cor-secundaria` | Agora toalha marinho |
| `--cor-escuro-profondo` | `--cor-secundaria-profunda` | Nome antigo sai |
| `--cor-sobre-escuro` | `--cor-sobre-escuro` | Igual |
| `--cor-oro` (texto sobre escuro) | `--cor-sobre-escuro-suave` | Nome antigo sai |
| `--cor-oro` (foco sobre escuro, `base.css`) | `--cor-foco-escuro` | |
| `--cor-acento-escuro` | `--cor-acento` | Só sobre escuro |
| `--cor-linha` | `--cor-linha` (claro) / `--cor-linha-escuro` (escuro) | |
| `--cor-texto`, `--cor-texto-suave`, `--cor-fundo`, `--cor-superficie` | Iguais | Valores novos |
| `--raio-arco` | (sai) | Sem arco neste projeto |
| `--raio-lg`, `--raio-pill` | `--raio-md` / `--raio-sm` | Sem pílula |
| `--gutter` | `--espaco-gutter` | |
| `--texto-*`, `--espaco-xs` a `xxl` | Mesmos nomes | Valores novos; `--texto-destaque`, `--texto-numero`, `--espaco-secao` são novos |

O `--cor-sucesso` e o `--cor-alerta` continuam. Nenhum valor hex pode ficar solto no CSS.

---

## 10. Chaves de rótulos de interface

As 51 chaves de `etichette` de `schemas/site.schema.json` (lido em 08/12/2026, depois de D26; todas obrigatórias) ligadas ao componente destas diretrizes. Cada chave aparece uma vez nesta tabela, na linha do componente principal; o uso secundário vai entre parênteses. Mesmas chaves nos três idiomas. Fatos (nota, total, horários, endereço, datas) ficam em campos próprios do conteúdo e entram nos placeholders, nunca escritos no rótulo.

| Componente (seção) | Chaves |
|---|---|
| Pular conteúdo (5.3) | `pularConteudo` |
| Faixa sazonal (5.2) | `faixaAria` |
| Menu e navegação (5.3) | `menu`, `menuAria`, `navPratos`, `navAvaliacoes`, `navFestas`, `navEntrega`, `navHorario`, `navPerguntas` |
| Seletor de idioma (5.4) | `idiomaAria` |
| Botões de ação (5.1) | `ctaWhatsapp` (também nome acessível do botão de ícone do cabeçalho mobile e botão compacto do desktop), `ctaComoChegar`, `novaAba` |
| Hero (6.2, linha 2) | `provaHero` (ao lado da nota do Google) |
| Provas curtas (6.2, linhas 3 e 9) | `provaCurta` (O que servimos e CTA final) |
| Avaliações (5.7) | `notaTotal`, `notasContagem`, `citacaoOriginal`, `citacaoTraducao`, `citacaoCerca` |
| Horário (5.10; também no rodapé, 5.14) | `horarioRegular` (item aberto de `horarios`), `horarioFechado` (item com `fechado: true`, "Segunda: fechado") |
| Como chegar (5.10, 5.1) | `copiarEndereco`, `enderecoCopiado` (rótulo por 3 s e texto da região `aria-live`) |
| Perguntas (5.11) | `faqTitulo` |
| Barra fixa (5.12) | `barraAria`, `barraWhatsapp`, `barraComoChegar` |
| Rodapé (5.14) | `instagram`, `rodapeEndereco`, `rodapeContato`, `rodapeHorario`, `rodapeIdiomas` (título do seletor com nomes completos), `rodapeDesde`, `privacidade` (também no banner de cookies) |
| Cookies (5.13, só em produção) | `cookieAria`, `cookieTexto`, `cookieAceitar`, `cookieRecusar` |
| Página de privacidade (6.2, linha P) | `privacidadeTitulo`, `privacidadeIntro`, `privacidadeAtualizadaEm` (logo abaixo do h1, com `privacidade.atualizadoEm` em data longa), `privacidadeDadosTitulo`, `privacidadeDados`, `privacidadeCookiesTitulo`, `privacidadeCookies`, `privacidadeDireitosTitulo`, `privacidadeDireitos`, `privacidadeResponsavelTitulo`, `privacidadeVoltar` |

Textos de interface que **não** são `etichette` (campos de conteúdo, fora da contagem acima):

| Campo | Onde aparece | Regra |
|---|---|---|
| `hero.horarioCurto` | Hero, linha de horário (6.1, 6.2 linha 2) | Fixo ("A partir das 11h30"), igual nos estados A a D. O hero nunca lê `etichette.horarioRegular` nem o texto da temporada |
| `ctaFinal.horarioCurto` | CTA final, linha abaixo de `ctaFinal.texto` (6.2 linha 9) | Mesma regra do hero |
| `horariosEspeciais[0].rotuloRegular` | Horário (5.10), acima das linhas do horário regular | "Fora da temporada", só enquanto a temporada vale; no estado D não aparece |
| `horariosEspeciais[0].textoAntes` / `textoDurante` | Bloco de temporada (5.10) e linha da temporada no rodapé (5.14) | Conforme a data (arquitetura, seção 15) |
| `privacidade.avisoDemonstracao` | Página de privacidade, antes do h1 (6.2 linha P) | Só se o campo existir e `noindex` for `true` |
| `privacidade.descricao` | Meta `description` da página de privacidade | Não aparece na página |

Nenhum componente destas diretrizes precisa de chave fora dessa lista. As coordenadas não aparecem em nenhum componente (D26): `localizacao.geo` fica só no JSON-LD.
