/**
 * Estado de progresso do jogador e as transformações sobre ele (funções puras, imutáveis).
 * O SaveSystem só persiste; quem decide o que muda é este módulo.
 */

export type Item = 'grimorio' | 'lanterna' | 'espada';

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
 * Marca a sala como concluída, guarda a melhor marca (a menor) e libera no
 * Bestiário as classes de complexidade encontradas.
 */
export function registrarConclusao(
  p: Progresso,
  salaId: string,
  marca: number,
  classes: readonly ClasseBestiario[],
): Progresso {
  const anterior = p.melhores[salaId];
  return {
    ...p,
    salasConcluidas: adicionarSemRepetir(p.salasConcluidas, [salaId]),
    melhores: { ...p.melhores, [salaId]: anterior === undefined ? marca : Math.min(anterior, marca) },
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
