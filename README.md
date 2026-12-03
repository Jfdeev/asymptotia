# Asymptotia: A Lenda do Rei Exponencial

Serious game de **Análise e Projeto de Algoritmos**: um action-adventure top-down em pixel art.
Cada sala tem um recurso limitado (tocha, energia, mana); a estratégia ingênua o esgota quando *n* cresce,
e só a estratégia eficiente escala. O jogador aprende complexidade sentindo o recurso acabar.

**Jogo publicado:** https://jfdeev.github.io/asymptotia/

**Captura de tela:** `[SCREENSHOT]`

## Como rodar

Requisitos: **Node 20.19+**. A spec pedia Node 18+, mas o Vite 8 e o Vitest 5 exigem 20.19 (decisão 3 em `docs/DECISOES.md`).

```bash
npm install
npm run dev       # servidor de desenvolvimento em http://localhost:5173
npm run build     # checagem de tipos + build estático em dist/
npm run preview   # serve o dist/ (o mesmo que vai para o GitHub Pages)
npm test          # testes unitários (Vitest)
```

O build é estático, com caminhos relativos (`base: './'`): roda offline, abrindo `dist/` em qualquer servidor.
O deploy no GitHub Pages é feito pelo workflow `.github/workflows/deploy.yml` a cada push na `main`.

## Controles

| Tecla | Ação |
|---|---|
| WASD / setas | Mover |
| E ou Espaço | Interagir (abrir baú, falar, usar altar, pegar/colocar engrenagem) |
| J | Espada Divisora (de frente para uma fileira de pilares) |
| B | Seguir a Bússola Gulosa (balcão, mochila; no chefe ela é uma seta) |
| H | Técnica da sala: passo a passo do algoritmo, no Grimório |
| G | Abrir/fechar o Grimório (←/→ troca entre Índice e Técnicas) |
| R | Reiniciar a sala atual |
| Esc | Pausa |
| F2 | Modo Apresentação |

Nos altares, balcões e mostradores, a ajuda de teclas aparece no rodapé. Moedas, itens e botões também aceitam o mouse.

## Modo Apresentação (F2)

Feito para a demonstração em sala. Dentro de qualquer sala, **F2** abre um menu com:

- **Revelar a solução desta sala:** o jogo executa a estratégia eficiente, animada, pelas mesmas regras do jogador
  (busca binária, Merge Sort, a montagem certa, o ótimo da programação dinâmica, a rota do Held-Karp…).
- **Mostrar a estratégia ingênua falhando:** onde ela deve falhar (1.2, 1.3, 2.3, 2.4, 4.2, 4.4, 4.5 e fases 1–2 do chefe),
  o jogo a executa até o recurso acabar e o Sábio explicar o erro.
- **Ir para qualquer sala**, incluindo cada fase do chefe, com os itens necessários concedidos.
  Pular para a fase 3 do chefe mostra o Rei se gabando com a **força bruta**.
- **Sair do modo apresentação.**

Enquanto o modo está ligado, aparece "MODO APRESENTAÇÃO" no topo da tela, e as salas vencidas não gravam marcas no save.
Cada demonstração leva menos de 30 segundos (há um teste para isso).

## Estrutura do projeto

```
src/
  config.ts          todos os números de balanceamento (tabelas da spec)
  data/dialogos.ts   todos os textos visíveis, em pt-BR
  logic/             regras puras e testadas: busca, ordenação, laços, gulosos, TSP
  rooms/             salas como dados (mapas ASCII gerados) e o parser
  systems/           save, progresso, relatórios do Grimório, planos do Modo Apresentação
  scenes/            cenas Phaser: só desenham e repassam o teclado aos controladores
  ui/                gráfico de complexidade, escalas, widgets
tests/               testes Vitest (todas as funções de src/logic, com os números da spec)
docs/                decisões, requisitos, conteúdo e roteiro da demonstração
```

Documentos:

- [`docs/REQUISITOS.md`](docs/REQUISITOS.md): como o jogo cumpre os 7 requisitos do enunciado.
- [`docs/CONTEUDO.md`](docs/CONTEUDO.md): conceitos de cada masmorra e a justificativa educacional.
- [`docs/ROTEIRO_DEMO.md`](docs/ROTEIRO_DEMO.md): roteiro da apresentação de ~10 minutos.
- [`docs/DECISOES.md`](docs/DECISOES.md): escolhas feitas onde a spec era ambígua.

## Tecnologias

Phaser 3 · TypeScript (strict) · Vite · Vitest. Sem backend e sem assets baixados: as texturas são geradas no código.

## Equipe

- João Felipe Soares
- Vithor dos Santos
- Paulo Ricardo
