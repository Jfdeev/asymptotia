# SPEC — Asymptotia: A Lenda do Rei Exponencial

> **Instrução para o Claude Code:** este documento é a especificação completa do projeto. Leia-o inteiro antes de começar. Implemente **marco por marco** (seção 10), na ordem. Ao fim de cada marco: rode `npm run build` e `npm test`, corrija o que falhar, faça um commit com a mensagem `Mx: <resumo>` e escreva um resumo curto do que foi feito e do que falta. Não pule marcos. Se algo estiver ambíguo, escolha a opção mais simples que respeite os critérios de aceite e registre a decisão em `docs/DECISOES.md`.

---

## 1. Contexto

Trabalho avaliativo da disciplina **Análise e Projeto de Algoritmos**: desenvolver um *Serious Game* que ensine conceitos da disciplina. Regras do enunciado que o jogo **precisa** cumprir:

1. Objetivo definido (o que o jogador precisa alcançar para vencer).
2. Regras claras (instruções compreensíveis).
3. Conteúdo educacional **integrado às mecânicas** — não pode ser um quiz de perguntas e respostas.
4. Interatividade (decisões do jogador influenciam o jogo).
5. Desafios progressivos.
6. Feedback ao jogador (acertos, erros, consequências).
7. Versão jogável e demonstrável ao vivo.

Entrega: código-fonte + link de acesso + instruções de execução.

O professor gosta de RPGs no estilo action-adventure top-down (tipo Zelda clássico). O jogo segue essa **estética e estrutura** (masmorras, itens, quebra-cabeças, chefe), mas é **100% original**: nenhum sprite, som, música, nome ou personagem de Zelda ou de qualquer franquia.

## 2. Visão geral do jogo

**Gênero:** action-adventure top-down 2D, pixel art, em português (pt-BR).

**Premissa:** o reino de Asymptotia foi tomado pelo **Rei Exponencial**, cujo poder cresce mais rápido que qualquer exército. O herói (nome padrão: **Lin**) atravessa quatro masmorras. Cada masmorra ensina um conceito da disciplina e concede um **item que é um algoritmo**, usado nas salas seguintes. No fim, enfrenta o Rei num problema NP-difícil.

**Ideia central de design:** cada sala tem um **recurso limitado** (tocha, energia, mana, distância). O recurso é calibrado para que a estratégia ingênua **falhe** quando o tamanho da entrada *n* cresce, e a estratégia eficiente **passe**. O jogador aprende complexidade sentindo o recurso acabar.

**Estrutura:**

| Local | Conceito | Item ganho |
|---|---|---|
| Vila (hub) | Tutorial de controles, NPC Sábio e Grimório | Grimório |
| Masmorra 1 — Cripta dos Baús | Busca linear vs binária, pior caso, argumento do adversário, Θ(log n) | Lanterna Binária |
| Masmorra 2 — Templo dos Pilares | Ordenação por comparação, divisão e conquista (Merge Sort), melhor caso Ω(n) | Espada Divisora |
| Masmorra 3 — Engrenagens do Relojoeiro | Análise de laços, contagem de operações, regras de soma e produto, notação O/Θ | Engrenagem Mestra |
| Masmorra 4 — Mercado do Mercador Guloso | Algoritmos gulosos: quando funcionam e quando falham; troco e mochila | Bússola Gulosa |
| Chefe — Trono do Rei Exponencial | Caixeiro-viajante, explosão combinatória n!, NP-difícil, heurísticas | — (final) |

## 3. Stack técnica

- **Phaser 3** (versão 3.80+) + **TypeScript** (strict) + **Vite**.
- **Vitest** para testes da lógica pura.
- Sem backend. Tudo roda no navegador; o build estático deve funcionar offline.
- Deploy: **GitHub Pages** via GitHub Actions (`vite.config.ts` com `base: './'`).
- Resolução lógica **960×540**, `pixelArt: true`, `Scale.FIT` + `CENTER_BOTH`. Tiles de **16×16** renderizados em escala 3×.
- Persistência: `localStorage` com toda leitura/escrita dentro de `try/catch`. Se falhar, o jogo continua sem salvar.

### Arte e som

