# Decisões de projeto

Registro das escolhas feitas onde a spec estava ambígua ou onde o ambiente exigiu ajuste.

## M0 — Fundação

| # | Decisão | Motivo |
|---|---|---|
| 1 | O projeto fica na **raiz** do repositório (ao lado de `spec.md`), não numa subpasta `asymptotia/`. | Mais simples para build, CI e GitHub Pages; a árvore da seção 4 é a mesma, só sem o nível extra. |
| 2 | **Phaser fixado em 3.90.0** (`--save-exact`). | A tag `latest` do npm já é o Phaser 4; a spec exige Phaser 3.80+. |
| 3 | **Vite 8 + Vitest 5 + TypeScript 5.9**. Node mínimo passa a ser **20.19** (não 18). | Vitest 5 exige Vite ≥ 6, e Vite ≥ 7 exige Node 20.19+. Node 18 já está fora de suporte. TypeScript 7 (nativo) foi evitado por ser recente demais. |
| 4 | A escala 3× é aplicada com **zoom da câmera** da sala (`TILE.escala`), não escalando cada sprite. | A HUD (`UIScene`) usa outra câmera e fica em pixels de tela, nítida. |
| 5 | O parser de mapa ASCII fica em `src/rooms/parser.ts` (puro, testado). Cada caractere da legenda vira tile (`parede`/`chao`) ou entidade (`spawn`, `bau`, `porta`, `npc`, `placa`). Portas recebem destino por `destinos`; NPCs, placas e baús recebem fala por `falas`. | Mantém as salas como dados e valida erros de digitação no mapa já nos testes. |
| 6 | Ao passar por uma porta, o herói aparece **ao lado da porta que leva de volta** à sala de origem; sem porta de volta, no spawn `P`. | Voltar da sala de teste para a vila deixa o herói diante da porta, e não no início da vila. |
| 7 | A sala publica o estado da HUD no **registry** do jogo (`REGISTRO_HUD`); a `UIScene` lê o valor atual ao ser criada e escuta mudanças. | A `UIScene` é lançada depois da sala; eventos soltos emitidos antes de ela existir seriam perdidos. |
| 8 | Overlays (`DialogScene`, `PauseScene`, `ControlsScene`) **pausam** a cena de origem e a retomam ao fechar. Na retomada, a sala chama `resetKeys()`. | Evita que a mesma tecla que fecha o diálogo o reabra no quadro seguinte. |
| 9 | Foram adicionadas `PauseScene` e `ControlsScene` (não listadas na árvore da seção 4). | A spec pede pausa com "ver controles" e o título também tem "Controles"; uma única cena de controles serve aos dois. |
| 10 | Salas menores que a tela ficam **centralizadas** (`limitesDaCamera` expande os limites da câmera por igual). | Sem isso, a sala de treino ficava colada no canto superior esquerdo. |
| 11 | O save (versão 1) guarda `salaAtual` e `salasConcluidas`; é gravado ao entrar em cada sala. "Continuar" só aparece se houver save válido apontando para uma sala existente. | O mínimo para o M0. Os próximos marcos ampliam o formato e sobem a versão. |
| 12 | O Sábio se chama **Sábio Bigó** (trocadilho com Big-O). | Nome original, sem referência a franquias. |
| 13 | A tela de controles já lista J, G e F2, embora só funcionem a partir do M1/M2/M6. | A lista vem da seção 5 e não precisará mudar depois. |
| 14 | `mulberry32` (aleatoriedade com seed) fica para o M1. | O M0 não usa aleatoriedade. |

## M1 — Masmorra 1 + Grimório

