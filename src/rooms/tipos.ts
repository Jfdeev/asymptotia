import type { ChaveFala } from '../data/dialogos';
import type { Item } from '../systems/progresso';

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
  /** Quebra-cabeça da sala; os baús do mapa são os baús do puzzle, da esquerda para a direita. */
  readonly puzzle?: PuzzleBusca;
  /** Fala mostrada ao entrar na sala (uma vez por sessão). */
  readonly falaEntrada?: ChaveFala;
  /** Dica oferecida pelo Sábio quando o jogador falha. */
  readonly dica?: ChaveFala;
  /** Item ganho ao concluir a sala. */
  readonly concedeItem?: Item;
}

export interface PuzzleBusca {
  readonly tipo: 'busca';
  /** Baús em ordem crescente? Se false, é a Sala do Caos. */
  readonly ordenado: boolean;
  /** Seed do desempate do adversário e do embaralhamento dos números. */
  readonly seed: number;
  /** Caractere da porta que só abre quando a sala é concluída. */
  readonly saida: string;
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
