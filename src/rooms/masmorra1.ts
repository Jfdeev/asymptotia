import { MASMORRA_1 } from '../config';
import { type ChaveFala, TEXTOS } from '../data/dialogos';
import type { DefinicaoSala } from './tipos';

/**
 * Mapa de um corredor de busca com n baús lado a lado:
 *
 *   ##########
 *   #........#   ← espaço para os números dos baús
 *   #.CCCCCC.#
 *   V..P.....D   ← V volta, D segue (trancada até achar a chave)
 *   #........#
 *   ##########
 */
export function corredorDeBusca(n: number): string[] {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`n deve ser inteiro ≥ 1; recebido ${n}`);
  const largura = n + 4;
  const meio = '.'.repeat(largura - 2);
  const corredor = `..P${'.'.repeat(largura - 5)}`;
  return [
    '#'.repeat(largura),
    `#${meio}#`,
    `#.${'C'.repeat(n)}.#`,
    `V${corredor}D`,
    `#${meio}#`,
    '#'.repeat(largura),
  ];
}

const salas = MASMORRA_1.salas;

/** As quatro salas da Cripta dos Baús, encadeadas: vila → 1.1 → 1.2 → 1.3 → 1.4 → vila. */
export const masmorra1: readonly DefinicaoSala[] = salas.map((s, i) => ({
  id: s.id,
  nome: TEXTOS.salas[s.id],
  mapa: corredorDeBusca(s.n),
  legenda: { '#': 'parede', '.': 'chao', P: 'spawn', C: 'bau', V: 'porta', D: 'porta' },
  destinos: { V: i === 0 ? 'vila' : salas[i - 1].id, D: i === salas.length - 1 ? 'vila' : salas[i + 1].id },
  recurso: { tipo: 'tocha', maximo: s.tocha },
  puzzle: { tipo: 'busca', ordenado: s.ordenado, seed: s.seed, saida: 'D' },
  falaEntrada: `${s.id}_entrada` as ChaveFala,
  dica: `${s.id}_dica` as ChaveFala,
  concedeItem: s.id === MASMORRA_1.salaDaLanterna ? 'lanterna' : undefined,
}));