| # | Decisão | Motivo |
|---|---|---|
| 15 | A sala de treino do M0 foi removida; a porta da vila agora leva à sala 1.1. | Ela só existia para validar o M0; a Cripta cumpre o mesmo papel com conteúdo real. |
| 16 | ~~A Lanterna Binária é ganha ao concluir a 1.3~~ (substituída pela decisão 84). | A spec diz que na 1.4 "a Lanterna não funciona", então o jogador precisa tê-la antes da 1.4; dá-la antes da 1.3 tiraria o desafio dessa sala. |
| 17 | Salas encadeadas: vila → 1.1 → 1.2 → 1.3 → 1.4 → vila. A porta da esquerda volta; a da direita fica trancada até achar a chave (ou se a sala já foi concluída). | Fluxo linear e simples de demonstrar. |
| 18 | Os mapas da masmorra são gerados por `corredorDeBusca(n)` em vez de escritos à mão. | A 1.3 tem 64 baús; gerar evita erros de digitação. |
| 19 | Na Sala do Caos o adversário mantém a chave no último baú fechado e as runas mostram "·". Os números são embaralhados com seed. | "Sem runas úteis": nenhuma abertura descarta outros baús, então o pior caso é n. |
| 20 | O diagnóstico de falha distingue busca linear (aberturas consecutivas na mesma direção) das demais, que recebem o texto com candidatos restantes e baús desperdiçados. | Atende ao texto específico da seção 8 sem um classificador complexo. |
| 21 | Save sobe para a **versão 2** (itens, melhores marcas, bestiário); saves v1 são migrados. O progresso vive em memória (`ProgressoAtual`) e é persistido a cada mudança. | Se o `localStorage` falhar, a partida continua sem perder estado. |
| 22 | A fala de entrada de cada sala aparece uma vez por sessão e não aparece em salas já concluídas. | Evita repetir o texto a cada R. |
| 23 | O Índice do Grimório (G) lista salas concluídas com a melhor marca e o Bestiário. O selo visual das masmorras concluídas na vila entrou no M2 (decisão 34). | O selo só fazia sentido com mais de uma masmorra. |

## M2 — Masmorra 2 (Templo dos Pilares)

| # | Decisão | Motivo |
|---|---|---|
| 24 | Os pilares são identificados por **letras fixas** (A, B, C…); os pesos são 1..n e só aparecem ao confirmar. | As letras acompanham o pilar nas trocas, e o histórico de comparações ("C > A") continua válido. |
| 25 | A Espada Divisora funciona **só no mundo**: J perto de um pilar parte ao meio o segmento dele (a metade esquerda fica com o pilar a mais). | Segue a spec ("de frente para a fileira"). Os segmentos aparecem como plataformas separadas sob os pilares. |
| 26 | Trocas só valem **dentro de um segmento**. | Pilares em plataformas diferentes estão separados; trocar entre elas desfaria a divisão. |
| 27 | O Altar da Fusão aceita quaisquer dois segmentos vizinhos e não verifica se estão ordenados; escolher uma frente sem comparar também é permitido (é um palpite). Erros só aparecem ao confirmar. | Regra mais simples. O aprendizado vem do diagnóstico, que mostra o primeiro par fora de ordem. |
| 28 | Energia em 0 **não** é falha por si só. A sala falha ao comparar sem energia, ao confirmar uma fileira fora de ordem ou, na Sala Serena, quando a energia acaba sem a prova completa. | Na 2.2 e na 2.4 a solução esperada gasta exatamente toda a energia (28 e 7). |
| 29 | A prova da Sala Serena exige uma comparação **direta** entre cada par de vizinhos, registrada pela identidade dos pilares. Trocas são permitidas desde que a fileira final esteja provada. Confirmar sem prova, ainda com energia, mostra um aviso e não encerra a sala. | Trocas não conseguem fabricar uma prova falsa. A spec pede "comparar todos os pares adjacentes". |
| 30 | Um único overlay (`PuzzleOverlayPilares`) com dois modos: Balança e Fusão. Não dá para sair no meio de uma fusão. | Os dois desenham a mesma fileira. Sair no meio deixaria um segmento pela metade. |
| 31 | Teclas do overlay: ←/→ (ou A/D) cursor, E põe na balança ou inicia a fusão, T troca com o vizinho da direita, C confirma (Balança) ou compara as frentes (Fusão), Esc sai. | Teclas livres no overlay. A ajuda aparece no rodapé. |
| 32 | O Altar da Fusão só existe nas salas depois da Espada (2.3 e 2.4); a Balança existe em todas. | Na 2.4 o jogador pode tentar o Merge Sort e ver que ele gasta mais (12) que a passada única (7). |
| 33 | A entrada da 2.3 é gerada por amostragem por rejeição com seed (≥ 80 inversões); 2.1 e 2.2 nunca começam já ordenadas. | Simples e reproduzível; os testes conferem as entradas reais das salas. |
| 34 | A porta 2 da vila (na parede leste, abaixo da porta 1) fica selada até a 1.4 ser vencida; cada porta mostra um selo ★ quando sua masmorra é concluída. Os requisitos ficam em `trancas` e `selos` na definição da sala. | Seção 6 da spec ("entradas trancadas em sequência" e "selo visual"). |
| 35 | Os efeitos de falha e porta foram para `SALA_VISUAL` no `config.ts`; o RoomScene escolhe o controlador (`ControladorBusca` ou `ControladorOrdenacao`) pelo tipo do puzzle. | As duas masmorras compartilham escurecimento, diálogo de falha e Relatório. |
| 36 | Pilares **não** são alvo do E. O J procura sozinho o pilar mais próximo, e só funciona com a Espada numa sala que tem Altar da Fusão. | No corredor, pilar e altar ficam à mesma distância do herói, e o empate tirava o E dos altares. Sem o Altar da Fusão (2.1 e 2.2 rejogadas), dividir deixaria a fileira travada. |
| 37 | As regras de confirmação ficam em `desfechoAoConfirmar` e `provaImpossivel` (`logic/ordenacao.ts`), com testes; as cenas só ligam o resultado às falas. | Seção 4 da spec: toda regra de puzzle vive em `src/logic/`. |
| 38 | Os painéis dos overlays (Grimório, altares, diálogo, pausa) são **opacos**. | Com transparência, a sala aparecia por trás e atrapalhava a leitura do gráfico e da fileira. |
| 39 | Sobre os pilares, o prompt "[J] Dividir" fica mais alto (`INTERACAO.alturaPromptPilar`). | Na altura padrão ele encostava nas letras dos pilares. |

