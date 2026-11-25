/**
 * Classes de complexidade como pares (a, b) = n^a · (log n)^b.
 *
 * É a álgebra que o aluno usa ao analisar laços:
 * - laços ANINHADOS multiplicam  → produto soma os expoentes;
 * - laços em SEQUÊNCIA somam     → a soma fica com o termo dominante (máximo lexicográfico);
 * - um laço de tamanho fixo é O(1) → (0, 0).
 */
export interface Classe {
  /** Expoente de n. */
  readonly a: number;
  /** Expoente de log n. */
  readonly b: number;
}

export const CONSTANTE: Classe = { a: 0, b: 0 };
export const LOGARITMICA: Classe = { a: 0, b: 1 };
export const LINEAR: Classe = { a: 1, b: 0 };
export const N_LOG_N: Classe = { a: 1, b: 1 };
export const QUADRATICA: Classe = { a: 2, b: 0 };

/** Regra do produto: f·g tem classe n^(a1+a2) · log^(b1+b2) n. */
export function produto(x: Classe, y: Classe): Classe {
  return { a: x.a + y.a, b: x.b + y.b };
}

/** Compara pelo crescimento: primeiro o expoente de n, depois o de log n. */
export function comparar(x: Classe, y: Classe): number {
  return x.a !== y.a ? x.a - y.a : x.b - y.b;
}

/** Regra da soma: f + g é dominada pelo termo que cresce mais rápido. */
export function soma(x: Classe, y: Classe): Classe {
  return comparar(x, y) >= 0 ? x : y;
}

export function iguais(x: Classe, y: Classe): boolean {
  return comparar(x, y) === 0;
}

const SOBRESCRITOS = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

function sobrescrito(k: number): string {
  return [...String(k)].map((d) => SOBRESCRITOS[Number(d)]).join('');
}

/** "Θ(1)", "Θ(log n)", "Θ(n log n)", "Θ(n²)", "Θ(log² n)", "Θ(n² log n)", "Θ(n³)"... */
export function formatar(c: Classe): string {
  const partes: string[] = [];
  if (c.a > 0) partes.push(c.a === 1 ? 'n' : `n${sobrescrito(c.a)}`);
  if (c.b > 0) partes.push(c.b === 1 ? 'log n' : `log${sobrescrito(c.b)} n`);
  return `Θ(${partes.length > 0 ? partes.join(' ') : '1'})`;
}
