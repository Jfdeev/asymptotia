/**
 * Estado de progresso do jogador e as transformações sobre ele (funções puras, imutáveis).
 * O SaveSystem só persiste; quem decide o que muda é este módulo.
 */

export type Item = 'grimorio' | 'lanterna' | 'espada' | 'engrenagemMestra' | 'bussola';

/** Entradas do "Bestiário das Complexidades", na ordem de crescimento. */
export const ORDEM_BESTIARIO = [
  'constante',
  'logaritmica',
  'linear',
  'nlogn',
  'quadratica',
  'exponencial',
  'fatorial',
] as const;

export type ClasseBestiario = (typeof ORDEM_BESTIARIO)[number];

/** Classes (a, b) com página no Bestiário; as demais (ex.: n³, log² n) não têm entrada. */
const PAGINAS_POLINOMIAIS: readonly { readonly a: number; readonly b: number; readonly pagina: ClasseBestiario }[] = [
  { a: 0, b: 0, pagina: 'constante' },
  { a: 0, b: 1, pagina: 'logaritmica' },
  { a: 1, b: 0, pagina: 'linear' },
  { a: 1, b: 1, pagina: 'nlogn' },
  { a: 2, b: 0, pagina: 'quadratica' },
];

/** Página do Bestiário de uma classe n^a·(log n)^b, ou null se ela não tem página. */
export function paginaDoBestiario(classe: { readonly a: number; readonly b: number }): ClasseBestiario | null {
  return PAGINAS_POLINOMIAIS.find((p) => p.a === classe.a && p.b === classe.b)?.pagina ?? null;
}

export interface Progresso {
  readonly salaAtual: string;
  readonly salasConcluidas: readonly string[];
  readonly itens: readonly Item[];
  /** Melhor marca por sala (menor é melhor: aberturas, comparações...). */
  readonly melhores: Readonly<Record<string, number>>;
  readonly bestiario: readonly ClasseBestiario[];
}

export function progressoInicial(salaInicial: string): Progresso {
  return { salaAtual: salaInicial, salasConcluidas: [], itens: ['grimorio'], melhores: {}, bestiario: [] };
}

export function moverPara(p: Progresso, salaId: string): Progresso {
  return { ...p, salaAtual: salaId };
}

/**
 * Marca a sala como concluída, guarda a melhor marca (a menor, ou a maior com `maiorEMelhor`) e libera no
 * Bestiário as classes de complexidade encontradas.
 */
export function registrarConclusao(
  p: Progresso,
  salaId: string,
  marca: number,
  classes: readonly ClasseBestiario[],
  maiorEMelhor = false,
): Progresso {
  const anterior = p.melhores[salaId];
  const melhor = maiorEMelhor ? Math.max : Math.min;
  return {
    ...p,
    salasConcluidas: adicionarSemRepetir(p.salasConcluidas, [salaId]),
    melhores: { ...p.melhores, [salaId]: anterior === undefined ? marca : melhor(anterior, marca) },
    bestiario: ORDEM_BESTIARIO.filter((c) => p.bestiario.includes(c) || classes.includes(c)),
  };
}

export function concederItem(p: Progresso, item: Item): Progresso {
  return { ...p, itens: adicionarSemRepetir(p.itens, [item]) };
}

export function concluiu(p: Progresso, salaId: string): boolean {
  return p.salasConcluidas.includes(salaId);
}

export function possui(p: Progresso, item: Item): boolean {
  return p.itens.includes(item);
}

function adicionarSemRepetir<T>(lista: readonly T[], novos: readonly T[]): T[] {
  return [...lista, ...novos.filter((x) => !lista.includes(x))];
}
