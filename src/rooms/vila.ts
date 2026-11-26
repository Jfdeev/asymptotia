import { MASMORRA_2, MASMORRA_3, MASMORRA_4, TRONO } from '../config';
import { TEXTOS } from '../data/dialogos';
import type { DefinicaoSala } from './tipos';

/** Hub: casa do Sábio, placas de tutorial, um baú comum e as portas das masmorras (abertas em sequência). */
export const vila: DefinicaoSala = {
  id: 'vila',
  nome: TEXTOS.salas.vila,
  mapa: [
    '################################',
    '#..............................#',
    '#..#######.....................1',
    '#..#.....#.....................#',
    '#..#..S..#.........k...........#',
    '#..#.....#.....................2',
    '#..###.###.....................#',
    '#..............................#',
    '#....P..m.....i...C............3',
    '#..............................#',
    '#..............................#',
    '5..............................4',
    '#..............................#',
    '################################',
  ],
  legenda: {
    '#': 'parede',
    '.': 'chao',
    P: 'spawn',
    S: 'npc',
    m: 'placa',
    i: 'placa',
    k: 'placa',
    C: 'bau',
    '1': 'porta',
    '2': 'porta',
    '3': 'porta',
    '4': 'porta',
    '5': 'porta',
  },
  // As portas a leste, de cima para baixo, levam às masmorras na ordem em que abrem.
  destinos: { '1': 'm1_s1', '2': 'm2_s1', '3': 'm3_s1', '4': 'm4_s1', '5': TRONO.id },
  trancas: { '2': MASMORRA_2.requisito, '3': MASMORRA_3.requisito, '4': MASMORRA_4.requisito, '5': TRONO.requisito },
  selos: { '1': MASMORRA_2.requisito, '2': MASMORRA_3.requisito, '3': MASMORRA_4.requisito, '4': 'm4_s5', '5': TRONO.id },
  falas: {
    S: 'sabio_intro',
    m: 'placa_movimento',
    i: 'placa_interacao',
    k: 'placa_teclas',
    C: 'bau_tutorial',
  },
};
