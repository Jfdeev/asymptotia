export interface Caixa {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface PontoNaTela {
  readonly x: number;
  readonly y: number;
}

/**
 * Alfa de um elemento da HUD: `alfaApagado` quando o herói está atrás dele (ou a até `margem` px
 * da borda), para o jogador ver o que a HUD cobre; 1 no resto do tempo.
 */
export function alfaSobreOHeroi(caixa: Caixa, heroi: PontoNaTela | undefined, margem: number, alfaApagado: number): number {
  if (!heroi) return 1;
  const perto =
    heroi.x >= caixa.x - margem &&
    heroi.x <= caixa.x + caixa.width + margem &&
    heroi.y >= caixa.y - margem &&
    heroi.y <= caixa.y + caixa.height + margem;
  return perto ? alfaApagado : 1;
}