## M3 — Masmorra 3 (Engrenagens do Relojoeiro)

| # | Decisão | Motivo |
|---|---|---|
| 40 | `logic/complexidade.ts` guarda só a álgebra das classes (produto, soma, formatar). `classeDe` e `contarVoltas` ficam em `logic/lacos.ts`, junto das engrenagens. | A spec os cita em `complexidade.ts`, mas eles dependem do mecanismo; assim `complexidade.ts` não conhece engrenagens. |
| 41 | Encaixes e pedestais são todos "vagas" de uma oficina pura (`logic/oficina.ts`). O herói carrega no máximo uma engrenagem: E pega, coloca ou troca. | Uma regra só para todas as interações, testável sem Phaser. |
| 42 | Todas as salas 3.1–3.5 têm a mesma grade 2 colunas × 3 níveis; buracos numa coluna são ignorados (a coluna lista as engrenagens de cima para baixo). | Grade fixa simplifica os mapas; 3 níveis permitem errar (ex.: n³ na 3.5). |
| 43 | Puxar a alavanca com a montagem errada **não** é falha: as salas 3.1–3.5 não têm recurso, então o Sábio explica (estrutura de cada coluna, classe montada × exigida) e a sala continua. | A spec não dá recurso a essas salas; tentar e errar faz parte de montar. |
| 44 | Relógio Selado: as 3 tentativas são o recurso da sala. Só palpite errado gasta tentativa; o 1º erro dá a direção (mais/menos voltas) e a ideia geral; o 2º dá uma dica concreta com o n da sala, sem entregar o produto; o 3º leva à falha com a conta completa. | "Dica progressiva a cada erro" (seção 7.3), e acertar na última tentativa vence. |
| 45 | A **Engrenagem Mestra é cosmética** (HUD e fala). | A seção 5 já põe "Voltar à vila" na pausa para todas as salas, então não há atalho para desbloquear; registrado aqui em vez de remover a opção da pausa. |
| 46 | O pseudocódigo é multilinha (`for i in 1..n:` / `j = 1` / `while j < n:` / `girar()` / `j *= 2`), equivalente à linha da spec. `repeat 3` não gasta variável; colunas diferentes reutilizam `i`. | Mais legível no painel; os testes interpretam o texto gerado e conferem que dá as mesmas voltas. |
| 47 | O painel de pseudocódigo fica na HUD, no canto superior direito, e é atualizado a cada engrenagem colocada ou retirada. A alavanca também mostra o código abaixo das engrenagens. | Texto em pixels de tela fica nítido; o mapa da oficina deixa essa área livre. |
| 48 | A alavanca calcula as voltas por fórmula (8, 64 e 1024) e anima só os contadores. | 1024² voltas não se simulam quadro a quadro. |
| 49 | Relatório: gráfico em escala log, com a curva do mecanismo desenhada por cima das referências (n, n log n, n²); rótulos compactos ("1 mil", "1 mi"). A marca é o número de voltas para n = 64 (menor é melhor; o final soma essas voltas; 3.6: tentativas). Até o M4 era o número de engrenagens; mudou no M5 porque a spec pede "voltas" nas estatísticas finais. | n² em 1024 passa de um milhão; números longos não cabem no eixo. |
| 50 | As portas da vila ficam na parede leste, de cima para baixo (1, 2, 3 e, no M4, 4), com 3 linhas entre elas. | Uma porta por masmorra, sem empate de prompt entre portas vizinhas. |
| 51 | Encaixes travados (3.5) têm textura própria e, ao usar E neles, uma fala explica que a coluna está travada. | No teste, o E num encaixe travado não dava retorno nenhum. |

