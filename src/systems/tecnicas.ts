import { TECNICAS, type TecnicaId } from '../data/dialogos';
import type { Progresso } from './progresso';

/**
 * Técnicas que cada sala ensina; a primeira é a que a tecla H abre na sala.
 * Uma técnica fica liberada no Grimório quando o jogador está numa sala que a usa ou já venceu uma.
 */
export const TECNICAS_POR_SALA: Readonly<Record<string, readonly TecnicaId[]>> = {
  m1_s1: ['busca_linear', 'busca_binaria'],
  m1_s2: ['busca_binaria', 'busca_linear'],
  m1_s3: ['busca_binaria'],
  m1_s4: ['busca_linear', 'busca_binaria'],
  m2_s1: ['insertion_sort'],
  m2_s2: ['insertion_sort'],
  m2_s3: ['merge_sort', 'insertion_sort'],
  m2_s4: ['passada_unica', 'merge_sort'],
  m3_s1: ['lacos'],
  m3_s2: ['lacos'],
  m3_s3: ['lacos'],
  m3_s4: ['lacos'],
  m3_s5: ['lacos'],
  m3_s6: ['prever_lacos', 'lacos'],
  m4_s1: ['troco_guloso'],
  m4_s2: ['troco_pd', 'troco_guloso'],
  m4_s3: ['mochila_fracionaria'],
  m4_s4: ['mochila_01', 'mochila_fracionaria'],
  m4_s5: ['mochila_01'],
  trono: ['rota_planejada', 'vizinho_proximo'],
};

/** Ordem das técnicas no Grimório: a mesma em que o jogo as apresenta. */
export const ORDEM_TECNICAS = Object.keys(TECNICAS) as TecnicaId[];

export function tecnicasDaSala(salaId: string): readonly TecnicaId[] {
  return TECNICAS_POR_SALA[salaId] ?? [];
}

/** Técnicas liberadas: as da sala atual e as de todas as salas já vencidas, na ordem do Grimório. */
export function tecnicasLiberadas(p: Progresso): TecnicaId[] {
  const vistas = new Set([p.salaAtual, ...p.salasConcluidas].flatMap(tecnicasDaSala));
  return ORDEM_TECNICAS.filter((t) => vistas.has(t));
}
