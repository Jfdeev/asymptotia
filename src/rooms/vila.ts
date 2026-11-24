import { MASMORRA_2 } from '../config';
import { TEXTOS } from '../data/dialogos';
import type { DefinicaoSala } from './tipos';

/** Hub: casa do Sábio, placas de tutorial, um baú comum e as portas das masmorras (abertas em sequência). */
export const vila: DefinicaoSala = {
  id: 'vila',
  nome: TEXTOS.salas.vila,
  mapa: [
    '################################',
    '#..............................#',
    '#..#######.....................#',
    '#..#.....#.....................#',
    '#..#..S..#.........k...........#',
    '#..#.....#.....................#',
    '#..###.###.....................#',
    '#..............................#',
    '#....P..m.....i...C............1',
    '#..............................#',
    '#..............................#',
    '#..............................2',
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
  },
  destinos: { '1': 'm1_s1', '2': 'm2_s1' },
  trancas: { '2': MASMORRA_2.requisito },
  selos: { '1': MASMORRA_2.requisito, '2': 'm2_s4' },
  falas: {
    S: 'sabio_intro',
    m: 'placa_movimento',
    i: 'placa_interacao',
    k: 'placa_teclas',
    C: 'bau_tutorial',
  },
};