- **Não baixe assets.** Gere **texturas placeholder** em `BootScene` com `Phaser.GameObjects.Graphics` → `generateTexture` (herói, paredes, chão, baús, pilares, engrenagens, cristais, NPCs, portas), com cores distintas e legíveis.
- Centralize todas as chaves de textura em `src/assets/manifest.ts`, para a equipe poder trocar depois por pacotes CC0 (ex.: Kenney "Tiny Dungeon", 0x72 "DungeonTileset II") editando só o manifest e o preload.
- Fonte: monospace do sistema. Som: opcional (marco M6), gerado proceduralmente com WebAudio (bips curtos); nada de arquivos de áudio de terceiros.

## 4. Arquitetura de pastas

```
asymptotia/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .github/workflows/deploy.yml
├── README.md
├── docs/
│   ├── REQUISITOS.md        # tabela requisito do enunciado → onde está no jogo
│   ├── CONTEUDO.md          # conceitos ensinados por sala, com justificativa educacional
│   ├── ROTEIRO_DEMO.md      # roteiro de apresentação (≈10 min)
│   └── DECISOES.md
├── src/
│   ├── main.ts
│   ├── config.ts            # TODOS os números de balanceamento ficam aqui
│   ├── assets/manifest.ts
│   ├── scenes/
│   │   ├── BootScene.ts     # gera texturas placeholder
│   │   ├── TitleScene.ts
│   │   ├── HubScene.ts
│   │   ├── RoomScene.ts     # cena genérica que carrega uma sala a partir de dados
│   │   ├── UIScene.ts       # HUD paralela (recurso da sala, itens, dicas de tecla)
│   │   ├── DialogScene.ts   # caixa de diálogo sobreposta
│   │   ├── GrimorioScene.ts # relatório + gráfico
│   │   ├── PuzzleOverlay*.ts# overlays de quebra-cabeça (balança, altar, mecanismo, mochila…)
│   │   └── EndScene.ts
│   ├── rooms/               # definição de cada sala como dados (mapa ASCII + entidades + puzzle)
│   ├── logic/               # LÓGICA PURA, sem Phaser, 100% testada
│   │   ├── complexidade.ts
│   │   ├── busca.ts
│   │   ├── ordenacao.ts
│   │   ├── lacos.ts
│   │   ├── guloso.ts
│   │   └── tsp.ts
│   ├── systems/
│   │   ├── SaveSystem.ts
│   │   ├── ResourceMeter.ts # tocha / energia / distância
│   │   ├── RoomManager.ts
│   │   └── PresentationMode.ts
│   ├── ui/
│   │   ├── Chart.ts         # gráfico de curvas de complexidade
│   │   └── widgets.ts
│   └── data/
│       └── dialogos.ts      # todos os textos do jogo em pt-BR
└── tests/
    └── *.test.ts
```

**Regra arquitetural:** toda regra de quebra-cabeça (contagem, validação, cálculo do ótimo) vive em `src/logic/` como funções puras e testadas. Cenas Phaser só desenham e repassam input.

### Mapas

Salas definidas como **grades ASCII** em TypeScript (sem Tiled), por exemplo:

```ts
export const sala_1_1 = {
  id: 'm1_s1',
  mapa: [
    '##############',
    '#............#',
    '#.P..C.C.C.C.D',
    '#............#',
    '##############',
  ],
  legenda: { '#': 'parede', '.': 'chao', 'P': 'spawn', 'C': 'bau', 'D': 'porta' },
  puzzle: { tipo: 'busca', n: 8, tocha: 8, ordenado: true },
};
```

Corredores longos podem ter várias "telas"; a câmera segue o herói com `startFollow` e limites do mapa.

## 5. Controles e loop base

| Tecla | Ação |
|---|---|
| WASD / setas | Mover (8 direções, velocidade em `config.ts`) |
| E ou Espaço | Interagir (abrir baú, falar, pegar/colocar engrenagem, ativar altar) |
| J | Usar item equipado (Espada Divisora etc.) |
| G | Abrir/fechar Grimório |
| R | Reiniciar sala atual (recurso volta ao máximo) |
| Esc | Pausa (continuar, reiniciar sala, voltar à vila, ver controles) |
| F2 | **Modo Apresentação** (seção 9) |

