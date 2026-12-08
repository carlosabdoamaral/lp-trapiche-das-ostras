# Direção de arte: Trapiche das Ostras

Dono: ui-designer. F2, 08/12/2026. Base: `briefing/ux.md` (estrutura, ordem, âncoras, primeira dobra), `briefing/estrategia.md`, `briefing/pesquisa.md` (seção 8, marca), `briefing/coleta-navegador.md`, fotos em `briefing/assets/fotos/` e artes em `briefing/fotos-instagram/` (todas vistas uma a uma). O layout por seção está em `diretrizes.md`, seção 6, alinhado ao `ux.md`.

---

## 1. Conceito em uma frase

**"A mesa posta no trapiche": a toalha azul-marinho das fotos vira a própria página onde os pratos repousam, o creme do selo é o papel do cardápio, e a linha do horizonte da baía atravessa o layout separando céu e água.**

Três decisões saem daí e respondem por todo o resto:

1. **A toalha é a página.** Todas as fotos de prato do Instagram foram feitas sobre a mesma toalha azul-marinho (amostrada entre `#111F3B` e `#283760`). Na seção "O que servimos" o fundo é a cor da toalha (`secundaria #1A2A4C`) e as bordas das fotos se dissolvem nela com uma máscara radial. O prato parece estar sobre a página, não dentro de um retângulo. Isso esconde a borda das fotos de 480 px e transforma a limitação em assinatura.
2. **O papel é o selo.** O creme do logo (`#F2E4C9`, amostrado no canto do JPEG) é a superfície de papel: o cartão de cardápio sem preço que fica "sobre a toalha", a faixa de entrega e o fundo do logo. O fundo geral é um creme mais claro (`#F7F1E6`) para leitura longa.
3. **A linha d'água.** A única foto do lugar (ostras no trapiche, baía e morros ao fundo) tem o horizonte a 29 % da altura. No hero, uma linha fina de 1 px na cor da baía (`mare #6F8A91`, amostrada na água da própria foto) sai exatamente do horizonte da foto e atravessa a tela. O título fica acima da linha (o céu), a prova e os botões abaixo (a água). A mesma linha volta, curta, como divisor de seção.

O que torna este site diferente do template e do cliente anterior:

| Template / Brazilian Bio Care | Trapiche das Ostras |
|---|---|
| Editorial quente, terracota e espresso | Frio e salgado: marinho, creme de papel, cinza-verde da baía |
| Foto em arco (`raio-arco`) | Sem arco. Foto em retângulo reto com moldura de filete duplo (do aro duplo do selo) ou dissolvida na toalha |
| Botões em pílula | Botões retos de raio 2 px, como placa pintada de trapiche |
| Serifa leve, títulos em peso 400 | Serifa pesada (Alegreya 800), como os títulos das artes do cliente |
| Cartões de serviço em grade | Grade de 6 pratos dissolvidos na toalha + um único cartão de papel (bloco "Ostras") |

---

## 2. Matéria-prima da marca (o que existe de verdade)

| Origem | O que foi tirado | Como aparece |
|---|---|---|
| Logo (selo circular, 150 x 150, `briefing/assets/logo/logo-perfil-150.jpg`) | Creme `#F2E4C9`; tinta `#0D1B1A`; aro duplo; desenho do trapiche com postes e guarda-corpo | Logo intacto; moldura de filete duplo nas fotos; padrão "guarda-corpo" derivado dos postes do desenho |
| Artes do Instagram (09/10, 17/10, 29/11, 04/12) | Marinho das artes `#01203F` / `#011E3C`; dourado `#DAAE3F` (só na arte de festas, 29/11); serifa pesada em caixa alta nos títulos, sans geométrica nos textos menores, letra cursiva em destaques ("O sabor do mar", "Esperamos por você!", "Fim de Ano"); ondas triplas desenhadas a traço | Marinho profundo (`secundariaProfunda #081A30`, `primaria #0B2240`); dourado só em Festas e no foco sobre escuro; serifa pesada + itálico como "voz cursiva"; onda tripla como ornamento raro |
| Fotos de prato (480 x 640, verticais) | Toalha marinho `#111F3B` a `#283760`; luz natural difusa; louça branca | Seção "O que servimos" na cor da toalha, fotos dissolvidas |
| Foto do lugar (ostras no trapiche) | Água da baía `#6F8A91`; horizonte a 29 % | Linha d'água; cor `mare` só decorativa |
| Lugar | Ribeirão da Ilha, trapiche, baía sul | Endereço em serifa pesada no bloco "Como chegar", sem mapa embutido. A localização exata fica só no JSON-LD (D26), nunca visível |

