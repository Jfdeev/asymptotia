import type { Mecanismo, TipoEngrenagem } from './lacos';

/** Um lugar onde uma engrenagem pode ficar: encaixe do mecanismo ou pedestal de estoque. */
export type Vaga =
  | { readonly tipo: 'encaixe'; readonly coluna: number; readonly nivel: number }
  | { readonly tipo: 'pedestal'; readonly indice: number };

interface Conteudo {
  engrenagem: TipoEngrenagem | null;
  readonly travado: boolean;
}

/**
 * Estado da oficina do Relojoeiro: encaixes do mecanismo (colunas × níveis), pedestais
 * com as engrenagens disponíveis e a engrenagem que o herói carrega (no máximo uma).
 * Uma única regra por interação: pegar, colocar, trocar ou nada (vaga travada).
 */
export class Oficina {
  private readonly encaixes: Conteudo[][];
  private readonly pedestais: Conteudo[];
  private carregada: TipoEngrenagem | null = null;

  /**
   * @param travada engrenagens da coluna A já montadas e travadas (sala 3.5); a coluna inteira fica travada.
   */
  constructor(
    readonly colunas: number,
    readonly niveis: number,
    estoque: readonly TipoEngrenagem[],
    travada?: readonly TipoEngrenagem[],
  ) {
    if (!Number.isInteger(colunas) || colunas < 1 || !Number.isInteger(niveis) || niveis < 1) {
      throw new RangeError(`grade inválida: ${colunas}×${niveis}`);
    }
    if (travada && travada.length > niveis) throw new RangeError('a coluna travada não cabe na grade');
    this.encaixes = Array.from({ length: colunas }, (_, c) =>
      Array.from({ length: niveis }, (_, n) => ({
        engrenagem: c === 0 && travada ? (travada[n] ?? null) : null,
        travado: c === 0 && travada !== undefined,
      })),
    );
    this.pedestais = estoque.map((engrenagem) => ({ engrenagem, travado: false }));
  }

  /** Engrenagem nas mãos do herói. */
  get mao(): TipoEngrenagem | null {
    return this.carregada;
  }

  get quantidadePedestais(): number {
    return this.pedestais.length;
  }

  conteudo(vaga: Vaga): TipoEngrenagem | null {
    return this.celula(vaga).engrenagem;
  }

  travada(vaga: Vaga): boolean {
    return this.celula(vaga).travado;
  }

  /**
   * Interage com uma vaga: mão vazia pega; vaga vazia recebe; ambas cheias trocam.
   * Devolve false quando nada muda (vaga travada, ou mão e vaga vazias).
   */
  usar(vaga: Vaga): boolean {
    const c = this.celula(vaga);
    if (c.travado || (c.engrenagem === null && this.carregada === null)) return false;
    [c.engrenagem, this.carregada] = [this.carregada, c.engrenagem];
    return true;
  }

  /** Mecanismo montado: cada coluna lista as engrenagens de cima (laço externo) para baixo, sem os buracos. */
  mecanismo(): Mecanismo {
    return this.encaixes.map((coluna) =>
      coluna.map((c) => c.engrenagem).filter((e): e is TipoEngrenagem => e !== null),
    );
  }

  private celula(vaga: Vaga): Conteudo {
    const c =
      vaga.tipo === 'encaixe' ? this.encaixes[vaga.coluna]?.[vaga.nivel] : this.pedestais[vaga.indice];
    if (!c) throw new RangeError(`vaga inexistente: ${JSON.stringify(vaga)}`);
    return c;
  }
}