- Colisão com paredes via Arcade Physics.
- Interação: um prompt "[E] Abrir" aparece acima do objeto mais próximo dentro do raio.
- **Falhar nunca mata o herói.** Quando o recurso acaba, a sala escurece, o Sábio aparece num diálogo explicando *por que* falhou (texto específico do erro) e oferece **[Tentar de novo]** ou **[Ver dica]**.
- Ao completar uma sala: porta abre com animação, e abre o **Relatório do Grimório** (seção 8).

## 6. Hub — Vila de Asymptotia

- Mapa pequeno com: casa do Sábio, 4 entradas de masmorra + porta do Trono, placas com instruções.
- Entradas trancadas em sequência (1 → 2 → 3 → 4 → Chefe). Um selo visual mostra quais estão concluídas.
- Diálogo inicial do Sábio: apresenta o Rei Exponencial, entrega o Grimório e explica que "cada sala tem um recurso limitado; se ele acabar, sua estratégia não escala".
- Tutorial de movimento e interação embutido no caminho até a primeira masmorra (placas + um baú comum).

## 7. Masmorras — especificação detalhada

Todos os números abaixo vão para `config.ts`.

### 7.1 Masmorra 1 — Cripta dos Baús (busca)

**Mecânica:** um corredor com *n* baús numerados **em ordem crescente** (1..n, número visível em cada baú). Um deles tem a chave da porta. Cada baú aberto gasta 1 unidade da **tocha**. Ao abrir um baú vazio, aparece uma runa: **▲ "a chave está num baú de número maior"** ou **▼ "menor"**. Baús já abertos ficam marcados.

**Modo adversário (essencial):** a chave **não** tem posição fixa. Um "Espírito Travesso" a move, sempre de forma consistente com as runas já mostradas, para o lado com **mais** candidatos. Isso garante que o jogador sempre enfrente o **pior caso**, e é a forma jogável do argumento do adversário para o limite inferior Θ(log n).

Algoritmo (`logic/busca.ts`):
```
estado: intervalo [lo, hi] de posições possíveis
abrir(i):
  se i < lo → vazio, runa ▲ ; se i > hi → vazio, runa ▼
  se lo == hi == i → ACHOU
  senão: esquerda = [lo, i-1], direita = [i+1, hi]
         escolhe o lado de maior tamanho (empate: aleatório com seed)
         atualiza [lo, hi]; runa ▲ se ficou à direita, ▼ se à esquerda
```
Pior caso da busca binária com esse adversário = ⌊log₂ n⌋ + 1 aberturas.

**Salas:**

| Sala | n | Tocha | Objetivo pedagógico |
|---|---|---|---|
| 1.1 | 8 | 8 | Aprender a mecânica; busca linear passa. |
| 1.2 | 16 | 5 | Linear falha. O Sábio sugere "e se você começar pelo meio?". |
| 1.3 | 64 | 7 | Consolidar a busca binária; o corredor longo deixa a ingênua inviável. |
| 1.4 — Sala do Caos | 16 | 16 | Baús **desordenados**, sem runas úteis. A Lanterna não funciona. O Sábio explica que busca binária **exige entrada ordenada** (pré-condição). Sala curta. |

**Item ganho:** **Lanterna Binária** — em salas de busca, ilumina o baú do meio do intervalo ainda possível.

**Feedback no Grimório:** aberturas usadas vs ⌊log₂ n⌋+1 vs n; gráfico de `n` × `log₂ n` com o ponto do jogador.

### 7.2 Masmorra 2 — Templo dos Pilares (ordenação por comparação)

**Mecânica:** uma fileira de pilares **velados** (o peso/valor de cada um está oculto). O jogador anda até o **Altar da Balança** e entra em um overlay de puzzle:

- Cursor de teclado sobre a fileira.
- **Comparar** dois pilares selecionados: revela só qual é mais pesado. **Custa 1 de energia.**
- **Trocar** dois pilares adjacentes: grátis.
- **Confirmar ordenação:** revela todos os valores. Se a fileira estiver em ordem crescente, a sala é concluída; senão, falha com explicação (mostra o primeiro par fora de ordem).

Esse é o **modelo de comparação**: o jogador só obtém informação comparando, igual a um algoritmo de ordenação.

