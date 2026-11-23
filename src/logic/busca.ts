import type { Rng } from './aleatorio';

/**
 * Busca com adversário — Masmorra 1.
 *
 * Os baús são numerados de 1 a n. A chave NÃO tem posição fixa: um adversário
 * (o "Espírito Travesso") a move sempre para o lado com mais candidatos, de forma
 * consistente com as runas já mostradas. Assim o jogador sempre enfrenta o pior caso.
 *
 * Esse é o argumento do adversário para o limite inferior da busca por comparação:
 * cada abertura, no melhor dos casos, divide os candidatos ao meio, então qualquer
 * estratégia precisa de pelo menos ⌊log₂ n⌋ + 1 aberturas — Θ(log n).
 */

/** Runa mostrada num baú vazio: a chave está num baú de número maior (▲) ou menor (▼). */
export type Runa = 'maior' | 'menor';

export type ResultadoAbertura = { readonly tipo: 'achou' } | { readonly tipo: 'vazio'; readonly runa: Runa | null };

/** Interface comum às salas de busca (ordenada ou desordenada). */
export interface Busca {
  readonly n: number;
  /** Baús abertos, na ordem em que foram abertos. */
  readonly aberturas: readonly number[];
  readonly achou: boolean;
  /** Quantos baús ainda podem conter a chave. */
  readonly candidatos: number;
  abrir(i: number): ResultadoAbertura;
}

/** Pior caso da busca binária: ⌊log₂ n⌋ + 1 aberturas (n ≥ 1). */
export function piorCasoBinaria(n: number): number {
  validarN(n);
  // 32 - clz32(n) = número de bits de n = ⌊log₂ n⌋ + 1, sem erro de ponto flutuante.
  return 32 - Math.clz32(n);
}

/** Meio do intervalo [lo, hi]: o baú que a Lanterna Binária ilumina. */
export function meioDoIntervalo(lo: number, hi: number): number {
  return Math.floor((lo + hi) / 2);
}

/**
 * true se o jogador abriu os baús em sequência, um ao lado do outro, sempre na
 * mesma direção (busca linear). Precisa de pelo menos 2 aberturas para concluir.
 */
export function foiLinear(aberturas: readonly number[]): boolean {
  if (aberturas.length < 2) return false;
  const passo = aberturas[1] - aberturas[0];
  if (passo !== 1 && passo !== -1) return false;
  return aberturas.every((a, i) => i === 0 || a - aberturas[i - 1] === passo);
}

/** Busca em baús ordenados com o adversário. */
export class BuscaAdversaria implements Busca {
  private lo = 1;
  private hi: number;
  private readonly abertos: number[] = [];
  private encontrada = false;
  private inuteis = 0;

  constructor(
    readonly n: number,
    private readonly rng: Rng,
  ) {
    validarN(n);
    this.hi = n;
  }

  get aberturas(): readonly number[] {
    return this.abertos;
  }

  get achou(): boolean {
    return this.encontrada;
  }

  get candidatos(): number {
    return this.hi - this.lo + 1;
  }

  /** Intervalo [lo, hi] de baús que ainda podem conter a chave. */
  get intervalo(): { readonly lo: number; readonly hi: number } {
    return { lo: this.lo, hi: this.hi };
  }

  /** Aberturas de baús que as runas já tinham descartado. */
  get desperdicadas(): number {
    return this.inuteis;
  }

  abrir(i: number): ResultadoAbertura {
    validarAbertura(this, i);
    this.abertos.push(i);

    // Baú fora do intervalo: já se sabia que estava vazio — abertura desperdiçada.
    if (i < this.lo || i > this.hi) {
      this.inuteis++;
      return { tipo: 'vazio', runa: i < this.lo ? 'maior' : 'menor' };
    }

    if (this.lo === this.hi) {
      this.encontrada = true;
      return { tipo: 'achou' };
    }

    // O adversário esconde a chave no lado com mais candidatos.
    const esquerda = i - this.lo;
    const direita = this.hi - i;
    const ficaADireita = direita > esquerda || (direita === esquerda && this.rng() < 0.5);
    if (ficaADireita) {
      this.lo = i + 1;
      return { tipo: 'vazio', runa: 'maior' };
    }
    this.hi = i - 1;
    return { tipo: 'vazio', runa: 'menor' };
  }
}

/**
 * Busca em baús desordenados (Sala do Caos): as runas não dizem nada útil, e o
 * adversário deixa a chave sempre no último baú fechado. Sem ordem, não há como
 * descartar metade dos candidatos: o pior caso é abrir todos os n.
 */
export class BuscaCaos implements Busca {
  private readonly fechados: Set<number>;
  private readonly abertos: number[] = [];
  private encontrada = false;

  constructor(readonly n: number) {
    validarN(n);
    this.fechados = new Set(Array.from({ length: n }, (_, k) => k + 1));
  }

  get aberturas(): readonly number[] {
    return this.abertos;
  }

  get achou(): boolean {
    return this.encontrada;
  }

  get candidatos(): number {
    return this.fechados.size;
  }

  abrir(i: number): ResultadoAbertura {
    validarAbertura(this, i);
    this.abertos.push(i);
    if (this.fechados.size === 1) {
      this.encontrada = true;
      return { tipo: 'achou' };
    }
    this.fechados.delete(i);
    return { tipo: 'vazio', runa: null };
  }
}

function validarN(n: number): void {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError(`n deve ser inteiro ≥ 1; recebido ${n}`);
  }
}

function validarAbertura(busca: Busca, i: number): void {
  if (busca.achou) throw new Error('A chave já foi encontrada');
  if (!Number.isInteger(i) || i < 1 || i > busca.n) {
    throw new RangeError(`Baú ${i} fora de 1..${busca.n}`);
  }
  if (busca.aberturas.includes(i)) throw new Error(`Baú ${i} já foi aberto`);
}
