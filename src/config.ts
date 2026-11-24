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
  /** Sobre pilares o prompt sobe mais, para ficar acima da letra do pilar. */
  alturaPromptPilar: 16,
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

/**
 * Masmorra 2 — Templo dos Pilares (ordenação por comparação). Tabela da seção 7.2 da spec.
 * entrada: 'aleatoria' (seed), 'inversoes' (seed + mínimo de inversões) ou 'ordenada'.
 * - 2.2: energia 28 = n(n−1)/2, Bubble/Insertion cabem no pior caso.
 * - 2.3: ≥ 80 inversões ⇒ Insertion gasta > 56; Merge Sort gasta no máximo 49.
 * - 2.4: já ordenada; energia 7 = n − 1 só permite a passada única (com prova).
 */
export const MASMORRA_2 = {
  salas: [
    { id: 'm2_s1', n: 4, energia: 10, entrada: 'aleatoria', seed: 201, exigeProva: false },
    { id: 'm2_s2', n: 8, energia: 28, entrada: 'aleatoria', seed: 202, exigeProva: false },
    { id: 'm2_s3', n: 16, energia: 56, entrada: 'inversoes', seed: 203, exigeProva: false, minimoInversoes: 80 },
    { id: 'm2_s4', n: 8, energia: 7, entrada: 'ordenada', seed: 204, exigeProva: true },
  ],
  /** Sala ao fim da qual o herói ganha a Espada Divisora. */
  salaDaEspada: 'm2_s2',
  /** Masmorra 1 precisa estar concluída para a porta 2 da vila abrir. */
  requisito: 'm1_s4',
} as const;

export const BUSCA_VISUAL = {
  /** Altura do número do baú acima dele, em pixels de mundo. */
  alturaNumero: 10,
  fonteNumero: 6,
  fonteRuna: 8,
  /** Luz da Lanterna Binária: círculo aditivo pulsando sobre o baú do meio. */
  lanterna: { cor: 0xfff07a, raio: 10, alfaMin: 0.25, alfaMax: 0.6, pulso: 600 },
} as const;

/** Efeitos comuns às salas de puzzle. */
export const SALA_VISUAL = {
  /** Escurecimento da sala quando o recurso acaba. */
  alfaEscuro: 0.65,
  duracaoEscurecer: 600,
  /** Piscada da porta de saída ao destrancar. */
  duracaoPorta: 300,
  /** Selo de masmorra concluída sobre a porta da vila. */
  /** Acima do prompt "[E] Entrar" (11 px), para não se sobreporem. */
  alturaSelo: 22,
  fonteSelo: 8,
} as const;

/** Pilares no mundo (letras, plataformas da Espada) e no overlay da Balança/Fusão. */
export const PILARES_VISUAL = {
  mundo: {
    alturaLetra: 10,
    fonteLetra: 6,
    fontePeso: 6,
    alturaPeso: 11,
    /** Plataforma sob cada segmento: recuo nas pontas (gera o vão entre segmentos) e espessura. */
    recuoPlataforma: 5,
    alturaPlataforma: 2,
    corPlataforma: 0xe76f51,
  },
  overlay: {
    margem: 40,
    /** Largura máxima de um pilar; encolhe para caber 16 pilares e 15 vãos. */
    larguraMaxPilar: 56,
    /** Espaço entre pilares e vão entre segmentos, em frações da largura do pilar. */
    espacoRelativo: 0.15,
    vaoRelativo: 0.5,
    alturaPilar: 90,
    linhaPilaresY: 150,
    alturaPlataforma: 6,
    linhasFusaoY: [150, 230, 310],
    larguraRotuloFusao: 120,
    /** Comparações mais recentes mostradas no histórico (as antigas saem para não invadir a ajuda). */
    historicoVisivel: 14,
    corPilar: 0x9a9a9a,
    corPilarMarcado: 0xf4c430,
    corPlataforma: 0xe76f51,
    corSegmentoEscolhido: 0x2ec4b6,
  },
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