**Espada Divisora (ganha ao fim da sala 2.2):** golpear uma fileira (tecla J, de frente para ela) a **divide em duas metades** visualmente separadas (plataformas). Dá para dividir recursivamente até segmentos de tamanho 1 (já ordenados). O **Altar da Fusão** funde dois segmentos adjacentes já ordenados: o jogador compara a frente de cada segmento (1 de energia por comparação) e escolhe qual vai para o resultado. Isso é o `merge` do Merge Sort executado à mão. Fundir segmentos de tamanhos a e b custa no máximo a + b − 1.

**Salas:**

| Sala | n | Energia | Entrada | Objetivo pedagógico |
|---|---|---|---|---|
| 2.1 | 4 | 10 | aleatória | Aprender comparar/trocar. |
| 2.2 | 8 | 28 | aleatória | 28 = n(n−1)/2: Bubble/Insertion cabem no pior caso. No fim, ganha a Espada Divisora. |
| 2.3 | 16 | 56 | permutação com ≥ 80 inversões | Insertion/Bubble precisam de > 56 comparações; Merge Sort precisa no máximo de 49 (= n⌈log₂ n⌉ − 2^⌈log₂ n⌉ + 1). **Só passa com divisão e conquista.** |
| 2.4 — Sala Serena | 8 | 7 | **já ordenada** | Melhor caso: uma única passada comparando vizinhos (n − 1 = 7) prova a ordenação. Merge Sort gastaria mais. Ensina que **o algoritmo certo depende da entrada** e o melhor caso Ω(n). Ao confirmar sem nenhuma troca, a sala passa. |

Na 2.4, "confirmar" só é aceito se o jogador tiver **comparado todos os pares adjacentes** (prova de ordenação), e não apenas chutado.

**Feedback no Grimório:** comparações usadas vs n(n−1)/2 vs ~n log₂ n; gráfico n² × n log n com o ponto do jogador; na 2.4, comparação de melhor caso.

### 7.3 Masmorra 3 — Engrenagens do Relojoeiro (análise de laços)

**Mecânica:** cada porta é um **mecanismo** com encaixes. O jogador carrega engrenagens espalhadas pela sala (pega com E, carrega sobre a cabeça, coloca em um encaixe). Tipos de engrenagem:

| Engrenagem | Equivale a | Voltas para entrada n |
|---|---|---|
| Linear (azul) | `for i in 1..n` | n |
| Dobradora (verde) | `i = 1; while i < n: i *= 2` | ⌈log₂ n⌉ |
| Constante (cinza) | `repeat 3` | 3 |

**Encaixes:** o mecanismo tem **colunas** (executadas em sequência → **soma**) e cada coluna tem **níveis** (engrenagens empilhadas → **aninhamento → produto**). Ex.: coluna A = [Linear, Dobradora] e coluna B = [Linear] ⇒ f(n) = n·⌈log₂ n⌉ + n ⇒ Θ(n log n).

Um **painel de pseudocódigo** ao lado do mecanismo mostra, em tempo real, o código equivalente ao que foi montado. Isso conecta o objeto físico ao código.

**Alavanca de teste:** anima as engrenagens girando com contador de voltas para n = 8, 64 e 1024, e mostra a classe Θ resultante. A porta abre se a classe bater com a exigida **e** as restrições extras forem cumpridas.

**Representação da complexidade (`logic/complexidade.ts`):** uma classe é o par `(a, b)` significando n^a · (log n)^b. Produto soma expoentes; soma pega o máximo lexicográfico; constante = (0, 0). Funções: `classeDe(mecanismo)`, `contarVoltas(mecanismo, n)`, `formatar(classe)` → "Θ(n log n)".

**Salas:**

| Sala | Exigência da porta | Engrenagens disponíveis |
|---|---|---|
| 3.1 | Θ(n) | 1 Linear, 2 Constantes |
| 3.2 | Θ(n²) | 2 Lineares, 1 Constante |
| 3.3 | Θ(n log n) | 2 Lineares, 1 Dobradora, 1 Constante |
| 3.4 | Θ(log n), no máximo 2 engrenagens | 1 Linear, 2 Dobradoras, 2 Constantes |
| 3.5 | Θ(n²) usando **duas colunas**, com uma coluna já travada contendo [Linear] | 3 Lineares, 1 Constante — ensina que n² + n ainda é Θ(n²) (regra da soma) |
| 3.6 — Relógio Selado | Mecanismo pré-montado e **oculto**; só o pseudocódigo é visível (ex.: `for i in 1..n: j=1; while j<n: j*=2`). O jogador gira um **mostrador** para prever quantas voltas o mecanismo dá para n = 16 (resposta: 64). 3 tentativas; a cada erro, o Sábio dá uma dica progressiva. | — |

