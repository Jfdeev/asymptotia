import { MASMORRA_3 } from '../config';
import {
  type Classe,
  CONSTANTE,
  comparar,
  iguais,
  LINEAR,
  LOGARITMICA,
  produto,
  soma,
} from './complexidade';
import { tetoLog2 } from './ordenacao';

/**
 * Masmorra 3 — Engrenagens do Relojoeiro: cada engrenagem é um laço.
 *
 * | Engrenagem          | Laço                              | Voltas para n |
 * |---------------------|-----------------------------------|---------------|
 * | Linear (azul)       | for i in 1..n                     | n             |
 * | Dobradora (verde)   | i = 1; while i < n: i *= 2        | ⌈log₂ n⌉      |
 * | Constante (cinza)   | repeat 3                          | 3             |
 *
 * Um mecanismo tem COLUNAS (executadas em sequência → soma) e cada coluna tem
 * NÍVEIS (engrenagens empilhadas = laços aninhados → produto).
 */
export type TipoEngrenagem = 'linear' | 'dobradora' | 'constante';

/** Colunas do mecanismo; cada coluna lista as engrenagens do laço externo para o interno. */
export type Mecanismo = readonly (readonly TipoEngrenagem[])[];

/** Classe de complexidade de um único laço. */
export const CLASSE_DA_ENGRENAGEM: Readonly<Record<TipoEngrenagem, Classe>> = {
  linear: LINEAR,
  dobradora: LOGARITMICA,
  constante: CONSTANTE,
};

/** Quantas vezes o laço gira para a entrada n. */
export function voltasDa(tipo: TipoEngrenagem, n: number): number {
  switch (tipo) {
    case 'linear':
      return n;
    case 'dobradora':
      return tetoLog2(n);
    case 'constante':
      return MASMORRA_3.voltasConstante;
  }
}

/** Voltas de uma coluna: laços aninhados multiplicam. Coluna vazia não gira (0, e não 1). */
export function voltasDaColuna(coluna: readonly TipoEngrenagem[], n: number): number {
  return coluna.length === 0 ? 0 : coluna.reduce((total, tipo) => total * voltasDa(tipo, n), 1);
}

/** Voltas do mecanismo: colunas em sequência somam. */
export function contarVoltas(mecanismo: Mecanismo, n: number): number {
  return mecanismo.reduce((total, coluna) => total + voltasDaColuna(coluna, n), 0);
}

/** Classe de uma coluna (regra do produto), ou null se a coluna está vazia. */
export function classeDaColuna(coluna: readonly TipoEngrenagem[]): Classe | null {
  return coluna.length === 0 ? null : coluna.map((t) => CLASSE_DA_ENGRENAGEM[t]).reduce(produto);
}

/** Classe do mecanismo (regra da soma sobre as colunas), ou null se não há engrenagem nenhuma. */
export function classeDe(mecanismo: Mecanismo): Classe | null {
  const classes = mecanismo.map(classeDaColuna).filter((c): c is Classe => c !== null);
  return classes.length === 0 ? null : classes.reduce(soma);
}

export function engrenagensUsadas(mecanismo: Mecanismo): number {
  return mecanismo.reduce((total, coluna) => total + coluna.length, 0);
}

export function colunasUsadas(mecanismo: Mecanismo): number {
  return mecanismo.filter((coluna) => coluna.length > 0).length;
}

/** Nome da coluna k: A, B, C... */
export function nomeDaColuna(k: number): string {
  return String.fromCharCode('A'.charCodeAt(0) + k);
}

// ---------------------------------------------------------------------------
// Pseudocódigo equivalente (painel ao lado do mecanismo)
// ---------------------------------------------------------------------------

const VARIAVEIS = ['i', 'j', 'k', 'm', 'p'];
const RECUO = '  ';
/** Corpo do laço mais interno: cada execução é uma volta do mecanismo. */
export const VOLTA = 'girar()';

/**
 * Pseudocódigo de uma coluna, gerado da mesma estrutura que conta as voltas.
 * Ex.: [linear, dobradora] →
 *   for i in 1..n:
 *     j = 1
 *     while j < n:
 *       girar()
 *       j *= 2
 */
export function pseudocodigoDaColuna(coluna: readonly TipoEngrenagem[]): string[] {
  return laco(coluna, 0, '');
}

