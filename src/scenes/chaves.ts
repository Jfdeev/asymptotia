/** Chaves das cenas registradas no jogo. */
export const CENAS = {
  boot: 'BootScene',
  titulo: 'TitleScene',
  sala: 'RoomScene',
  ui: 'UIScene',
  dialogo: 'DialogScene',
  pausa: 'PauseScene',
  controles: 'ControlsScene',
} as const;

/**
 * Chave no registry global onde a sala publica o estado da HUD.
 * Usar o registry (e não eventos soltos) garante que a UIScene leia o estado
 * mesmo se for criada depois da sala.
 */
export const REGISTRO_HUD = 'hud';

export interface DadosHud {
  readonly nomeSala: string;
  readonly recurso?: { readonly rotulo: string; readonly atual: number; readonly maximo: number };
}

/** Dados de entrada da RoomScene. */
export interface DadosSala {
  readonly salaId: string;
  /** Sala de onde o herói veio (define o ponto de entrada). */
  readonly origemId?: string;
}

/** Dados de entrada de overlays que devolvem o controle a outra cena ao fechar. */
export interface DadosOverlay {
  readonly retorno: string;
}