**Item ganho:** **Engrenagem Mestra** (cosmético + desbloqueia o atalho de volta à vila).

**Feedback no Grimório:** tabela n → voltas para 8/64/1024; gráfico com a curva do mecanismo montado sobre as curvas de referência; explicação gerada a partir da estrutura ("a coluna A tem um laço linear com um logarítmico dentro → n·log n; somado à coluna B (n), domina n log n").

### 7.4 Masmorra 4 — Mercado do Mercador Guloso (algoritmos gulosos)

**NPC:** o Mercador Guloso, que vende (de graça, por diálogo) a **Bússola Gulosa**. Com ela equipada, em puzzles de escolha, um botão **[Seguir a Bússola]** aplica a escolha gulosa automaticamente, passo a passo e animada.

**Parte A — Troco (overlay de balcão):** o jogador precisa dar troco com o **menor número de moedas**, clicando nas moedas para adicioná-las.

| Sala | Moedas | Troco | Guloso | Ótimo | Lição |
|---|---|---|---|---|---|
| 4.1 | 1, 5, 10, 25, 50, 100 | 87 | 5 moedas (50+25+10+1+1) | 5 | Guloso é ótimo neste sistema de moedas. |
| 4.2 — Moedas Alienígenas | 1, 3, 4 | 6 | 3 moedas (4+1+1) | 2 (3+3) | Guloso **falha**; a porta exige o ótimo. |

**Parte B — Mochila (overlay de baú com itens e uma mochila com limite de peso):**

| Sala | Tipo | Capacidade | Itens (peso, valor) | Exigência |
|---|---|---|---|---|
| 4.3 | **Fracionária** (poções: pode despejar parte) | 50 | (10, 60), (20, 100), (30, 120) | valor ≥ 240 → guloso por valor/peso é ótimo (60 + 100 + 2/3·120 = 240) |
| 4.4 | **0/1** (relíquias inteiras) | 50 | (10, 60), (20, 100), (30, 120) | valor ≥ 220 → guloso dá 160 e **falha**; ótimo = 100 + 120 |
| 4.5 | 0/1 | 15 | 5 itens definidos em `config.ts` em que o guloso não é ótimo | valor = ótimo calculado por PD |

**Feedback no Grimório:** lado a lado: solução do jogador, solução gulosa, solução ótima (calculada por programação dinâmica em `logic/guloso.ts`). Texto explicando **propriedade da escolha gulosa** e **subestrutura ótima**, e por que a versão fracionária tem a propriedade e a 0/1 não.

### 7.5 Chefe — Trono do Rei Exponencial (caixeiro-viajante, NP)

**Mecânica:** arena aberta com *k* cristais. O herói parte do trono, precisa tocar todos os cristais e voltar ao trono. O **comprimento da rota** é calculado pela **ordem de coleta** (soma das distâncias euclidianas entre centros: trono → c₁ → … → cₖ → trono), e não pelos passos andados, o que deixa a avaliação justa. Uma barra de **mana** mostra o orçamento de distância. Se a rota passar do orçamento, o Rei absorve a mana e a fase reinicia.

Posições dos cristais: fixas por fase (definidas com seed em `config.ts`), escolhidas de modo que o vizinho mais próximo **não** seja ótimo na fase 3.

| Fase | k | Rotas distintas ((k)!/2, partindo do trono) | Orçamento |
|---|---|---|---|
| 1 | 4 | 12 | ótimo × 1,05 |
| 2 | 7 | 2.520 | ótimo × 1,15 |
| 3 | 12 | 239.500.800 | rota do vizinho mais próximo × 1,05 |

