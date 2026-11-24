import { MASMORRA_2 } from '../config';
import { type ChaveFala, TEXTOS } from '../data/dialogos';
import { mulberry32 } from '../logic/aleatorio';
import { crescente, permutacaoComInversoes, permutacaoDesordenada } from '../logic/ordenacao';
import type { DefinicaoSala } from './tipos';

type SalaTemplo = (typeof MASMORRA_2.salas)[number];

/**
 * Mapa de um salão com n pilares em fila:
 *
 *   ##########
 *   #........#   ← espaço para as letras dos pilares
 *   #.LLLLLL.#
 *   V..P.....D   ← V volta, D segue (trancada até ordenar)
 *   #.B.F....#   ← Altar da Balança (B) e, com a Espada, Altar da Fusão (F)
 *   #........#
 *   ##########
 */
export function salaoDePilares(n: number, comFusao: boolean): string[] {
  if (!Number.isInteger(n) || n < 4) throw new RangeError(`n deve ser inteiro ≥ 4; recebido ${n}`);
  const largura = n + 4;
  const meio = '.'.repeat(largura - 2);
  const altares = `.B.${comFusao ? 'F' : '.'}`;
  return [
    '#'.repeat(largura),
    `#${meio}#`,
    `#.${'L'.repeat(n)}.#`,
    `V..P${'.'.repeat(largura - 5)}D`,
    `#${altares}${'.'.repeat(largura - 2 - altares.length)}#`,
    `#${meio}#`,
    '#'.repeat(largura),
  ];
}

/** Pesos iniciais da sala conforme a coluna "Entrada" da tabela 7.2 (sempre com seed). */
export function pesosIniciais(s: SalaTemplo): number[] {
  const rng = mulberry32(s.seed);
  switch (s.entrada) {
    case 'aleatoria':
      return permutacaoDesordenada(s.n, rng);
    case 'inversoes':
      return permutacaoComInversoes(s.n, s.minimoInversoes, rng);
    case 'ordenada':
      return crescente(s.n);
  }
}

const salas = MASMORRA_2.salas;
const indiceDaEspada = salas.findIndex((s) => s.id === MASMORRA_2.salaDaEspada);

/** As quatro salas do Templo dos Pilares, encadeadas: vila → 2.1 → 2.2 → 2.3 → 2.4 → vila. */
export const masmorra2: readonly DefinicaoSala[] = salas.map((s, i) => ({
  id: s.id,
  nome: TEXTOS.salas[s.id],
  // O Altar da Fusão só aparece nas salas depois da Espada Divisora.
  mapa: salaoDePilares(s.n, i > indiceDaEspada),
  legenda: {
    '#': 'parede',
    '.': 'chao',
    P: 'spawn',
    L: 'pilar',
    B: 'balanca',
    F: 'fusao',
    V: 'porta',
    D: 'porta',
  },
  destinos: { V: i === 0 ? 'vila' : salas[i - 1].id, D: i === salas.length - 1 ? 'vila' : salas[i + 1].id },
  recurso: { tipo: 'energia', maximo: s.energia },
  puzzle: { tipo: 'ordenacao', pesos: pesosIniciais(s), exigeProva: s.exigeProva, saida: 'D' },
  falaEntrada: `${s.id}_entrada` as ChaveFala,
  dica: `${s.id}_dica` as ChaveFala,
  concedeItem: s.id === MASMORRA_2.salaDaEspada ? 'espada' : undefined,
}));