Não usado de propósito: o verde do WhatsApp como cor de botão (branco sobre `#25D366` dá 1,98:1), azulejo português e renda de bilro como textura (seria clichê e não está na marca do cliente), âncora, timão e boia (clichê náutico genérico).

---

## 3. Referências

Limite honesto: as ferramentas desta etapa leem as páginas como texto. Vi a estrutura, a ordem das seções e como cada site trata cardápio, horário e reserva, mas não vi fontes nem cores renderizadas. Por isso cada referência abaixo dá um **princípio estrutural**, não um visual a copiar. Antes da F3, vale o orquestrador abrir 2 ou 3 delas no navegador para confirmar.

### Do nicho (frutos do mar e ostras)

| Referência | Lida em 08/12/2026 | Princípio que tiramos |
|---|---|---|
| Neptune Oyster, Boston (neptuneoyster.com) | Hero com foto e citação; bloco "The Classics" com nome do prato e linha de ingredientes, sem foto para cada item, e link para o cardápio completo | Lista de pratos como texto curto e bem tipografado, separada das fotos. Vira o nosso **cartão de papel** "Ostras" (três preparos explicados, sem preço), separado da grade de pratos fotografados |
| Maison Premiere, Brooklyn (maisonpremiere.com) | Horário em linhas curtas sob títulos ("Bar Hours", "Oysters"), notas de temporada (jardim de abril a novembro), política de reserva em texto antes do botão | Horário regular e de temporada em linhas separadas e nomeadas. Vira o nosso **bloco de temporada** destacado acima do horário regular |
| Cervejaria Ramiro, Lisboa (cervejariaramiro.com) | Horário do salão e do take-away em blocos separados; endereço e estacionamento em texto, sem mapa embutido | Entrega e salão como blocos distintos; endereço em texto com link de rota, sem mapa pesado. Confirma a faixa de **Entrega** separada e o "Como chegar" sem iframe |
| Bentley's Oyster Bar, Londres (bentleys.org, lido pelo pesquisador) | Ação principal repetida no topo e no hero; "since 1916"; citações com fonte perto do fim | Ação repetida em pontos fixos; o ano como prova de permanência ("desde 2007" no hero e no rodapé) |
| Rick Stein, Cornualha (rickstein.com, lido pelo pesquisador) | Barra superior de ação; banner sazonal; tom de lugar ("Cornwall") | **Faixa sazonal** no topo, com data, que some fora do período |
| Hog Island Oyster Co. (hogislandoysters.com, lido pelo pesquisador) | Título claro com o produto e o tempo de casa; "skip to content" e página de acessibilidade | Título que diz o produto e o lugar; acessibilidade como parte do produto |

Descartado como referência: um concorrente do bairro, por problemas no site (detalhe na pesquisa interna). Não linkar.

### Fora do nicho

| Referência | Princípio que tiramos |
|---|---|
| Tábuas de maré impressas | Números grandes, tabulares, alinhados; filetes finos. Vira o bloco de temporada (datas e horário em destaque, filete à esquerda) e as linhas de horário em `tabular-nums` |
| Cardápio de papel de restaurante de praia (impresso em uma cor sobre creme) | Uma cor de tinta sobre papel, hierarquia só por peso e tamanho. Vira o cartão de cardápio em marinho sobre `superficie` |
| As próprias artes do cliente (Instagram) | Contraste forte marinho e creme, título pesado em caixa alta curta, cursiva para a frase afetiva. Vira a regra: caixa alta só em rótulos curtos; frase afetiva em Alegreya itálico |

---

## 4. Tipografia

Duas famílias, três arquivos, todas livres (SIL Open Font License, Google Fonts).