- O ótimo é calculado com **Held-Karp** (PD, O(k²·2ᵏ)) em `logic/tsp.ts`, rápido para k ≤ 12.
- Na fase 3, o Rei se gaba: um botão **[Calcular a rota perfeita (força bruta)]** inicia uma contagem real de permutações por alguns segundos, mede a taxa (rotas/segundo) e mostra o tempo estimado para terminar (horas/dias). O jogador vê a explosão n! na prática.
- A **Bússola Gulosa** aponta para o cristal mais próximo ainda não coletado (heurística do vizinho mais próximo). Seguindo-a, o jogador vence.
- Diálogos do Rei entre fases explicam: crescimento fatorial/exponencial, que o TSP é **NP-difícil** (a versão de decisão é NP-completa), que **verificar** uma rota dada é rápido (O(k)), mas **encontrar** a melhor não tem algoritmo eficiente conhecido, e o que significa a questão P vs NP.

**Feedback final:** sua rota vs ótimo vs vizinho mais próximo (com diferença percentual), gráfico comparando k², 2ᵏ e k!.

**Final (EndScene):** o Rei é "reduzido" (piada com redução polinomial), resumo das quatro lições com estatísticas do jogador (total de aberturas, comparações, voltas, distância) e créditos da equipe (placeholder `[NOMES DA EQUIPE]`).

## 8. Grimório (sistema de feedback)

- Abre automaticamente ao concluir cada sala (Relatório) e manualmente com G (Índice).
- **Relatório** contém: título da sala, conceito, **suas ações vs pior caso ingênuo vs ótimo**, a classe Θ de cada um, um **gráfico** e um parágrafo explicativo de 2 a 4 frases.
- **Índice** lista as salas concluídas com as melhores marcas, e uma página "Bestiário das Complexidades" com O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), O(n!) — cada uma liberada quando o jogador a encontra pela primeira vez.
- `ui/Chart.ts`: desenha com `Phaser.GameObjects.Graphics` as curvas pedidas (eixos, rótulos, legenda, opção de escala logarítmica no eixo y) e um marcador destacado para o resultado do jogador.
- Textos de falha **específicos**: por exemplo, na 1.2, "Você abriu os baús um por um. Com 16 baús, o pior caso exige 16 aberturas, mas sua tocha só tinha 5. Se cada abertura descartar metade dos candidatos, 5 bastam: log₂16 + 1 = 5."

## 9. Modo Apresentação (F2)

Essencial para a demonstração em sala:

- Menu para **pular direto para qualquer sala** (incluindo o chefe) com os itens necessários concedidos.
- Botão para **revelar a solução** da sala atual (executa a estratégia ótima automaticamente, animada) e **mostrar a estratégia ingênua falhando**.
- Indicador discreto "MODO APRESENTAÇÃO" no canto enquanto ativo.

## 10. Marcos (implementar nesta ordem)

**M0 — Fundação**
- Projeto Vite + TS + Phaser + Vitest configurado; `npm run dev`, `npm run build`, `npm test` funcionando.
- BootScene com texturas placeholder; TitleScene (título, Novo Jogo, Continuar, Controles).
- Carregamento de sala a partir de mapa ASCII; herói com movimento e colisão; câmera; prompt de interação; DialogScene; UIScene com medidor de recurso; pausa; SaveSystem.
- Vila (hub) navegável com o Sábio.
- Workflow do GitHub Pages.
- ✅ Aceite: dá para andar pela vila, falar com o Sábio, entrar numa sala de teste e voltar.

**M1 — Masmorra 1 + Grimório**
- `logic/busca.ts` com o adversário + testes (pior caso binário = ⌊log₂ n⌋+1 para n = 8, 16, 64; linear da esquerda para a direita = n).
- Salas 1.1–1.4, Lanterna Binária, falha com explicação, Relatório do Grimório com gráfico.
- ✅ Aceite: 1.2 impossível com linear e possível com binária; o Grimório mostra os números corretos.

**M2 — Masmorra 2**
- `logic/ordenacao.ts`: modelo de comparação com contador, verificação de ordenação, geração de permutação com mínimo de inversões (com seed), limite do merge + testes.
- Overlays da Balança e do Altar da Fusão; Espada Divisora; salas 2.1–2.4.
- ✅ Aceite: na 2.3, Insertion Sort estoura a energia e Merge Sort cabe; na 2.4, a passada única passa.