## M4 — Masmorra 4 (Mercado do Mercador Guloso)

| # | Decisão | Motivo |
|---|---|---|
| 52 | O critério guloso da mochila é sempre **valor/peso** (empate: o item de índice menor), no código, na Bússola e nos relatórios. | Com "maior valor primeiro", a 4.4 daria 220 e a lição sumiria; a spec fala em "guloso por valor/peso". |
| 53 | A 4.5 usa as relíquias (peso, valor) = (9, 27), (8, 23), (7, 20), (4, 6), (2, 2) e capacidade 15: o guloso pega a de razão 3 e chega a 35; o ótimo (PD) é 8 + 7 = 43. A porta exige o ótimo calculado pela PD, não um número fixo. | A spec pede 5 itens em que o guloso não é ótimo. |
| 54 | Confirmar um troco de soma certa com moedas demais, ou uma mochila abaixo do exigido, é **falha** (sala escurece, Tentar de novo / Ver dica), e a fala mostra o ótimo e o guloso. Soma errada ou excesso de peso é só um aviso. | Aceite do M4: "falha … com o ótimo mostrado". Mostrar o ótimo facilita a nova tentativa, de propósito: o objetivo é ver a diferença entre o guloso e o ótimo. |
| 55 | "Bússola equipada" = possuir a Bússola (não há sistema de equipar). O Mercador a entrega na primeira conversa (sala 4.1); nas seguintes diz outra fala. | Mais simples; o item fica registrado no save para o chefe (M5). |
| 56 | [Seguir a Bússola] é um botão clicável e também a tecla B. A Bússola continua do estado atual, um passo por vez, animada; durante a animação o resto da entrada fica bloqueado. | A spec fala em "botão" e "passo a passo e animada". |
| 57 | Moedas, itens e o botão também respondem ao mouse, além do teclado. | A spec diz "clicando nas moedas". |
| 58 | Mochila fracionária: as poções são despejadas em passos de 5 unidades de peso (→/E despeja, ← devolve). O valor é calculado como valor·q/peso, sem arredondar. | O ótimo da 4.3 (10 + 20 + 20 de 30) cai em múltiplos de 5; um teste garante isso. |
| 59 | O Relatório do Mercado mostra sua solução × gulosa × ótima e um gráfico. Troco: total de moedas para dar todos os trocos de 1 a x, guloso × ótimo (sem o ponto do jogador, que é outra grandeza; o número de moedas por troco oscila demais para ler). Mochila: valor por capacidade, com o ponto do jogador. Na mochila a marca é o valor (maior é melhor). As salas do Mercado não liberam páginas do Bestiário. | Seção 8 pede gráfico em todo relatório; as classes do Bestiário não se aplicam a estes problemas. |
| 60 | O Mercador é uma entidade própria (`mercador`), com textura própria e fala obrigatória, como NPCs e placas. | Com o tipo `npc` ele ficaria com a cara do Sábio. |
| 61 | O teste de alcance (todo objeto tem uma célula livre onde é o alvo mais próximo, sem empate) agora roda em todas as salas, com a regra do prompt: pilares disputam só entre si (J), o resto disputa o E. | Pega empates como o do altar no M2 em qualquer sala nova. |
| 62 | A porta do Trono (M5) não cabe na parede leste com 3 linhas de folga; fica na parede **oeste** (não na norte: lá o prompt sairia do mapa, como aconteceu com a porta no rodapé no M2). | Planejado para as portas não mudarem de novo. |

