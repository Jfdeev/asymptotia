export interface Retangulo {
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly altura: number;
}

/**
 * Limites da câmera para um mapa de `mapaLargura`×`mapaAltura` visto por uma janela
 * de `vistaLargura`×`vistaAltura` (tudo em pixels de mundo).
 * Em cada eixo onde o mapa é menor que a janela, os limites crescem por igual dos dois lados,
 * o que deixa a sala centralizada na tela em vez de colada no canto.
 */
export function limitesDaCamera(
  mapaLargura: number,
  mapaAltura: number,
  vistaLargura: number,
  vistaAltura: number,
): Retangulo {
  const largura = Math.max(mapaLargura, vistaLargura);
  const altura = Math.max(mapaAltura, vistaAltura);
  return { x: (mapaLargura - largura) / 2, y: (mapaAltura - altura) / 2, largura, altura };
}

/** Restringe `valor` a [min, max]; se o intervalo for vazio, usa o ponto médio. */
export function limitar(valor: number, min: number, max: number): number {
  if (min > max) return (min + max) / 2;
  return Math.min(Math.max(valor, min), max);
}
