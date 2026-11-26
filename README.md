# Asymptotia: A Lenda do Rei Exponencial

Serious game de **Análise e Projeto de Algoritmos**: um action-adventure top-down em pixel art
em que cada sala tem um recurso limitado e só a estratégia eficiente escala.

> Em desenvolvimento — marcos **M0 (fundação)**, **M1 (Cripta dos Baús + Grimório)**, **M2 (Templo dos Pilares)**, **M3 (Engrenagens do Relojoeiro)**, **M4 (Mercado do Mercador Guloso)** e **M5 (Trono do Rei Exponencial e final)** implementados. Veja `spec.md` para o plano completo
> e `docs/DECISOES.md` para as decisões tomadas.

**Jogo publicado:** `[LINK DO GITHUB PAGES]`

## Como rodar

Requisitos: **Node 20.19+** (ver `docs/DECISOES.md`).

```bash
npm install
npm run dev     # servidor de desenvolvimento em http://localhost:5173
npm run build   # checagem de tipos + build estático em dist/
npm test        # testes unitários (Vitest)
```

## Controles

| Tecla | Ação |
|---|---|
| WASD / setas | Mover |
| E ou Espaço | Interagir |
| J | Espada Divisora (de frente para uma fileira de pilares) |
| B | Seguir a Bússola Gulosa (no balcão e na mochila) |
| G | Abrir/fechar o Grimório |
| R | Reiniciar a sala atual |
| Esc | Pausa |

## Tecnologias

Phaser 3 · TypeScript (strict) · Vite · Vitest. Sem backend; o build roda offline.

## Equipe

`[NOMES DA EQUIPE]`