## M5 — Chefe (Trono do Rei Exponencial) e final

| # | Decisão | Motivo |
|---|---|---|
| 63 | Os cristais são gerados com `mulberry32` (seeds 16, 16 e 4) numa grade inteira, com espaço mínimo. As seeds foram escolhidas para: na fase 3 o vizinho mais próximo não ser ótimo (74,5 × 64,4) e caber no orçamento; nas fases 1–2 a Bússola sozinha não bastar; e a rota pretendida não roçar outro cristal ainda não coletado (testado). | A coleta é por toque: passar perto de um cristal fora de hora mudaria a ordem. |
| 64 | A mana é a distância (em tiles), com tolerância de 10⁻⁹: terminar exatamente no orçamento passa. Ela é cobrada a cada cristal tocado e na volta ao trono; tocar o trono antes de coletar tudo não faz nada (o herói começa em cima dele). | "A rota passa do orçamento" é o único jeito de falhar. |
| 65 | Estourar a mana reinicia só a **fase** (cristais, mana e herói no trono), depois da fala do Rei. R, a pausa ou sair e voltar recomeçam o chefe na fase 1. | Spec: "a fase reinicia". Reiniciar a sala inteira apagaria as fases já vencidas. |
| 66 | A Bússola aponta do **último ponto da rota** (não da posição do herói), empate pelo índice menor; com tudo coletado, aponta o trono. | É a heurística do vizinho mais próximo; só assim "seguir a Bússola" dá a rota do orçamento NN × 1,05. |
| 67 | A força bruta conta de verdade, em fatias de 10 ms por quadro, por 4 s; pula a rota espelhada (k!/2). No navegador ela passa de 10 milhões de rotas/s, então as 239,5 milhões de rotas de 12 cristais levariam ~20 s, não horas. O overlay mostra o tempo medido para 12 e extrapola a mesma taxa para 15, 20 e 25 cristais (~15 horas, ~3 mil anos, ~20 bilhões de anos). | A spec espera "horas/dias", mas o computador de hoje faz 12! rápido. Mostrar a medida honesta e a extrapolação ensina a mesma lição sem truque. |
| 68 | A arena usa zoom 2 (o resto do jogo usa 3), para caber inteira na tela. O painel da fase fica no canto inferior direito, onde não caem cristais. | No caixeiro-viajante é preciso ver todos os cristais para planejar. |
| 69 | A arena não tem porta de saída: vencer a fase 3 abre o Relatório (sua rota × Held-Karp × vizinho mais próximo, com %) e depois a fala final do Rei e o EndScene. O Relatório libera as páginas exponencial e fatorial do Bestiário. | Fim do jogo. |
| 70 | Estatísticas do final: soma das melhores marcas de cada masmorra (aberturas da Cripta, comparações do Templo, voltas para n = 64 do Relojoeiro sem o Relógio Selado) e a distância da rota final; masmorras sem marca mostram "—". | Vêm do save, sem campo novo; o "—" cobre o pulo de salas do Modo Apresentação (M6). |
| 71 | O gráfico em escala log mostra no máximo 7 marcas no eixo y, e o rótulo do ponto vai para a esquerda quando não cabe à direita. | k! passa de 10¹²; com uma marca por potência de 10 o eixo ficava ilegível. |