function laco(resto: readonly TipoEngrenagem[], variavel: number, recuo: string): string[] {
  if (resto.length === 0) return [`${recuo}${VOLTA}`];
  const [tipo, ...dentro] = resto;
  const v = VARIAVEIS[variavel];
  switch (tipo) {
    case 'linear':
      return [`${recuo}for ${v} in 1..n:`, ...laco(dentro, variavel + 1, recuo + RECUO)];
    case 'constante':
      return [`${recuo}repeat ${MASMORRA_3.voltasConstante}:`, ...laco(dentro, variavel, recuo + RECUO)];
    case 'dobradora':
      return [
        `${recuo}${v} = 1`,
        `${recuo}while ${v} < n:`,
        ...laco(dentro, variavel + 1, recuo + RECUO),
        `${recuo}${RECUO}${v} *= 2`,
      ];
  }
}

/** Pseudocódigo do mecanismo inteiro: uma seção comentada por coluna não vazia. */
export function pseudocodigo(mecanismo: Mecanismo): string[] {
  return mecanismo.flatMap((coluna, k) =>
    coluna.length === 0 ? [] : [`# coluna ${nomeDaColuna(k)}`, ...pseudocodigoDaColuna(coluna)],
  );
}

// ---------------------------------------------------------------------------
// Porta do mecanismo (salas 3.1–3.5)
// ---------------------------------------------------------------------------

export interface Exigencia {
  readonly classe: Classe;
  /** 3.4: no máximo k engrenagens. */
  readonly maxEngrenagens?: number;
  /** 3.5: o mecanismo precisa usar pelo menos k colunas. */
  readonly colunasMinimas?: number;
}

export type AvaliacaoMontagem =
  | { readonly tipo: 'ok'; readonly classe: Classe }
  | { readonly tipo: 'vazio' }
  | { readonly tipo: 'excessoEngrenagens'; readonly usadas: number; readonly maximo: number }
  | { readonly tipo: 'colunasInsuficientes'; readonly usadas: number; readonly minimo: number }
  | { readonly tipo: 'classeErrada'; readonly classe: Classe };

/** A alavanca de teste: a porta abre se a classe bater com a exigida e as restrições forem cumpridas. */
export function avaliarMontagem(mecanismo: Mecanismo, exigencia: Exigencia): AvaliacaoMontagem {
  const classe = classeDe(mecanismo);
  if (classe === null) return { tipo: 'vazio' };
  const usadas = engrenagensUsadas(mecanismo);
  if (exigencia.maxEngrenagens !== undefined && usadas > exigencia.maxEngrenagens) {
    return { tipo: 'excessoEngrenagens', usadas, maximo: exigencia.maxEngrenagens };
  }
  const colunas = colunasUsadas(mecanismo);
  if (exigencia.colunasMinimas !== undefined && colunas < exigencia.colunasMinimas) {
    return { tipo: 'colunasInsuficientes', usadas: colunas, minimo: exigencia.colunasMinimas };
  }
  return iguais(classe, exigencia.classe) ? { tipo: 'ok', classe } : { tipo: 'classeErrada', classe };
}

/** A montagem cresce mais rápido ou mais devagar que o exigido? (para o texto do Sábio) */
export function direcaoDoErro(classe: Classe, exigida: Classe): 'rapido' | 'devagar' {
  return comparar(classe, exigida) > 0 ? 'rapido' : 'devagar';
}

// ---------------------------------------------------------------------------
// Relógio Selado (sala 3.6)
// ---------------------------------------------------------------------------

export type ResultadoPalpite =
  | { readonly tipo: 'acertou' }
  /** `erros` conta este erro (1 = primeira dica). */
  | { readonly tipo: 'errou'; readonly erros: number; readonly direcao: 'maior' | 'menor' }
  | { readonly tipo: 'esgotou' };

/**
 * Avalia o palpite do mostrador. Só um palpite ERRADO gasta tentativa:
 * acertar na última tentativa vence.
 */
export function avaliarPalpite(palpite: number, resposta: number, errosAntes: number, tentativas: number): ResultadoPalpite {
  if (palpite === resposta) return { tipo: 'acertou' };
  const erros = errosAntes + 1;
  if (erros >= tentativas) return { tipo: 'esgotou' };
  return { tipo: 'errou', erros, direcao: resposta > palpite ? 'maior' : 'menor' };
}
