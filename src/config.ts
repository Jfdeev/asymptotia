/**
 * Todos os números de configuração e balanceamento do jogo ficam aqui.
 * Cenas e sistemas não devem conter números mágicos.
 */

/** Resolução lógica do jogo (pixels de tela). */
export const TELA = {
  largura: 960,
  altura: 540,
  corFundo: '#0b0b14',
} as const;

/** Tiles de 16×16 desenhados em escala 3× (via zoom da câmera). */
export const TILE = {
  tamanho: 16,
  escala: 3,
} as const;

export const HEROI = {
  /** Velocidade em pixels de mundo por segundo. */
  velocidade: 80,
  /** Corpo de colisão menor que o tile, para passar por corredores de 1 tile sem enroscar. */
  corpo: { largura: 10, altura: 10, deslocX: 3, deslocY: 5 },
} as const;

export const INTERACAO = {
  /** Distância máxima (pixels de mundo, centro a centro) para interagir com um objeto. */
  raio: 22,
  /** Altura do prompt "[E] ..." acima do objeto, em pixels de mundo. */
  alturaPrompt: 11,
  /** Fonte do prompt em pixels de mundo; renderizada na resolução da escala para ficar nítida. */
  fontePrompt: 6,
} as const;

/** Profundidade (ordem de desenho) dos elementos da sala. */
export const CAMADAS = {
  chao: 0,
  objetos: 1,
  heroi: 2,
  prompt: 3,
} as const;

export const CAMERA = {
  /** Suavização do follow (1 = trava no herói). */
  suavizacao: 0.15,
} as const;

/** Sala de teste do M0: valida o medidor de recurso e o reinício com R. */
export const SALA_TESTE = {
  tocha: 3,
} as const;

export const HUD = {
  margem: 16,
  barra: { largura: 220, altura: 16 },
  fonte: { pequena: 14, media: 18, grande: 22, titulo: 48 },
} as const;

export const DIALOGO = {
  margem: 24,
  altura: 150,
  padding: 18,
  /** Caracteres revelados por segundo no efeito de máquina de escrever. */
  caracteresPorSegundo: 60,
} as const;

/** Chave usada no localStorage. Versão no formato do save fica no SaveSystem. */
export const SAVE = {
  chave: 'asymptotia.save',
} as const;

export const FONTE = 'monospace';