## M6 — Polimento e entrega

| # | Decisão | Motivo |
|---|---|---|
| 72 | O Modo Apresentação é um menu no **F2**, dentro das salas (inclusive a vila): revelar a solução, mostrar a ingênua falhando, ir para qualquer sala (o Trono por fase) e sair do modo. No título não há F2: basta entrar no jogo e apertar F2 na vila. | Um só menu cobre os três pontos da seção 9 sem atalhos extras. |
| 73 | Os planos (ótimo e ingênuo) são dados puros em `systems/planos.ts` e os controladores os reproduzem pelas **mesmas regras** do jogador (abrir baú, comparar gastando energia, E nas vagas, moedas, mochila, toques nos cristais). Um teste executa cada plano pelas regras das portas: o ótimo vence em todas as salas e o ingênuo falha onde existe. | "Cada sala: estratégia ingênua falha quando deve, a eficiente passa" (seção 13). |
| 74 | Só há ingênua onde ela falha: 1.2, 1.3 (linear), 2.3 (Insertion), 2.4 (Merge Sort), 4.2, 4.4, 4.5 (Bússola) e fases 1–2 do chefe (vizinho mais próximo). Não há em 1.1, 2.1, 2.2, 4.1, 4.3 (a ingênua passa), na Sala do Caos (a linear já é o ótimo), nas salas de laços e no Relógio Selado (não existe uma estratégia "ingênua" de montar). Na fase 3 do chefe a ingênua é a própria força bruta, mostrada pelo Rei. | Mostrar uma "ingênua" que vence confundiria a lição. |
| 75 | O intervalo entre os passos animados é o orçamento (18 s) dividido pelos passos, entre 60 e 500 ms; um teste garante que cada demonstração (passos + folga para diálogos e relatório) fica abaixo de 30 s. No jogo, a mais longa (Merge Sort na 2.3) levou ~20 s. | "Demonstrar qualquer sala em menos de 30 s" (seção 13). |
| 76 | Durante um plano a entrada do jogador fica bloqueada. Na revelação dos laços, o plano para com a alavanca aberta (E para seguir); no chefe, o herói salta de cristal em cristal (sem andar por entre outros cristais). | Uma tecla no meio mudaria o resultado; saltar evita toques fora de hora. |
| 77 | Pular para uma sala concede os itens das salas anteriores (Lanterna, Espada, Engrenagem Mestra, Bússola), sem marcar salas como concluídas. Com o modo ligado, vencer uma sala **não grava** marcas nem conclusões; só o item da sala, para a demo seguir. | A demo não deve inflar as estatísticas do final nem abrir portas da vila por engano. |
| 78 | Pular para a fase 3 do chefe pula a fala de entrada e mostra a fala do Rei e o overlay da força bruta, como no jogo normal. | O roteiro da demo pede "chefe fase 3 com o botão de força bruta". |
| 79 | Polimento: fade da câmera ao entrar e sair das salas (com trava contra troca dupla), tochas tremulando nas salas de busca e engrenagens encaixadas girando devagar; a porta já piscava ao destrancar. | As três animações citadas no M6, com números em `config.ts`. |
| 80 | **Sons e inimigos não foram feitos.** | A spec marca os dois como opcionais; o tempo foi para o Modo Apresentação e a verificação das salas. |

## Ajustes do playtest

