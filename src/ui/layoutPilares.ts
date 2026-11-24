/** Posição horizontal de cada pilar no overlay, com vãos maiores entre segmentos. */
export interface LayoutFileira {
  /** Largura de cada pilar. */
  readonly largura: number;
  /** x da borda esquerda de cada pilar, na ordem da fileira. */
  readonly xs: readonly number[];
}

/**
 * Distribui os pilares em `larguraDisponivel`, centralizados a partir de `x0`.
 * `tamanhos` são os tamanhos dos segmentos, da esquerda para a direita.
 * Espaço entre pilares e vão entre segmentos são frações da largura do pilar,
 * que encolhe (até `larguraMax`) para tudo caber.
 */
export function layoutFileira(
  x0: number,
  larguraDisponivel: number,
  tamanhos: readonly number[],
  cfg: { readonly larguraMaxPilar: number; readonly espacoRelativo: number; readonly vaoRelativo: number },
): LayoutFileira {
  const n = tamanhos.reduce((a, b) => a + b, 0);
  const vaos = tamanhos.length - 1;
  const espacos = n - 1 - vaos;
  const unidades = n + espacos * cfg.espacoRelativo + vaos * cfg.vaoRelativo;
  const largura = Math.min(cfg.larguraMaxPilar, larguraDisponivel / unidades);
  const total = largura * unidades;

  const xs: number[] = [];
  let x = x0 + (larguraDisponivel - total) / 2;
  tamanhos.forEach((tamanho, k) => {
    for (let i = 0; i < tamanho; i++) {
      xs.push(x);
      x += largura + (i < tamanho - 1 ? largura * cfg.espacoRelativo : 0);
    }
    if (k < vaos) x += largura * cfg.vaoRelativo;
  });
  return { largura, xs };
}
