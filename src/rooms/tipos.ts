import type { ChaveFala } from '../data/dialogos';

export type TipoTile = 'parede' | 'chao';
export type TipoEntidade = 'bau' | 'porta' | 'npc' | 'placa';
/** O que um caractere do mapa ASCII pode significar. */
export type Simbolo = TipoTile | TipoEntidade | 'spawn';

export type TipoRecurso = 'tocha';

export interface Celula {
  readonly col: number;
  readonly lin: number;
}

/** Sala descrita como dados: grade ASCII + legenda + ligações. */
export interface DefinicaoSala {
  readonly id: string;
  readonly nome: string;
  readonly mapa: readonly string[];
  readonly legenda: Readonly<Record<string, Simbolo>>;
  /** Para cada caractere de porta, o id da sala de destino. */
  readonly destinos?: Readonly<Record<string, string>>;
  /** Para cada caractere de NPC, placa ou baú, a fala exibida ao interagir. */
  readonly falas?: Readonly<Record<string, ChaveFala>>;
  /** Recurso limitado da sala (ausente na vila). */
  readonly recurso?: { readonly tipo: TipoRecurso; readonly maximo: number };
}

export interface Entidade extends Celula {
  readonly tipo: TipoEntidade;
  readonly simbolo: string;
  readonly destino?: string;
  readonly fala?: ChaveFala;
}

/** Resultado do parse: grade de tiles + entidades posicionadas. */
export interface SalaCarregada {
  readonly id: string;
  readonly largura: number;
  readonly altura: number;
  /** tiles[lin][col]; células com entidade ou spawn são chão. */
  readonly tiles: readonly (readonly TipoTile[])[];
  readonly spawn: Celula;
  readonly entidades: readonly Entidade[];
}
