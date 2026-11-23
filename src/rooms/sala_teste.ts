import { SALA_TESTE } from '../config';
import { TEXTOS } from '../data/dialogos';
import type { DefinicaoSala } from './tipos';

/** Sala de treino do M0: baús que gastam tocha e uma porta de volta à vila. */
export const sala_teste: DefinicaoSala = {
  id: 'sala_teste',
  nome: TEXTOS.salas.sala_teste,
  mapa: [
    '################',
    '#..............#',
    '#.C..C....C..C.#',
    '#..............#',
    'V......P.....t.#',
    '#..............#',
    '#..............#',
    '################',
  ],
  legenda: {
    '#': 'parede',
    '.': 'chao',
    P: 'spawn',
    C: 'bau',
    t: 'placa',
    V: 'porta',
  },
  destinos: { V: 'vila' },
  falas: { t: 'sala_teste_placa' },
  recurso: { tipo: 'tocha', maximo: SALA_TESTE.tocha },
};
