import { embaralhar, type Rng } from './aleatorio';

/**
 * Masmorra 2 — Templo dos Pilares: o MODELO DE COMPARAÇÃO.
 *
 * O jogador (como um algoritmo de ordenação) não vê os pesos: só descobre algo
 * comparando dois pilares, e cada comparação custa 1 de energia. Trocar vizinhos
 * é grátis. É exatamente o modelo em que se prova que ordenar exige Ω(n log n)
 * comparações no pior caso.
 */

/** Pilar da fileira: identidade fixa (vira a letra mostrada) e peso oculto. */
export interface Pilar {
  readonly id: number;
  readonly peso: number;
}

/** Trecho [inicio, fim) da fileira separado pela Espada Divisora. */
export interface Segmento {
  readonly inicio: number;
  readonly fim: number;
}

export type Lado = 'esquerda' | 'direita';

/** Fusão em andamento (Altar da Fusão): o `merge` do Merge Sort feito à mão. */
export interface EstadoFusao {
  readonly esquerda: readonly Pilar[];
  readonly direita: readonly Pilar[];
  readonly resultado: readonly Pilar[];
}

export type ResultadoConfirmacao = { readonly ordenado: true } | { readonly ordenado: false; readonly indice: number };

// ---------------------------------------------------------------------------
// Contas da tabela 7.2
// ---------------------------------------------------------------------------

/** Pior caso de Bubble/Insertion Sort: comparar todos os pares, n(n−1)/2. */
export function piorCasoQuadratico(n: number): number {
  return (n * (n - 1)) / 2;
}

/** ⌈log₂ n⌉ para n ≥ 1, com inteiros (sem erro de ponto flutuante). */
export function tetoLog2(n: number): number {
  let k = 0;
  while (2 ** k < n) k++;
  return k;
}

/** Pior caso do Merge Sort: n⌈log₂ n⌉ − 2^⌈log₂ n⌉ + 1 (16 → 49). */
export function piorCasoMergeSort(n: number): number {
  const k = tetoLog2(n);
  return n * k - 2 ** k + 1;
}

/** Fundir segmentos ordenados de tamanhos a e b custa no máximo a + b − 1 comparações. */
export function limiteFusao(a: number, b: number): number {
  return a + b - 1;
}

/** Pares (i < j) com v[i] > v[j]. Cada um exige uma troca de vizinhos para ser desfeito. */
export function contarInversoes(valores: readonly number[]): number {
  let inversoes = 0;
  for (let i = 0; i < valores.length; i++) {
    for (let j = i + 1; j < valores.length; j++) {
      if (valores[i] > valores[j]) inversoes++;
    }
  }
  return inversoes;
}