| Papel | Família e peso | Por quê |
|---|---|---|
| Títulos (h1, h2, h3, números da nota, nome no cabeçalho) | **Alegreya 800** | Serifa pesada e quente, com desenho de livro ibérico, próxima do peso dos títulos das artes ("AGORA CHEGA ATÉ VOCÊ!") sem copiar letra de cartaz. Menos vista em sites gerados que Playfair ou DM Serif |
| Voz cursiva (frase afetiva, citações de avaliação, "desde 2007") | **Alegreya Itálico 500** | Faz o papel da letra cursiva das artes ("Esperamos por você!") sem trazer uma terceira família. Itálico caligráfico, legível em 20 px |
| Corpo, rótulos, botões, horários | **Jost 400 a 600** (variável) | Sans geométrica leve, como os textos menores das artes. Números tabulares disponíveis (`font-variant-numeric: tabular-nums`) para horários e telefone |

Carregamento, fallback e regras de uso estão em `diretrizes.md`, seção 3.

Regras de voz tipográfica:
- Caixa alta só em rótulos curtos (sobretítulo, nome no cabeçalho desktop, rótulo da temporada), com `rastreio-rotulo 0.12em`. Título nunca em caixa alta corrida: em espanhol e inglês ele fica longo.
- Uma frase em itálico por seção, no máximo. É tempero, não corpo.
- Números da nota ("4,6") em Alegreya 800 grande; o texto que explica ("650 avaliações no Google") em Jost, logo ao lado, sempre visível.

---

## 5. Composição

### Assinatura de layout

1. **Hero na linha d'água**: foto vertical de ostras à direita (desktop) ou alinhada à direita logo abaixo dos botões (celular), com a linha do horizonte saindo da foto e atravessando a largura. Título acima da linha, prova e botões abaixo.
2. **Mesa posta**: "O que servimos" em fundo toalha, com a grade de 6 pratos dissolvidos (2 colunas no celular; 3 x 2 no desktop, com a coluna do meio 32 px abaixo, como pratos postos na mesa) e um único cartão de papel com o bloco "Ostras", sem preço.
3. **Bloco de temporada**: datas e horário de verão em serifa pesada sobre papel, com barra marinho à esquerda, acima do horário regular em linha simples.

### Ritmo entre seções (cores de fundo)

Faixa sazonal (marinho profundo) → cabeçalho e hero (creme) → **O que servimos (toalha)** → avaliações (creme) → **Festas (marinho profundo + dourado, só no período)** → entrega (papel) → horário e como chegar (creme) → perguntas (creme, separada pelo guarda-corpo) → **CTA final (toalha)** → rodapé (marinho profundo).

A grade muda de seção para seção para não cair em "três cartões iguais" repetidos: hero 7/5 colunas; mesa com o cartão de papel "Ostras" ao lado de uma citação e, abaixo, a grade de 6 pratos em 3 x 2 com a coluna do meio deslocada; avaliações 4/8 com números à esquerda e uma citação grande sobre duas menores; festas em duas colunas com marcadores dourados; entrega em uma linha; horário 6/6; perguntas com o h2 em coluna própria a partir de 1100 px; CTA final centrado e curto. Ordem, âncoras e conteúdo interno seguem o `ux.md`.

---

## 6. Tratamento das fotos reais (480 x 640, verticais)

Direito de uso (decisão do orquestrador, 08/12/2026): fotos públicas do Instagram do próprio cliente valem para a demonstração, com a origem registrada em `briefing/assets/ORIGEM.md`; produção depende da confirmação do dono (P2).

Regra que decide tudo: **largura exibida em CSS x DPR do aparelho não passa da largura de pixels da foto**. Em tela 2x, uma foto de 480 px fica nítida até cerca de 240 px CSS e aceitável até 360 px CSS. Recortar não ajuda: recorte tira pixels. Por isso:

- **Nenhuma foto em largura total no celular.** Nada de hero de ponta a ponta com foto.
- **Proporção nativa 3:4 sempre que possível**, sem zoom. As molduras são do tamanho da foto, não o contrário.
- **Máscara e moldura escondem a borda**, não o desfoque: na toalha, a máscara radial dissolve o retângulo; no creme, a moldura de filete duplo transforma a foto num "cartão" pequeno e intencional.
- **Sem texto sobre foto.** Nenhum par texto/foto precisa de cálculo porque não existe.
- **Sem filtro de cor.** As fotos já têm a mesma temperatura (toalha marinho, luz difusa). Duotone ou sépia apagariam a comida.

