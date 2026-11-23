import { sala_teste } from '../rooms/sala_teste';
import type { DefinicaoSala } from '../rooms/tipos';
import { vila } from '../rooms/vila';

/** Registro de todas as salas do jogo, indexadas pelo id. */
const SALAS: Readonly<Record<string, DefinicaoSala>> = Object.fromEntries(
  [vila, sala_teste].map((sala) => [sala.id, sala]),
);

export const SALA_INICIAL = vila.id;

export function obterSala(id: string): DefinicaoSala {
  const sala = SALAS[id];
  if (sala === undefined) {
    throw new Error(`Sala desconhecida: '${id}'`);
  }
  return sala;
}

export function existeSala(id: string): boolean {
  return id in SALAS;
}

export function todasAsSalas(): readonly DefinicaoSala[] {
  return Object.values(SALAS);
}
