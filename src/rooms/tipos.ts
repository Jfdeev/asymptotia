import type { ChaveFala } from '../data/dialogos';
import type { Item as ItemDaMochila } from '../logic/guloso';
import type { Exigencia, Mecanismo, TipoEngrenagem } from '../logic/lacos';
import type { Ataque } from '../logic/projeteis';
import type { Ponto } from '../logic/tsp';
import type { Item } from '../systems/progresso';

export type TipoTile = 'parede' | 'chao';
export type TipoEntidade =
  | 'bau'
  | 'porta'
  | 'npc'
  | 'placa'
  | 'pilar'
  | 'balanca'
  | 'fusao'
  | 'encaixe'
  | 'pedestal'
  | 'alavanca'
  | 'mostrador'
  | 'balcao'
  | 'mochila'
  | 'mercador';
/** O que um caractere do mapa ASCII pode significar. */
export type Simbolo = TipoTile | TipoEntidade | 'spawn';

export type TipoRecurso = 'tocha' | 'energia' | 'tentativas';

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
  /** Quebra-cabeça da sala; baús ou pilares do mapa entram no puzzle da esquerda para a direita. */
  readonly puzzle?:
    | PuzzleBusca
    | PuzzleOrdenacao
    | PuzzleLacos
    | PuzzlePrevisao
    | PuzzleTroco
    | PuzzleMochila
    | PuzzleTsp;
  /** NPCs que entregam um item ao fim da primeira conversa; depois dizem `falaDepois`. */
  readonly concedeAoFalar?: Readonly<Record<string, { readonly item: Item; readonly falaDepois: ChaveFala }>>;
  /** Portas que só abrem depois que a sala indicada for concluída (caractere → id da sala). */
  readonly trancas?: Readonly<Record<string, string>>;
  /** Portas que exibem um selo quando a sala indicada (o fim da masmorra) for concluída. */
  readonly selos?: Readonly<Record<string, string>>;
  /** Fala mostrada ao entrar na sala (uma vez por sessão). */
  readonly falaEntrada?: ChaveFala;
  /** Dica oferecida pelo Sábio quando o jogador falha. */
  readonly dica?: ChaveFala;
  /** Zoom da câmera nesta sala (padrão: TILE.escala). */
  readonly zoom?: number;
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

export interface PuzzleOrdenacao {
  readonly tipo: 'ordenacao';
  /** Pesos ocultos dos pilares, da esquerda para a direita. */
  readonly pesos: readonly number[];
  /** Sala Serena: só aceita confirmar depois de comparar cada par vizinho. */
  readonly exigeProva: boolean;
  readonly saida: string;
}

/** Salas 3.1–3.5: montar um mecanismo cuja classe bata com a exigida. */
export interface PuzzleLacos {
  readonly tipo: 'lacos';
  readonly exigencia: Exigencia;
  readonly colunas: number;
  readonly niveis: number;
  /** Engrenagens nos pedestais, da esquerda para a direita. */
  readonly estoque: readonly TipoEngrenagem[];
  /** Coluna A já montada e travada (sala 3.5). */
  readonly travada?: readonly TipoEngrenagem[];
  readonly saida: string;
}

/** Sala 3.6 (Relógio Selado): prever as voltas de um mecanismo oculto, vendo só o pseudocódigo. */
export interface PuzzlePrevisao {
  readonly tipo: 'previsao';
  readonly oculto: Mecanismo;
  readonly n: number;
  readonly saida: string;
}

/** Salas 4.1–4.2: dar o troco com o menor número de moedas. */
export interface PuzzleTroco {
  readonly tipo: 'troco';
  readonly moedas: readonly number[];
  readonly valor: number;
  readonly saida: string;
}

/** Salas 4.3–4.5: encher a mochila sem passar da capacidade, com valor ≥ exigido. */
export interface PuzzleMochila {
  readonly tipo: 'mochila';
  readonly itens: readonly ItemDaMochila[];
  readonly capacidade: number;
  readonly fracionaria: boolean;
  readonly exigido: number;
  readonly saida: string;
}

/** Uma fase do chefe: pontos (0 = trono, em tiles), o orçamento de mana (distância) e os tiros do Rei. */
export interface FaseTsp {
  readonly pontos: readonly Ponto[];
  readonly orcamento: number;
  readonly ataque: Ataque;
}

/** Chefe (caixeiro-viajante): fases na mesma arena. Sem porta de saída: vencer leva ao final. */
export interface PuzzleTsp {
  readonly tipo: 'tsp';
  readonly fases: readonly FaseTsp[];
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