### Tratamento por foto

| Arquivo | Pixels | Onde | Moldura e recorte | Largura máxima exibida |
|---|---|---|---|---|
| `2026-10-09-ostra-marisco.jpg` | 480 x 640 | Hero | 3:4 inteira, sem recorte. Moldura de filete duplo marinho (1 px + 1 px, 6 px de afastamento). Horizonte da foto a 29 % da altura, alinhado com a linha d'água | 360 px desktop; `min(60vw, 240px)` no celular (216 px a 360; 432 px de imagem em tela 2x), abaixo dos botões |
| `2026-11-27-peixe-fritas.jpg` | 513 x 640 | Mesa, prato grande | 3:4 com `object-position: 40% 50%` (corta 33 px na direita). Máscara radial | 260 px |
| `2026-09-27-peixe-fritas.jpg` | 480 x 640 | Mesa | 3:4 inteira. Máscara radial | 240 px |
| `2026-11-27-costeleta.jpg` (mostra peixe à milanesa) | 485 x 640 | Mesa | 3:4, `object-position: 50% 50%`. Máscara radial | 240 px |
| `2026-12-04-marisco-camarao.jpg` | 485 x 640 | Mesa | 3:4, `object-position: 50% 60%`. Máscara radial | 240 px |
| `2026-10-09-paella.jpg` | 480 x 640 | Mesa | 3:4 inteira. Máscara radial | 240 px |
| `2026-12-05-video-camarao.jpg` | 361 x 640 (capa de vídeo) | Mesa, prato pequeno | 3:4 com `object-position: 50% 62%` (área útil 361 x 481). Máscara radial | 180 px |

Texto alternativo: a única fonte é o conteúdo (`content/site.json` e traduções, redigido a partir de `briefing/copy.md`); este arquivo não sugere `alt` para não haver duas versões. Regra visual que vale para o copywriter: descrever o que a foto mostra, sem nomear espécie de peixe (não há fonte). As artes com texto (`*-texto.jpg`, `2026-10-20-ostra.jpg`) não entram no site: texto em imagem não é traduzível nem acessível.

### Formatos e tamanhos a gerar (dev-frontend, a partir das fotos de `briefing/assets/fotos/`)

- Para cada foto: `nome-240.webp` e `nome-480.webp` (qualidade 80), `nome-240.avif` e `nome-480.avif` (qualidade 60), sem EXIF. Nunca gerar versão maior que o original.
- `srcset="nome-240.webp 240w, nome-480.webp 480w"` com `sizes` da tabela acima (ex.: hero `sizes="(min-width: 56.25rem) 360px, min(60vw, 240px)"`; grade `sizes="(min-width: 56.25rem) 240px, (min-width: 21.25rem) 45vw, 240px"`).
- `width` e `height` sempre no `<img>` (3:4) para não deslocar layout. Hero com `fetchpriority="high"` e sem `loading="lazy"`; as demais com `loading="lazy" decoding="async"`.
- Imagem de Open Graph (1200 x 630) não pode ser feita só ampliando a foto. Proposta: composição em fundo `secundariaProfunda` com a foto do hero a 480 x 640 reduzida para 472 px de altura à direita e o logo de 150 px à esquerda, sem ampliar nenhum dos dois. Fica para o seo-geo ou para mim numa próxima tarefa, se o orquestrador pedir.

---

## 7. Elementos gráficos

Usados com parcimônia. Nenhum é obrigatório para entender o conteúdo; todos são `aria-hidden="true"`.

