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
    // Playtest: 32 baús (e não 64) deixam o corredor curto; a tocha segue ⌊log₂ n⌋ + 1 = 6.
    { id: 'm1_s3', n: 32, tocha: 6, ordenado: true, seed: 103 },
    { id: 'm1_s4', n: 16, tocha: 16, ordenado: false, seed: 104 },
  ],
  /** Sala ao fim da qual o herói ganha a Lanterna Binária: ela guia a 1.3 e falha na 1.4 (decisão 84). */
  salaDaLanterna: 'm1_s2',
} as const;

/**
 * Masmorra 2 — Templo dos Pilares (ordenação por comparação). Seção 7.2 da spec, com fileiras
 * menores depois do playtest (decisão 81).
 * entrada: 'aleatoria' (seed), 'inversoes' (seed + mínimo de inversões) ou 'ordenada'.
 * - 2.1 e 2.2: energia = n(n−1)/2 (6 e 15), Bubble/Insertion cabem no pior caso.
 * - 2.3: ≥ 24 inversões ⇒ Insertion gasta > 20; Merge Sort gasta no máximo 17.
 * - 2.4: já ordenada; energia 5 = n − 1 só permite a passada única (com prova).
 */
export const MASMORRA_2 = {
  salas: [
    // Playtest: fileiras menores (eram 4/8/16/8) para a ordenação não cansar, mantendo as lições.
    { id: 'm2_s1', n: 4, energia: 6, entrada: 'aleatoria', seed: 201, exigeProva: false },
    { id: 'm2_s2', n: 6, energia: 15, entrada: 'aleatoria', seed: 202, exigeProva: false },
    { id: 'm2_s3', n: 8, energia: 20, entrada: 'inversoes', seed: 203, exigeProva: false, minimoInversoes: 24 },
    { id: 'm2_s4', n: 6, energia: 5, entrada: 'ordenada', seed: 204, exigeProva: true },
  ],
  /** Sala ao fim da qual o herói ganha a Espada Divisora. */
  salaDaEspada: 'm2_s2',
  /** Masmorra 1 precisa estar concluída para a porta 2 da vila abrir. */
  requisito: 'm1_s4',
} as const;

/**
 * Masmorra 3 — Engrenagens do Relojoeiro (análise de laços). Tabela da seção 7.3 da spec.
 * Exigências são classes (a, b) = n^a · (log n)^b. Pedestais = engrenagens disponíveis na sala.
 */
export const MASMORRA_3 = {
  /** "repeat 3": voltas da engrenagem Constante. */
  voltasConstante: 3,
  /** Entradas mostradas pela alavanca de teste e no Relatório. */
  nsDeTeste: [8, 64, 1024],
  /** Mecanismo: colunas (em sequência → soma) × níveis (aninhados → produto). */
  grade: { colunas: 2, niveis: 3 },
  salas: [
    { id: 'm3_s1', tipo: 'montagem', exige: { a: 1, b: 0 }, pedestais: ['linear', 'constante', 'constante'] },
    { id: 'm3_s2', tipo: 'montagem', exige: { a: 2, b: 0 }, pedestais: ['linear', 'linear', 'constante'] },
    {
      id: 'm3_s3',
      tipo: 'montagem',
      exige: { a: 1, b: 1 },
      pedestais: ['linear', 'linear', 'dobradora', 'constante'],
    },
    {
      id: 'm3_s4',
      tipo: 'montagem',
      exige: { a: 0, b: 1 },
      maxEngrenagens: 2,
      pedestais: ['linear', 'dobradora', 'dobradora', 'constante', 'constante'],
    },
    {
      id: 'm3_s5',
      tipo: 'montagem',
      exige: { a: 2, b: 0 },
      colunasMinimas: 2,
      /** Coluna A já travada contendo [Linear]: ensina que n² + n ainda é Θ(n²). */
      travada: ['linear'],
      pedestais: ['linear', 'linear', 'linear', 'constante'],
    },
    {
      id: 'm3_s6',
      tipo: 'previsao',
      /** Relógio Selado: for i in 1..n: j=1; while j<n: j*=2. */
      oculto: [['linear', 'dobradora']],
      n: 16,
      tentativas: 3,
    },
  ],
  /** Masmorra 2 precisa estar concluída para a porta 3 da vila abrir. */
  requisito: 'm2_s4',
  /** Sala ao fim da qual o herói ganha a Engrenagem Mestra. */
  salaDaEngrenagem: 'm3_s6',
} as const;

