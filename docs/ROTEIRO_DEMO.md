# Roteiro da demonstração (~10 minutos)

Antes de começar: abra o jogo publicado (ou `npm run preview`), clique na tela para dar foco e deixe o volume de
lado (o jogo não tem som). Use **Novo Jogo** para começar limpo.

## 1. Apresentação (1 min)

- *Asymptotia: A Lenda do Rei Exponencial*: um action-adventure em pixel art em que cada sala tem um recurso
  limitado. A estratégia ingênua esgota o recurso quando *n* cresce; só a eficiente escala.
- Objetivo: vencer quatro masmorras e derrotar o Rei Exponencial num problema NP-difícil.

## 2. Conteúdos (1 min)

- Busca binária e argumento do adversário; ordenação por comparação e Merge Sort; análise de laços (soma e
  produto); algoritmos gulosos × programação dinâmica; caixeiro-viajante, explosão fatorial e heurísticas.
- Mostrar o Grimório (**G**): relatórios e o Bestiário das Complexidades.

## 3. Regras e mecânicas (1 min)

- Andar (WASD/setas), interagir (E), Grimório (G), reiniciar (R).
- Recurso na HUD (tocha, energia, mana); falhar não mata: a sala escurece, o Sábio explica o erro e oferece
  *Tentar de novo* ou *Ver dica*.

## 4. Demo ao vivo (5 min)

1. **Sala 1.2 com alguém da turma.** Na vila, aperte **F2** → *Ir para: Cripta dos Baús — Sala 1.2*.
   Peça para a pessoa abrir os baús da esquerda para a direita. A tocha acaba em 5 aberturas e o Sábio explica:
   "com 16 baús, o pior caso exige 16". *Tentar de novo* → peça para começar pelo meio. Com a busca binária, a chave
   aparece em 5 aberturas e o Grimório mostra o gráfico n × log n.
   - Sem voluntário: **F2** → *Mostrar a estratégia ingênua falhando*, depois *Tentar de novo* e
     **F2** → *Revelar a solução desta sala*.
2. **Sala 2.3 (Merge Sort).** **F2** → *Ir para: Templo dos Pilares — Sala 2.3*.
   **F2** → *Mostrar a estratégia ingênua falhando*: o Insertion Sort esgota as 56 de energia.
   *Tentar de novo* → **F2** → *Revelar a solução desta sala*: a Espada divide, o Altar da Fusão funde, e a fileira
   fica ordenada com no máximo 49 comparações.
3. **Chefe, fase 3 (força bruta).** **F2** → *Ir para: Trono do Rei Exponencial — fase 3*. O Rei se gaba;
   clique em **[Calcular a rota perfeita (força bruta)]**: o jogo testa rotas de verdade, mede a taxa e mostra que
   12 cristais levariam segundos, mas 20 levariam milhares de anos. Feche (E) e **F2** → *Revelar a solução desta
   sala* (ou siga a seta da Bússola): a rota fecha dentro da mana, o Grimório compara com o Held-Karp e o Rei explica
   P vs NP.

## 5. Justificativa educacional (2 min)

- **Aprendizagem ativa:** o aluno executa o algoritmo e sente o custo no recurso.
- **Aprendizagem baseada em jogos:** o conceito é a regra do jogo, não um quiz.
- **Erro como parte do aprendizado:** as salas são calibradas para a estratégia ingênua falhar, com explicação.
- **Feedback imediato:** HUD, falas de falha com os números da partida e o relatório do Grimório.
- Detalhes em [`CONTEUDO.md`](CONTEUDO.md) e [`REQUISITOS.md`](REQUISITOS.md).
