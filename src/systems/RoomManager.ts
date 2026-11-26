import { masmorra1 } from '../rooms/masmorra1';
import { masmorra2 } from '../rooms/masmorra2';
import { masmorra3 } from '../rooms/masmorra3';
import { masmorra4 } from '../rooms/masmorra4';
import { trono } from '../rooms/trono';
import type { DefinicaoSala } from '../rooms/tipos';
import { vila } from '../rooms/vila';

/** Registro de todas as salas do jogo, indexadas pelo id. */
const SALAS: Readonly<Record<string, DefinicaoSala>> = Object.fromEntries(
  [vila, ...masmorra1, ...masmorra2, ...masmorra3, ...masmorra4, trono].map((sala) => [sala.id, sala]),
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
