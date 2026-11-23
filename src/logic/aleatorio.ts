/** Gerador de números pseudoaleatórios em [0, 1). */
export type Rng = () => number;

/**
 * mulberry32: gerador pequeno e rápido com seed de 32 bits.
 * A mesma seed gera sempre a mesma sequência, o que deixa a demo reproduzível.
 */
export function mulberry32(seed: number): Rng {
  let estado = seed >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates: devolve uma cópia embaralhada, sem alterar a original. */
export function embaralhar<T>(itens: readonly T[], rng: Rng): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}