| # | Decisão | Motivo |
|---|---|---|
| 81 | Fileiras do Templo menores: 2.1 = 4 pilares (energia 6), 2.2 = 6 (15), 2.3 = 8 (20, com ≥ 24 inversões), 2.4 = 6 (5). A Cripta 1.3 passou de 64 para 32 baús (tocha 6). | No playtest, ordenar 16 pilares ficou cansativo. As lições continuam e são testadas: na 2.3 o Insertion faz ≥ 24 comparações (> 20) e o Merge Sort no máximo 17; na 2.4 a passada única gasta 5 e o Merge Sort 9. Diverge da tabela 7.2 da spec, por pedido do jogador. |
| 82 | O Grimório ganhou a página **Técnicas**: para cada algoritmo, quando usar e o passo a passo de como aplicá-lo no jogo (busca linear e binária, Insertion, Merge Sort, passada única, laços, prever voltas, troco guloso e ótimo, mochilas, rota planejada e vizinho mais próximo). Cada técnica é liberada ao entrar numa sala que a usa. Na sala, **H** abre direto a técnica dela; no Grimório (G), ←/→ troca entre Índice e Técnicas. | No playtest, a explicação só nas falas era esquecida na hora de aplicar. |
| 83 | A primeira sala de cada masmorra lembra, na fala de entrada, que H mostra o passo a passo; a HUD também lista "H técnica". | Para o jogador descobrir o atalho sem precisar abrir os controles. |
| 84 | A **Lanterna Binária é ganha ao vencer a 1.2** (não mais a 1.3). A fala de entrada da 1.3 explica a luz. | No playtest, ganhá-la só depois da 1.3 a deixava sem uso na primeira passada. Assim ela guia a busca binária na 1.3 e continua apagada na 1.4, mostrando a pré-condição de ordem. A 1.2 segue sendo o primeiro desafio sem ajuda. |
| 85 | A técnica do Merge Sort no Grimório explica a ideia (juntar fileiras já ordenadas é barato) e dá a ordem das fusões para 8 pilares (quatro 1 + 1, duas 2 + 2, uma 4 + 4; no máximo 17 comparações). | No playtest, a dinâmica de dividir e fundir não ficou clara só com os passos genéricos. |

| 86 | Toda sala com puzzle mostra na HUD uma linha de **Objetivo**: o que é preciso para a porta abrir e a regra que limita (ex.: "ordene os 8 pilares... comparar vizinhos não cabe na energia"). O texto é gerado dos dados da sala (src/systems/objetivos.ts), para os números nunca divergirem do puzzle. | No playtest, em algumas salas (ex.: as engrenagens) o jogador resolvia por intuição sem saber o que a porta pedia. A fala de entrada some; a linha fica na tela. |
| 87 | Na Masmorra 3, a porta é apresentada como **fechadura de complexidade**, e o painel da oficina mostra ao vivo "Sua montagem: Θ(...)", "A porta pede: Θ(...)" e o que falta (classe errada, engrenagens demais, colunas a menos), antes do pseudocódigo. | Assim o jogador vê, a cada engrenagem encaixada, por que a montagem abre ou não a porta, em vez de só descobrir ao puxar a alavanca. |
| 88 | No Trono, o Rei atira **projéteis mirados** no herói, mais intensos a cada fase (fase 1: um tiro a cada 2,2 s; fase 2: a cada 1,6 s; fase 3: leque de 3 a cada 1,9 s). Um acerto **empurra (~1 tile) e atordoa por 0,7 s, sem gastar mana**; depois o herói pisca, protegido, até 1,4 s. Atordoado, ele não toca cristais, e o empurrão é cancelado se fosse jogá-lo sobre um cristal ainda não tocado. O Modo Apresentação desliga os tiros. | Pedido do playtest, para o caminho dar trabalho. A mana continua medindo só a ordem dos cristais: a falha segue querendo dizer "rota ruim", e um tiro nunca pode coletar um cristal fora de hora. Os projéteis são mais lentos que o herói, para dar para desviar. |
| 89 | A tela final ganhou a **quinta lição**, a do chefe: rotas crescem como k!, verificar é fácil e achar a melhor não tem método rápido conhecido (P vs NP); heurísticas ajudam. | No playtest, não ficou claro o que o Trono ensina; a tela final só resumia as quatro masmorras. |
| 90 | A caixa do **objetivo fica quase transparente quando o herói passa por trás dela** (ou a até 40 px), e o painel de código quebra as linhas longas. | Na arena do Trono, que ocupa a tela toda, a caixa cobria parte de um cristal; no painel da oficina, a linha "coloque engrenagens nos encaixes" passava da borda. |
