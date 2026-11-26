import type { Celula, DefinicaoSala, Entidade, SalaCarregada, TipoTile } from './tipos';

/** Erro de definição de sala: aponta o problema com a posição no mapa. */
export class ErroMapa extends Error {
  constructor(salaId: string, mensagem: string) {
    super(`[sala ${salaId}] ${mensagem}`);
    this.name = 'ErroMapa';
  }
}

/**
 * Converte a grade ASCII de uma sala em tiles e entidades.
 * Valida: mapa retangular e não vazio, caracteres conhecidos, exatamente um spawn,
 * portas com destino e NPCs/placas com fala.
 */
export function carregarSala(def: DefinicaoSala): SalaCarregada {
  const { id, mapa, legenda } = def;
  if (mapa.length === 0 || mapa[0].length === 0) {
    throw new ErroMapa(id, 'mapa vazio');
  }
  const largura = mapa[0].length;

  const tiles: TipoTile[][] = [];
  const entidades: Entidade[] = [];
  const spawns: Celula[] = [];

  mapa.forEach((linha, lin) => {
    if (linha.length !== largura) {
      throw new ErroMapa(id, `linha ${lin} tem ${linha.length} colunas; esperado ${largura}`);
    }
    const linhaTiles: TipoTile[] = [];
    [...linha].forEach((caractere, col) => {
      const simbolo = legenda[caractere];
      if (simbolo === undefined) {
        throw new ErroMapa(id, `caractere '${caractere}' sem legenda em (${col}, ${lin})`);
      }
      if (simbolo === 'parede' || simbolo === 'chao') {
        linhaTiles.push(simbolo);
        return;
      }
      linhaTiles.push('chao');
      if (simbolo === 'spawn') {
        spawns.push({ col, lin });
        return;
      }
      entidades.push(criarEntidade(def, simbolo, caractere, col, lin));
    });
    tiles.push(linhaTiles);
  });

  if (spawns.length !== 1) {
    throw new ErroMapa(id, `esperado exatamente 1 spawn, encontrado ${spawns.length}`);
  }

  return { id, largura, altura: mapa.length, tiles, spawn: spawns[0], entidades };
}

function criarEntidade(
  def: DefinicaoSala,
  tipo: Entidade['tipo'],
  simbolo: string,
  col: number,
  lin: number,
): Entidade {
  const destino = def.destinos?.[simbolo];
  const fala = def.falas?.[simbolo];
  if (tipo === 'porta' && destino === undefined) {
    throw new ErroMapa(def.id, `porta '${simbolo}' em (${col}, ${lin}) sem destino`);
  }
  if ((tipo === 'npc' || tipo === 'placa' || tipo === 'mercador') && fala === undefined) {
    throw new ErroMapa(def.id, `${tipo} '${simbolo}' em (${col}, ${lin}) sem fala`);
  }
  return { tipo, simbolo, col, lin, destino, fala };
}

/** Vizinhos ortogonais em ordem de preferência: abaixo, acima, direita, esquerda. */
const VIZINHOS: readonly Celula[] = [
  { col: 0, lin: 1 },
  { col: 0, lin: -1 },
  { col: 1, lin: 0 },
  { col: -1, lin: 0 },
];

/**
 * Onde o herói aparece ao entrar na sala vindo de `origemId`:
 * ao lado da porta que leva de volta à origem; sem porta de volta, no spawn.
 */
export function pontoDeEntrada(sala: SalaCarregada, origemId?: string): Celula {
  const portaDeVolta = sala.entidades.find((e) => e.tipo === 'porta' && e.destino === origemId);
  if (origemId === undefined || portaDeVolta === undefined) {
    return sala.spawn;
  }
  const livre = VIZINHOS.map((d) => ({ col: portaDeVolta.col + d.col, lin: portaDeVolta.lin + d.lin })).find(
    (c) => celulaLivre(sala, c),
  );
  return livre ?? sala.spawn;
}

function celulaLivre(sala: SalaCarregada, c: Celula): boolean {
  const dentro = c.lin >= 0 && c.lin < sala.altura && c.col >= 0 && c.col < sala.largura;
  return (
    dentro &&
    sala.tiles[c.lin][c.col] === 'chao' &&
    !sala.entidades.some((e) => e.col === c.col && e.lin === c.lin)
  );
}
