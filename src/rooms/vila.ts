import { TEXTOS } from '../data/dialogos';
import type { DefinicaoSala } from './tipos';

/** Hub: casa do Sábio, placas de tutorial, um baú comum e a porta para a sala de treino. */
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
    '#..............................#',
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
  },
  destinos: { '1': 'sala_teste' },
  falas: {
    S: 'sabio_intro',
    m: 'placa_movimento',
    i: 'placa_interacao',
    k: 'placa_teclas',
    C: 'bau_tutorial',
  },
};
