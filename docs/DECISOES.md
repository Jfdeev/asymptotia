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
