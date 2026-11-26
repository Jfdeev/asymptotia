import { TRONO } from '../config';
import type { DefinicaoSala } from '../rooms/tipos';
import { concederItem, type Item, type Progresso } from './progresso';

/** Um destino do menu de salas: uma sala e, no Trono, a fase (0, 1 ou 2). */
export interface DestinoDemo {
  readonly salaId: string;
  readonly fase?: number;
}

/** Destinos do menu, na ordem do jogo: cada sala e, no Trono, cada fase. */
export function destinosDemo(salas: readonly DefinicaoSala[]): DestinoDemo[] {
  return salas.flatMap((s) =>
    s.id === TRONO.id ? TRONO.fases.map((_, fase) => ({ salaId: s.id, fase })) : [{ salaId: s.id }],
  );
}

/** Itens que o jogador já teria ao chegar à sala: os concedidos pelas salas e NPCs anteriores a ela. */
export function itensAte(salas: readonly DefinicaoSala[], salaId: string): Item[] {
  const indice = salas.findIndex((s) => s.id === salaId);
  if (indice < 0) throw new RangeError(`sala desconhecida: ${salaId}`);
  return salas.slice(0, indice).flatMap((s) => [
    ...(s.concedeItem ? [s.concedeItem] : []),
    ...Object.values(s.concedeAoFalar ?? {}).map((c) => c.item),
  ]);
}

/** Progresso com os itens necessários para demonstrar a sala (não marca salas como concluídas). */
export function progressoParaDemo(p: Progresso, salas: readonly DefinicaoSala[], salaId: string): Progresso {
  return itensAte(salas, salaId).reduce(concederItem, p);
}