/**
 * Masmorra 4 — Mercado do Mercador Guloso (algoritmos gulosos). Tabelas da seção 7.4 da spec.
 * O critério guloso da mochila é SEMPRE valor/peso (empate: o item de índice menor).
 * Itens são [peso, valor]. `exige`: valor mínimo da mochila, ou 'otimo' (calculado por PD).
 */
export const MASMORRA_4 = {
  salas: [
    { id: 'm4_s1', tipo: 'troco', moedas: [1, 5, 10, 25, 50, 100], troco: 87, mercador: true },
    { id: 'm4_s2', tipo: 'troco', moedas: [1, 3, 4], troco: 6, mercador: false },
    {
      id: 'm4_s3',
      tipo: 'mochila',
      fracionaria: true,
      capacidade: 50,
      itens: [
        [10, 60],
        [20, 100],
        [30, 120],
      ],
      exige: 240,
    },
    {
      id: 'm4_s4',
      tipo: 'mochila',
      fracionaria: false,
      capacidade: 50,
      itens: [
        [10, 60],
        [20, 100],
        [30, 120],
      ],
      exige: 220,
    },
    {
      id: 'm4_s5',
      tipo: 'mochila',
      fracionaria: false,
      capacidade: 15,
      // Guloso por valor/peso pega o 9 (razão 3) e depois só cabem os leves: 35. O ótimo é 8 + 7 = 43.
      itens: [
        [9, 27],
        [8, 23],
        [7, 20],
        [4, 6],
        [2, 2],
      ],
      exige: 'otimo',
    },
  ],
  /** Mochila fracionária: cada ↑/↓ despeja ou devolve esta quantidade (unidades de peso). */
  passoFracionario: 5,
  /** Masmorra 3 precisa estar concluída para a porta 4 da vila abrir. */
  requisito: 'm3_s6',
} as const;

/**
 * Chefe — Trono do Rei Exponencial (caixeiro-viajante). Tabela da seção 7.5 da spec.
 * Distâncias em tiles, entre centros. Cristais gerados com seed (ver posicoesDaFase).
 */
export const TRONO = {
  id: 'trono',
  /** Arena em tiles (com paredes). */
  arena: { largura: 28, altura: 16 },
  /** Zoom da câmera na arena: 28 × 16 tiles × 16 px × 2 = 896 × 512, cabe inteira na tela de 960 × 540. */
  zoom: 2,
  /** Trono: onde o herói começa e para onde volta. */
  trono: { x: 14, y: 13 },
  /** Onde os cristais podem cair (tiles, inclusive) e a distância mínima entre eles e o trono. */
  area: { minX: 2, maxX: 25, minY: 2, maxY: 11 },
  espacoMinimo: 3,
  fases: [
    // Seeds escolhidas para: a rota pretendida não roçar outro cristal; nas fases 1–2 o vizinho
    // mais próximo NÃO bastar; na fase 3 ele não ser ótimo, mas caber no orçamento.
    // `ataque`: os projéteis do Rei, mais intensos a cada fase (atordoam, não gastam mana).
    { k: 4, seed: 16, orcamento: 'otimo', fator: 1.05, ataque: { intervaloMs: 2200, tiros: 1, abertura: 0, velocidade: 70 } },
    { k: 7, seed: 16, orcamento: 'otimo', fator: 1.15, ataque: { intervaloMs: 1600, tiros: 1, abertura: 0, velocidade: 75 } },
    { k: 12, seed: 4, orcamento: 'vizinho', fator: 1.05, ataque: { intervaloMs: 1900, tiros: 3, abertura: 0.6, velocidade: 75 } },
  ],
  /**
   * Acerto de um projétil: empurra 150 ms (≈ 1 tile), atordoa 0,7 s e protege por 1,4 s.
   * `raioAcerto` em px de mundo, do centro do herói ao do projétil.
   */
  golpe: { raioAcerto: 7, atordoadoMs: 700, empurraoMs: 150, empurraoVelocidade: 110, invulneravelMs: 1400 },
  /** Distância (px de mundo) entre o herói e o centro do cristal/trono para contar como toque. */
  raioToque: 10,
  /** Folga (tiles) entre um trecho da rota pretendida e qualquer outro cristal ainda não coletado. */
  folgaCaminho: 1.25,
  /** Força bruta da fase 3: quanto tempo conta de verdade e quanto de cada quadro pode usar. */
  forcaBruta: { duracaoMs: 4000, fatiaMs: 10, lote: 5000, extrapolar: [15, 20, 25] },
  /** Masmorra 4 precisa estar concluída para a porta do Trono abrir. */
  requisito: 'm4_s5',
} as const;