/** Índice i do primeiro par vizinho fora de ordem (v[i] > v[i+1]), ou null se está em ordem crescente. */
export function primeiroParForaDeOrdem(valores: readonly number[]): number | null {
  for (let i = 0; i + 1 < valores.length; i++) {
    if (valores[i] > valores[i + 1]) return i;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Entradas das salas (sempre com seed)
// ---------------------------------------------------------------------------

/** Pesos 1..n embaralhados; nunca devolve a fileira já ordenada (para n ≥ 2). */
export function permutacaoDesordenada(n: number, rng: Rng): number[] {
  const pesos = embaralhar(crescente(n), rng);
  if (n >= 2 && primeiroParForaDeOrdem(pesos) === null) {
    [pesos[0], pesos[1]] = [pesos[1], pesos[0]];
  }
  return pesos;
}

/**
 * Pesos 1..n embaralhados com pelo menos `minimo` inversões (amostragem por rejeição).
 * Com n = 16 e mínimo 80, cerca de 4% das permutações servem; o limite de tentativas
 * só existe para um mínimo impossível não travar o jogo.
 */
export function permutacaoComInversoes(n: number, minimo: number, rng: Rng, tentativas = 10_000): number[] {
  if (minimo > piorCasoQuadratico(n)) {
    throw new RangeError(`${n} pilares têm no máximo ${piorCasoQuadratico(n)} inversões; pedido ${minimo}`);
  }
  for (let t = 0; t < tentativas; t++) {
    const pesos = embaralhar(crescente(n), rng);
    if (contarInversoes(pesos) >= minimo) return pesos;
  }
  throw new Error(`nenhuma permutação com ${minimo} inversões em ${tentativas} tentativas`);
}

export function crescente(n: number): number[] {
  return Array.from({ length: n }, (_, i) => i + 1);
}

// ---------------------------------------------------------------------------
// A fileira de pilares
// ---------------------------------------------------------------------------

/**
 * Fileira de pilares velados no modelo de comparação.
 * Guarda a ordem atual, os segmentos criados pela Espada, o contador de comparações
 * e as relações já observadas (por identidade do pilar, não por posição: trocas não
 * apagam o que o jogador já sabe).
 */
export class Fileira {
  private pilares: Pilar[];
  /** Início de cada segmento, em ordem crescente; sempre começa com 0. */
  private inicios: number[] = [0];
  private contador = 0;
  /** Relações observadas, como "idLeve<idPesado". */
  private readonly relacoes = new Set<string>();
  private fusao: { inicio: number; fim: number; esquerda: Pilar[]; direita: Pilar[]; resultado: Pilar[] } | null =
    null;

  constructor(pesos: readonly number[]) {
    if (pesos.length === 0) throw new RangeError('a fileira precisa de pelo menos um pilar');
    if (new Set(pesos).size !== pesos.length) throw new RangeError('os pesos devem ser distintos');
    this.pilares = pesos.map((peso, id) => ({ id, peso }));
  }

  get n(): number {
    return this.pilares.length;
  }

  /** Comparações feitas até agora (energia gasta). */
  get comparacoes(): number {
    return this.contador;
  }

  /** Pilares na ordem atual (os pesos só devem ser mostrados ao confirmar). */
  get ordem(): readonly Pilar[] {
    return this.pilares;
  }

  get pesos(): number[] {
    return this.pilares.map((p) => p.peso);
  }

  get segmentos(): Segmento[] {
    return this.inicios.map((inicio, k) => ({ inicio, fim: this.inicios[k + 1] ?? this.n }));
  }

  get fusaoAtual(): EstadoFusao | null {
    return this.fusao;
  }

  /** Índice do segmento que contém a posição i. */
  segmentoDe(i: number): number {
    this.validarPosicao(i);
    let k = 0;
    while (k + 1 < this.inicios.length && this.inicios[k + 1] <= i) k++;
    return k;
  }

  /** Balança: compara os pilares nas posições i e j e devolve a posição do mais pesado. Custa 1. */
  comparar(i: number, j: number): number {
    this.exigirSemFusao();
    this.validarPosicao(i);
    this.validarPosicao(j);
    if (i === j) throw new RangeError('compare dois pilares diferentes');
    const [a, b] = [this.pilares[i], this.pilares[j]];
    this.registrar(a, b);
    return a.peso > b.peso ? i : j;
  }

  /** Troca os vizinhos i e i+1 (grátis). Só dentro de um mesmo segmento. */
  trocar(i: number): void {
    this.exigirSemFusao();
    this.validarPosicao(i);
    this.validarPosicao(i + 1);
    if (this.segmentoDe(i) !== this.segmentoDe(i + 1)) {
      throw new RangeError('não dá para trocar pilares de segmentos diferentes');
    }
    [this.pilares[i], this.pilares[i + 1]] = [this.pilares[i + 1], this.pilares[i]];
  }

  /**
   * Espada Divisora: parte ao meio o segmento que contém a posição i
   * (a metade esquerda fica com o pilar a mais). Devolve false se o segmento tem 1 pilar.
   */
  dividir(i: number): boolean {
    this.exigirSemFusao();
    const { inicio, fim } = this.segmentos[this.segmentoDe(i)];
    if (fim - inicio < 2) return false;
    const meio = inicio + Math.ceil((fim - inicio) / 2);
    this.inicios.splice(this.segmentoDe(i) + 1, 0, meio);
    return true;
  }

  /** Altar da Fusão: começa a fundir os segmentos k e k+1. */
  iniciarFusao(k: number): void {
    this.exigirSemFusao();
    const segs = this.segmentos;
    if (!Number.isInteger(k) || k < 0 || k + 1 >= segs.length) {
      throw new RangeError(`não há segmentos ${k} e ${k + 1} para fundir`);
    }
    const { inicio } = segs[k];
    const { inicio: meio, fim } = segs[k + 1];
    this.fusao = {
      inicio,
      fim,
      esquerda: this.pilares.slice(inicio, meio),
      direita: this.pilares.slice(meio, fim),
      resultado: [],
    };
  }

  /** Compara as frentes dos dois segmentos (custa 1) e devolve o lado do pilar mais leve. */
  compararFrentes(): Lado {
    const f = this.exigirFusao();
    const [a, b] = [f.esquerda[0], f.direita[0]];
    this.registrar(a, b);
    return a.peso < b.peso ? 'esquerda' : 'direita';
  }

  /**
   * Põe a frente do lado escolhido no resultado. Quando um lado esvazia, o resto do outro
   * entra de graça (já está em ordem) — por isso fundir a + b custa no máximo a + b − 1.
   */
  escolher(lado: Lado): void {
    const f = this.exigirFusao();
    f.resultado.push((lado === 'esquerda' ? f.esquerda : f.direita).shift()!);
    if (f.esquerda.length > 0 && f.direita.length > 0) return;

    const resultado = [...f.resultado, ...f.esquerda, ...f.direita];
    this.pilares.splice(f.inicio, f.fim - f.inicio, ...resultado);
    this.inicios = this.inicios.filter((x) => x <= f.inicio || x >= f.fim);
    this.fusao = null;
  }

  /** O jogador comparou diretamente cada par vizinho e viu que estão em ordem crescente? */
  provouOrdem(): boolean {
    return this.pilares.every((p, i) => i === 0 || this.relacoes.has(chave(this.pilares[i - 1], p)));
  }

  /** Revela os pesos: a fileira está em ordem crescente? Senão, aponta o primeiro par fora de ordem. */
  confirmar(): ResultadoConfirmacao {
    this.exigirSemFusao();
    const indice = primeiroParForaDeOrdem(this.pesos);
    return indice === null ? { ordenado: true } : { ordenado: false, indice };
  }

  private registrar(a: Pilar, b: Pilar): void {
    this.contador++;
    const [leve, pesado] = a.peso < b.peso ? [a, b] : [b, a];
    this.relacoes.add(chave(leve, pesado));
  }

  private validarPosicao(i: number): void {
    if (!Number.isInteger(i) || i < 0 || i >= this.n) throw new RangeError(`posição ${i} fora da fileira`);
  }

  private exigirSemFusao(): void {
    if (this.fusao) throw new Error('há uma fusão em andamento');
  }

  private exigirFusao(): NonNullable<Fileira['fusao']> {
    if (!this.fusao) throw new Error('nenhuma fusão em andamento');
    return this.fusao;
  }
}

function chave(leve: Pilar, pesado: Pilar): string {
  return `${leve.id}<${pesado.id}`;
}

// ---------------------------------------------------------------------------
// Regras de encerramento da sala
// ---------------------------------------------------------------------------

/**
 * O que acontece quando o jogador confirma a ordenação.
 * Energia zerada NÃO é falha por si só: na 2.2 e na 2.4 a solução esperada gasta tudo.
 * - Sala Serena sem a prova completa: aviso se ainda há energia; falha se não há como completá-la.
 * - Senão os pesos são revelados: conclui se estão em ordem; falha apontando o primeiro par errado.
 */
export type DesfechoConfirmacao =
  | { readonly tipo: 'concluir' }
  | { readonly tipo: 'falhaOrdem'; readonly indice: number }
  | { readonly tipo: 'falhaSemProva' }
  | { readonly tipo: 'avisoSemProva' };

export function desfechoAoConfirmar(f: Fileira, exigeProva: boolean, energiaVazia: boolean): DesfechoConfirmacao {
  if (exigeProva && !f.provouOrdem()) {
    return energiaVazia ? { tipo: 'falhaSemProva' } : { tipo: 'avisoSemProva' };
  }
  const resultado = f.confirmar();
  return resultado.ordenado ? { tipo: 'concluir' } : { tipo: 'falhaOrdem', indice: resultado.indice };
}

/** Sala Serena sem energia e sem a prova completa: não há mais como confirmar, a sala falha já. */
export function provaImpossivel(f: Fileira, exigeProva: boolean, energiaVazia: boolean): boolean {
  return exigeProva && energiaVazia && !f.provouOrdem();
}

// ---------------------------------------------------------------------------
// Estratégias executadas no próprio modelo (provam a calibragem das salas)
// ---------------------------------------------------------------------------

/** Insertion Sort: cada pilar afunda trocando com o vizinho enquanto for mais leve. */
export function ordenarPorInsercao(f: Fileira): void {
  for (let i = 1; i < f.n; i++) {
    for (let j = i; j > 0 && f.comparar(j - 1, j) === j - 1; j--) {
      f.trocar(j - 1);
    }
  }
}

/** Merge Sort com as ferramentas do jogo: Espada Divisora até tamanho 1, depois fusões. */
export function ordenarPorMergeSort(f: Fileira): void {
  ordenarSegmento(f, 0);
}

function ordenarSegmento(f: Fileira, inicio: number): void {
  if (!f.dividir(inicio)) return;
  const k = f.segmentoDe(inicio);
  const meio = f.segmentos[k + 1].inicio;
  ordenarSegmento(f, inicio);
  ordenarSegmento(f, meio);
  fundirSegmento(f, f.segmentoDe(inicio));
}

/** Funde os segmentos k e k+1 sempre escolhendo a frente mais leve. */
export function fundirSegmento(f: Fileira, k: number): void {
  f.iniciarFusao(k);
  while (f.fusaoAtual) f.escolher(f.compararFrentes());
}

/** Melhor caso: uma passada comparando vizinhos prova que a fileira já está em ordem (n − 1). */
export function passadaUnica(f: Fileira): void {
  for (let i = 0; i + 1 < f.n; i++) f.comparar(i, i + 1);
}
