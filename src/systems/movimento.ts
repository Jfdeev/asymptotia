export interface EntradaDirecional {
  readonly esquerda: boolean;
  readonly direita: boolean;
  readonly cima: boolean;
  readonly baixo: boolean;
}

export interface Vetor {
  readonly x: number;
  readonly y: number;
}

/**
 * Velocidade do herói a partir das teclas pressionadas (8 direções).
 * Na diagonal o vetor é normalizado, para não andar mais rápido que em linha reta.
 */
export function velocidadeDoHeroi(entrada: EntradaDirecional, velocidade: number): Vetor {
  const dx = Number(entrada.direita) - Number(entrada.esquerda);
  const dy = Number(entrada.baixo) - Number(entrada.cima);
  if (dx === 0 && dy === 0) {
    return { x: 0, y: 0 };
  }
  const comprimento = Math.hypot(dx, dy);
  return { x: (dx / comprimento) * velocidade, y: (dy / comprimento) * velocidade };
}
