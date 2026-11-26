import { MASMORRA_4 } from '../config';
import { type ChaveFala, TEXTOS } from '../data/dialogos';
import { type Item, mochila01Otima, valorTotal } from '../logic/guloso';
import type { DefinicaoSala } from './tipos';

/**
 * Loja do Mercado: o objeto do puzzle (T balcão do troco, K baú da mochila) e,
 * na primeira sala, o Mercador (G).
 *
 *   ##########
 *   #........#
 *   #..T..G..#
 *   V..P.....D
 *   #........#
 *   ##########
 */
export function lojaMapa(objeto: 'balcao' | 'mochila', comMercador: boolean): string[] {
  const simbolo = objeto === 'balcao' ? 'T' : 'K';
  return [
    '##########',
    '#........#',
    `#..${simbolo}..${comMercador ? 'G' : '.'}..#`,
    'V..P.....D',
    '#........#',
    '##########',
  ];
}

/** Itens da config ([peso, valor]) como objetos. */
export function itensDaSala(itens: readonly (readonly [number, number])[]): Item[] {
  return itens.map(([peso, valor]) => ({ peso, valor }));
}

/** Valor exigido pela porta: o número da tabela, ou o ótimo da PD quando a tabela diz 'otimo'. */
export function valorExigido(itens: readonly Item[], capacidade: number, exige: number | 'otimo'): number {
  return exige === 'otimo' ? valorTotal(itens, mochila01Otima(itens, capacidade)) : exige;
}

const salas = MASMORRA_4.salas;

/** As cinco salas do Mercado do Mercador Guloso, encadeadas: vila → 4.1 → … → 4.5 → vila. */
export const masmorra4: readonly DefinicaoSala[] = salas.map((s, i): DefinicaoSala => {
  const comum = {
    id: s.id,
    nome: TEXTOS.salas[s.id],
    legenda: {
      '#': 'parede',
      '.': 'chao',
      P: 'spawn',
      T: 'balcao',
      K: 'mochila',
      G: 'mercador',
      V: 'porta',
      D: 'porta',
    },
    destinos: { V: i === 0 ? 'vila' : salas[i - 1].id, D: i === salas.length - 1 ? 'vila' : salas[i + 1].id },
    falaEntrada: `${s.id}_entrada` as ChaveFala,
    dica: `${s.id}_dica` as ChaveFala,
  } as const;
  if (s.tipo === 'troco') {
    return {
      ...comum,
      mapa: lojaMapa('balcao', s.mercador),
      ...(s.mercador
        ? { falas: { G: 'mercador' }, concedeAoFalar: { G: { item: 'bussola', falaDepois: 'mercador_de_novo' } } }
        : {}),
      puzzle: { tipo: 'troco', moedas: s.moedas, valor: s.troco, saida: 'D' },
    };
  }
  const itens = itensDaSala(s.itens);
  return {
    ...comum,
    mapa: lojaMapa('mochila', false),
    puzzle: {
      tipo: 'mochila',
      itens,
      capacidade: s.capacidade,
      fracionaria: s.fracionaria,
      exigido: valorExigido(itens, s.capacidade, s.exige),
      saida: 'D',
    },
  };
});
