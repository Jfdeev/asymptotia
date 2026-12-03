# Conteúdo ensinado

Para cada masmorra: os conceitos da disciplina, como a mecânica os representa, o que o jogador aprende ao falhar
e ao acertar, e a justificativa educacional.

## Justificativa educacional (vale para todo o jogo)

- **Aprendizagem ativa:** o aluno não lê a definição de Θ(log n); ele executa a busca, a ordenação ou o laço com as
  próprias mãos e mede o custo no recurso da sala.
- **Aprendizagem baseada em jogos:** objetivo, regras, recurso escasso e progressão de dificuldade transformam o
  conteúdo em desafio. O conceito é a regra do jogo, não uma pergunta sobre ele.
- **Erro como parte do aprendizado:** cada sala é calibrada para a estratégia ingênua *falhar* quando *n* cresce.
  Falhar não mata o herói: a sala escurece, o Sábio explica e o jogador tenta de novo com a ideia nova.
- **Feedback imediato:** a HUD mostra o objetivo da sala e o recurso a cada ação; a falha explica o erro com os números da partida; o
  Grimório compara a estratégia usada com a ingênua e a ótima, com gráfico e explicação, logo ao vencer.

## Masmorra 1 — Cripta dos Baús (busca)

- **Conceitos:** busca linear × busca binária; pior caso; argumento do adversário para o limite inferior Θ(log n);
  ordenação como pré-condição.
- **Mecânica:** baús numerados em ordem; cada abertura gasta tocha e mostra uma runa (▲ maior, ▼ menor). Um
  Espírito Travesso move a chave sempre para o lado com mais candidatos: o jogador enfrenta sempre o pior caso.
- **Ao falhar:** na 1.2, abrir um por um esgota a tocha (16 baús, 5 aberturas). O Sábio mostra que ⌊log₂ 16⌋ + 1 = 5
  bastam e sugere começar pelo meio.
- **Ao acertar:** o Grimório mostra que nenhuma estratégia garante menos que ⌊log₂ n⌋ + 1 contra o adversário.
  A Sala do Caos (baús fora de ordem) mostra que sem ordenação a busca binária não se aplica.
- **Item:** Lanterna Binária, ganha na 1.2: ilumina o baú do meio do intervalo na 1.3 e fica apagada na Sala do Caos.

## Masmorra 2 — Templo dos Pilares (ordenação por comparação)

- **Conceitos:** modelo de comparação; Bubble/Insertion Sort Θ(n²); divisão e conquista e Merge Sort Θ(n log n);
  melhor caso Ω(n); o algoritmo certo depende da entrada.
- **Mecânica:** os pesos ficam ocultos; o Altar da Balança só diz qual de dois pilares é mais pesado, e cada
  comparação gasta energia. Trocar vizinhos é grátis. A Espada Divisora parte a fileira; o Altar da Fusão faz o
  `merge` à mão, comparando só as frentes.
- **Ao falhar:** na 2.3 (≥ 24 inversões), comparar vizinhos passa das 20 de energia; o Sábio mostra que o Merge Sort
  precisa de no máximo 17. Na Sala Serena, desperdiçar comparações impede provar a ordem.
- **Ao acertar:** o Grimório compara as comparações usadas com n(n−1)/2 e com o pior caso do Merge Sort; na 2.4,
  mostra que provar a ordem custa n − 1 e que o Merge Sort gastaria mais.
- **Item:** Espada Divisora.

## Masmorra 3 — Engrenagens do Relojoeiro (análise de laços)

- **Conceitos:** contagem de operações; laços em sequência somam, laços aninhados multiplicam; notação Θ e termo
  dominante; laços logarítmicos (contador que dobra).
- **Mecânica:** cada engrenagem é um laço (linear, dobradora, constante). Empilhar na mesma coluna aninha; colunas
  diferentes rodam em sequência. Um painel mostra em tempo real a classe montada contra a que a porta pede e o pseudocódigo equivalente; a alavanca de teste conta
  as voltas para n = 8, 64 e 1024 e mostra a classe.
- **Ao falhar:** a alavanca mostra a classe montada contra a exigida e o Sábio descreve cada coluna ("a coluna A
  aninha linear ⊃ linear: Θ(n²)"), sem encerrar a sala. No Relógio Selado, cada erro de previsão dá uma dica mais
  concreta.
- **Ao acertar:** o Grimório mostra as voltas, o gráfico do mecanismo sobre n, n log n e n², e a explicação gerada da
  estrutura (ex.: n² + n ainda é Θ(n²)).
- **Item:** Engrenagem Mestra.

## Masmorra 4 — Mercado do Mercador Guloso (algoritmos gulosos)

- **Conceitos:** escolha gulosa; propriedade da escolha gulosa e subestrutura ótima; troco e mochila; programação
  dinâmica quando o guloso falha; mochila fracionária × 0/1.
- **Mecânica:** dar troco com o menor número de moedas; encher a mochila sem passar do peso. A Bússola Gulosa faz a
  escolha gulosa passo a passo, quando o jogador quiser.
- **Ao falhar:** com moedas 1, 3 e 4, a Bússola dá 4 + 1 + 1 e a porta exige 3 + 3; na mochila 0/1, a melhor razão
  valor/peso deixa um buraco (160 contra 220). O Sábio mostra o ótimo e o guloso lado a lado.
- **Ao acertar:** o Grimório explica por que o guloso é ótimo no sistema de moedas comum e na mochila fracionária, e
  não no caso alienígena nem na 0/1 (a escolha gulosa deixa de ser segura; a subestrutura ótima continua valendo).
- **Item:** Bússola Gulosa (usada no chefe).

## Chefe — Trono do Rei Exponencial (caixeiro-viajante)

- **Conceitos:** explosão combinatória (k!/2 rotas); crescimento fatorial e exponencial; programação dinâmica
  exponencial (Held-Karp, O(k²·2ᵏ)); NP-difícil e NP-completo; verificar (O(k)) × encontrar; P vs NP; heurísticas.
- **Mecânica:** tocar todos os cristais e voltar ao trono; a mana mede a rota pela ordem de coleta. O Rei atira projéteis que empurram e atordoam o herói (sem gastar mana), para o caminho exigir atenção. Nas fases 1–2 o
  orçamento é quase o ótimo; na 3, a Bússola aponta o vizinho mais próximo e basta segui-la. Antes da 3, o Rei calcula
  a rota perfeita por força bruta, de verdade, e o jogador vê a taxa medida e o tempo para mais cristais.
- **Ao falhar:** o Rei absorve a mana, mostra quanto a rota gastou e qual seria o ótimo, e a fase recomeça.
- **Ao acertar:** o Grimório compara a rota do jogador com o Held-Karp e o vizinho mais próximo (em %) e plota k², 2ᵏ
  e k!. O Rei explica P vs NP. A tela final resume as cinco lições (as quatro masmorras e o chefe) com as marcas do jogador.