**M3 — Masmorra 3**
- `logic/complexidade.ts` e `logic/lacos.ts` + testes (classes, contagens, formatação, regra da soma e do produto).
- Carregar e colocar engrenagens, painel de pseudocódigo, alavanca de teste animada, salas 3.1–3.6.
- ✅ Aceite: as seis portas abrem somente com montagens válidas; o pseudocódigo bate com a montagem.

**M4 — Masmorra 4**
- `logic/guloso.ts`: troco guloso, troco ótimo (PD), mochila fracionária gulosa, mochila 0/1 gulosa e por PD + testes com os casos da tabela.
- Mercador, Bússola Gulosa, overlays de balcão e mochila, salas 4.1–4.5.
- ✅ Aceite: o guloso passa em 4.1 e 4.3 e falha em 4.2, 4.4 e 4.5, com o ótimo mostrado.

**M5 — Chefe e final**
- `logic/tsp.ts`: comprimento de rota, Held-Karp, vizinho mais próximo, contagem k!/2 + testes.
- Arena, três fases, botão de força bruta com estimativa real de tempo, diálogos do Rei, EndScene.
- ✅ Aceite: fase 3 vencível seguindo a Bússola; o ótimo exibido bate com o Held-Karp.

**M6 — Polimento e entrega**
- Modo Apresentação completo.
- Animações simples (porta abrindo, tocha tremulando, engrenagens girando), sons WebAudio opcionais, transições de fade.
- Inimigos simples **opcionais** nos corredores entre salas (slimes que empurram o herói de volta; sem morte), apenas se não comprometer o resto.
- Documentação da seção 11.
- ✅ Aceite: jogo completo do título ao final em ~20–30 min; build publicado; `npm test` verde.

## 11. Documentação para entrega

**README.md**
- Nome, descrição em 3 linhas, link do jogo publicado (placeholder), screenshot (placeholder).
- Como rodar: requisitos (Node 18+), `npm install`, `npm run dev`, `npm run build`, `npm test`.
- Controles, Modo Apresentação, estrutura do projeto, tecnologias, equipe (placeholder).

**docs/REQUISITOS.md** — tabela mapeando cada um dos 7 requisitos do enunciado para onde e como o jogo o cumpre (ex.: "Feedback ao jogador → Grimório: relatório com ações vs ótimo, gráfico e explicação; diálogos de falha específicos").

**docs/CONTEUDO.md** — para cada masmorra: conceitos da disciplina, como a mecânica os representa, o que o jogador aprende ao falhar e ao acertar, e a **justificativa educacional** (aprendizagem ativa, aprendizagem baseada em jogos, erro como parte do aprendizado, feedback imediato).

**docs/ROTEIRO_DEMO.md** — roteiro de ~10 minutos: apresentação (nome, objetivo, proposta) → conteúdos → regras e mecânicas → demo ao vivo (sugestão: chamar alguém da turma para a sala 1.2, mostrar a falha linear e depois a vitória binária; pular via F2 para 2.3 e para o chefe fase 3 com o botão de força bruta) → justificativa educacional.

## 12. Requisitos não funcionais e regras

- Todo texto visível em **pt-BR**, centralizado em `data/dialogos.ts`.
- **Nenhum** conteúdo de Zelda ou de outra franquia (nomes, sprites, sons, músicas, frases icônicas).
- Todos os números de balanceamento em `config.ts`; nenhum número mágico em cenas.
- Aleatoriedade sempre com **seed** (função `mulberry32` ou similar) para a demo ser reproduzível.
- 60 fps em notebook comum; sem dependências além de Phaser (e Vitest em dev).
- Código legível e comentado nos pontos onde a lógica ensina algo (o professor pode ler o código).
- Não usar `localStorage` fora do `SaveSystem`; sempre em `try/catch`.
- Testes cobrindo **todas** as funções de `src/logic/`, incluindo os números exatos das tabelas desta spec.

## 13. Definição de pronto (projeto inteiro)

- [ ] Jogável do título ao final sem erros no console.
- [ ] Cada sala: estratégia ingênua falha quando deve, a eficiente passa, e o Grimório explica as duas.
- [ ] Modo Apresentação permite demonstrar qualquer sala em menos de 30 s.
- [ ] `npm test` verde, `npm run build` sem erros, deploy no GitHub Pages funcionando.
- [ ] README e os três documentos em `docs/` completos.