/** Modo Apresentação (F2): demonstrar qualquer sala em menos de 30 s (seção 13). */
export const APRESENTACAO = {
  /** Tempo máximo das jogadas animadas de um plano; o resto do limite fica para diálogos e o Grimório. */
  orcamentoMs: 18_000,
  /** Limite total por sala, usado no teste da seção 13. */
  limiteMs: 30_000,
  /** Folga estimada para diálogos, relatório e (no chefe) a força bruta. */
  sobrecargaMs: 9_000,
  passoMinMs: 60,
  passoMaxMs: 500,
  /** Itens por página no menu de salas. */
  itensPorPagina: 12,
} as const;

/** Arena do chefe e overlay da força bruta. */
export const TRONO_VISUAL = {
  /** Onde o Rei fica (decoração, em tiles). */
  rei: { x: 14, y: 1 },
  /** Alfa do herói piscando enquanto está invulnerável, e o período da piscada (ms). */
  piscar: { alfa: 0.35, periodoMs: 100 },
  alfaColetado: 0.25,
  seta: { distancia: 14, tamanho: 6, cor: 0xf4c430 },
  forcaBruta: { linhaY: 110, linha: 30, botaoY: 300 },
  fim: { tituloY: 30, linha: 24, folga: 8 },
} as const;

/** Overlays do balcão e da mochila (Masmorra 4). */
export const MERCADO_VISUAL = {
  /** Intervalo entre os passos animados da Bússola (ms). */
  passoBussola: 450,
  linhaStatusY: 90,
  moedas: { y: 200, raio: 32, espaco: 96, cor: 0xf4c430, corBorda: 0x8d5524, corCursor: 0x2ec4b6 },
  dadasY: 290,
  botaoY: 400,
  mochila: {
    barraY: 125,
    barraLargura: 400,
    barraAltura: 14,
    itensY: 170,
    linhaItem: 46,
    /** x de cada coluna (item, peso, valor, valor/peso) a partir da margem. */
    xColunas: [28, 110, 200, 300],
    larguraBarraItem: 160,
    xBarraItem: 600,
    corCheio: 0x2ec4b6,
    corVazio: 0x2a2438,
  },
} as const;

/** Oficina (Masmorra 3) no mundo e nos overlays da alavanca e do mostrador. */
export const OFICINA_VISUAL = {
  /** Engrenagem carregada: altura acima do centro do herói, em pixels de mundo. */
  alturaCarregada: 12,
  /** Uma volta completa de uma engrenagem encaixada (ms). */
  giroEncaixeMs: 3000,
  alavanca: {
    tamanhoEngrenagem: 40,
    espacoEngrenagem: 52,
    topoMecanismo: 120,
    xMecanismo: 120,
    xTabela: 440,
    topoTabela: 120,
    linhaTabela: 34,
    duracaoContagem: 1200,
    duracaoGiro: 900,
  },
  mostrador: {
    topoCodigo: 100,
    yValor: 330,
    fonteValor: 64,
    passoPequeno: 1,
    passoGrande: 10,
  },
} as const;

export const BUSCA_VISUAL = {
  /** Altura do número do baú acima dele, em pixels de mundo. */
  alturaNumero: 10,
  fonteNumero: 6,
  fonteRuna: 8,
  /** Luz da Lanterna Binária: círculo aditivo pulsando sobre o baú do meio. */
  lanterna: { cor: 0xfff07a, raio: 10, alfaMin: 0.25, alfaMax: 0.6, pulso: 600 },
  /** Tochas decorativas tremulando na parede acima das pontas da fileira. */
  tochas: { altura: 32, escalaMin: 0.85, alfaMin: 0.7, duracaoMin: 120, duracaoMax: 220 },
} as const;

/** Efeitos comuns às salas de puzzle. */
export const SALA_VISUAL = {
  /** Escurecimento da sala quando o recurso acaba. */
  alfaEscuro: 0.65,
  duracaoEscurecer: 600,
  /** Piscada da porta de saída ao destrancar. */
  duracaoPorta: 300,
  /** Fade da câmera ao entrar e sair de uma sala. */
  duracaoFade: 250,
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
  /** Indicador "MODO APRESENTAÇÃO": discreto (seção 9). */
  alfaIndicador: 0.7,
  /**
   * Objetivo da sala, sob o recurso: fundo escuro para ler por cima do mapa. Com o herói
   * atrás dele (ou a `margemHeroi` px), fica quase transparente para não esconder o mapa.
   */
  objetivo: { largura: 380, fundo: '#14111fd9', padding: 4, margemHeroi: 40, alfaSobHeroi: 0.2 },
  /** Painel de pseudocódigo: canto superior direito, abaixo dos (até 3) itens. */
  painel: { largura: 230, topo: 84, padding: 10, alfa: 0.9, baseInferior: 40 },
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
