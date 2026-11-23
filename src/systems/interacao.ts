import type { Vetor } from './movimento';

/**
 * Índice do alvo mais próximo de `origem` dentro de `raio` (inclusive), ou null.
 * Usado para decidir sobre qual objeto aparece o prompt "[E] ...".
 */
export function indiceMaisProximo(origem: Vetor, alvos: readonly Vetor[], raio: number): number | null {
  let melhor: number | null = null;
  let melhorDistancia = Infinity;
  for (let i = 0; i < alvos.length; i++) {
    const distancia = Math.hypot(alvos[i].x - origem.x, alvos[i].y - origem.y);
    // Empate: fica o primeiro da lista.
    if (distancia <= raio && distancia < melhorDistancia) {
      melhor = i;
      melhorDistancia = distancia;
    }
  }
  return melhor;
}
