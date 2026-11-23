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
  escuro: 4,
} as const;

export const CAMERA = {
  /** Suavização do follow (1 = trava no herói). */
  suavizacao: 0.15,
} as const;

/**
 * Masmorra 1 — Cripta dos Baús (busca). Tabela da seção 7.1 da spec.
 * A tocha é calibrada para a busca linear falhar a partir da 1.2:
 * pior caso linear = n; pior caso binário = ⌊log₂ n⌋ + 1.
 */
export const MASMORRA_1 = {
  salas: [
    { id: 'm1_s1', n: 8, tocha: 8, ordenado: true, seed: 101 },
    { id: 'm1_s2', n: 16, tocha: 5, ordenado: true, seed: 102 },
    { id: 'm1_s3', n: 64, tocha: 7, ordenado: true, seed: 103 },
    { id: 'm1_s4', n: 16, tocha: 16, ordenado: false, seed: 104 },
  ],
  /** Sala ao fim da qual o herói ganha a Lanterna Binária (a 1.4 a mostra falhando). */
  salaDaLanterna: 'm1_s3',
} as const;

export const BUSCA_VISUAL = {
  /** Altura do número do baú acima dele, em pixels de mundo. */
  alturaNumero: 10,
  fonteNumero: 6,
  fonteRuna: 8,
  /** Luz da Lanterna Binária: círculo aditivo pulsando sobre o baú do meio. */
  lanterna: { cor: 0xfff07a, raio: 10, alfaMin: 0.25, alfaMax: 0.6, pulso: 600 },
  /** Escurecimento da sala quando o recurso acaba. */
  alfaEscuro: 0.65,
  duracaoEscurecer: 600,
  duracaoPorta: 300,
} as const;

export const GRIMORIO = {
  largura: 860,
  altura: 480,
  grafico: { largura: 360, altura: 320 },
  /** Até onde vai o eixo n no gráfico, em múltiplos do n da sala. */
  fatorEixoX: 1.25,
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
  larguraEscolhas: 320,
} as const;

/** Chave usada no localStorage. Versão no formato do save fica no SaveSystem. */
export const SAVE = {
  chave: 'asymptotia.save',
} as const;

export const FONTE = 'monospace';
