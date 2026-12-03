/** Chaves das cenas registradas no jogo. */
export const CENAS = {
  boot: 'BootScene',
  titulo: 'TitleScene',
  sala: 'RoomScene',
  ui: 'UIScene',
  dialogo: 'DialogScene',
  pausa: 'PauseScene',
  controles: 'ControlsScene',
  grimorio: 'GrimorioScene',
  pilares: 'PuzzleOverlayPilares',
  alavanca: 'PuzzleOverlayAlavanca',
  mostrador: 'PuzzleOverlayMostrador',
  balcao: 'PuzzleOverlayBalcao',
  mochila: 'PuzzleOverlayMochila',
  forcaBruta: 'PuzzleOverlayForcaBruta',
  fim: 'EndScene',
  apresentacao: 'ApresentacaoScene',
} as const;

/**
 * Chave no registry global onde a sala publica o estado da HUD.
 * Usar o registry (e não eventos soltos) garante que a UIScene leia o estado
 * mesmo se for criada depois da sala.
 */
export const REGISTRO_HUD = 'hud';

/** Posição do herói na tela ({ x, y } em px), atualizada a cada quadro pela sala. */
export const REGISTRO_HEROI_TELA = 'heroiNaTela';

/** Ids das salas cuja fala de entrada já foi mostrada nesta sessão (Set<string>). */
export const REGISTRO_INTROS = 'introsVistas';

export interface DadosHud {
  readonly nomeSala: string;
  readonly recurso?: { readonly rotulo: string; readonly atual: number; readonly maximo: number };
  /** Nomes dos itens do jogador mostrados na HUD. */
  readonly itens: readonly string[];
  /** Painel lateral (pseudocódigo do mecanismo na Masmorra 3). */
  /** O que é preciso para passar da sala (sempre visível). */
  readonly objetivo?: string;
  readonly painel?: {
    readonly titulo: string;
    readonly linhas: readonly string[];
    /** Canto da tela (padrão: superior). No Trono vai embaixo, onde a arena não tem cristais. */
    readonly canto?: 'superior' | 'inferior';
  };
}

/** Dados de entrada da RoomScene. */
export interface DadosSala {
  readonly salaId: string;
  /** Sala de onde o herói veio (define o ponto de entrada). */
  readonly origemId?: string;
  /** Trono: fase inicial (0, 1 ou 2), para o Modo Apresentação pular direto. */
  readonly fase?: number;
}

/** Modo Apresentação ligado (boolean no registry): indicador na HUD e marcas não são gravadas. */
export const REGISTRO_APRESENTACAO = 'modoApresentacao';

/** Dados de entrada de overlays que devolvem o controle a outra cena ao fechar. */
export interface DadosOverlay {
  readonly retorno: string;
}