| Elemento | De onde vem | Onde entra | Especificação |
|---|---|---|---|
| **Linha d'água** | Horizonte da foto do trapiche | Hero (longa); topo de "Como chegar" e do CTA final (curta, 96 px) | 1 px, `--cor-mare` em fundo claro, `--cor-linha-escuro` em fundo escuro. No hero, `top` = topo da foto + 29 % da altura da foto |
| **Guarda-corpo** | Postes e corrimão do trapiche desenhado no logo | Divisor entre "Horário e como chegar" e "Perguntas"; borda inferior do CTA final, antes do rodapé | Faixa de 14 px de altura: corrimão de 2 px em cima e postes de 2 px a cada 24 px. SVG em `diretrizes.md`, seção 7 |
| **Filete duplo** | Aro duplo do selo | Moldura da foto do hero; borda do cartão de papel | Dois filetes de 1 px, 4 a 6 px de distância, `--cor-primaria` |
| **Onda tripla** | Ondas desenhadas a traço nas artes de 09/10 e 04/12 | Só ao lado do sobretítulo do hero e do título da faixa de entrega (2 lugares) | 28 x 12 px, traço 1,5 px, `currentColor` |
| **Logo em medalhão** | Logo do cliente, intacto | Cabeçalho (44 a 56 px) e rodapé (96 px) | Versão circular transparente (`logo-circulo-*`), que mostra o disco creme com o desenho. Sem redesenho |

---

## 8. Movimento

Só o que ajuda a entender. Tudo some com `prefers-reduced-motion: reduce`.

| Movimento | Para que serve | Valores |
|---|---|---|
| Linha d'água "chega" no hero (escala horizontal de 0 a 1, da foto para a esquerda) | Liga a foto ao texto na primeira leitura | `--movimento-lento` (600 ms), `--movimento-curva`, uma vez, 200 ms depois do carregamento. Reduzido: linha já desenhada |
| Pratos sobem 12 px e aparecem ao entrar na tela | Dá a sensação de "servir" a mesa, em sequência de 60 ms por prato | `opacity` e `transform`, `--movimento-medio`, uma vez por prato (IntersectionObserver no `mounted`). Reduzido: visíveis desde o início. Sem JavaScript: visíveis |
| Barra fixa entra de baixo | Mostra que apareceu algo novo e fixo | `translateY(100%)` para 0, `--movimento-medio`. Reduzido: aparece sem transição |
| Acordeão abre | Mostra de onde veio a resposta | `grid-template-rows: 0fr` para `1fr`, `--movimento-medio`; ícone gira 45°. Fechada, a resposta fica `inert` e com `visibility: hidden` (nunca recebe foco; detalhe em `diretrizes.md` 5.11). Reduzido: abre direto, sem girar o ícone |
| Hover de botão | Resposta ao ponteiro | Cor de fundo em `--movimento-rapido`; ícone desloca 2 px. Reduzido: só a cor |

Proibido: parallax, carrossel automático, letreiro corrido, vídeo em autoplay, rolagem suave forçada quando `reduce` (o `scroll-behavior: smooth` do `base.css` precisa ficar dentro de `@media (prefers-reduced-motion: no-preference)`).

---

## 9. Revisão anti-genérico

| Pergunta | Resposta |
|---|---|
| Lembra o template base? | Não. Sem hero escuro com título condensado, sem letreiro, sem bento, sem cartões em 3 colunas repetidos |
| Lembra a Brazilian Bio Care? | Não. Sem arco, sem terracota, sem pílula, sem serifa leve. Paleta fria e salgada, serifa pesada, botões retos |
| Gradiente roxo, vidro fosco, emoji, sombra pesada em tudo? | Não. Uma única sombra (`papel`), só no cartão de cardápio sobre a toalha e na barra fixa |
| Hero centralizado com dois botões e foto de banco? | Não. Hero assimétrico, foto real do cliente, botão principal e secundário com pesos diferentes |
| Clichê náutico (âncora, timão, listras de marinheiro, boia)? | Não. Os elementos vêm do logo (guarda-corpo, aro duplo) e da foto (horizonte) |
| Título com 6 linhas no celular? | Escala `hero` ajustada ao orçamento da primeira dobra do `ux.md` (32 px a 360). Medido com a fonte real a 320, 360 e 375 px: títulos de 50 a 54 caracteres em pt, es e en quebram em 3 linhas. Limite para o copywriter: 55 caracteres (ver `diretrizes.md`, seções 3 e 6.1) |
| Tudo com o mesmo peso? | Hierarquia por contraste de família (serifa 800 x sans 400), por fundo (creme x toalha x marinho profundo) e por escala (número da nota em `numero`) |
| Dourado virou cor de tudo? | Não. Dourado só em Festas (título e botão), no destaque da faixa sazonal e no contorno de foco sobre fundo escuro. Nunca sobre creme (1,85:1) |
