/**
 * Todos os textos visíveis do jogo, em pt-BR.
 * Nenhuma cena deve ter texto literal: tudo vem daqui.
 */

export interface Fala {
  readonly falante: string;
  readonly linhas: readonly string[];
}

const SABIO = 'Sábio Bigó';
const NARRADOR = '';

/** Falas acionadas por NPCs, placas e objetos. A chave é referenciada nas salas. */
export const FALAS = {
  sabio_intro: {
    falante: SABIO,
    linhas: [
      'Ah, Lin! Até que enfim. O Rei Exponencial tomou Asymptotia.',
      'O poder dele dobra a cada passo. Nenhum exército que cresce devagar consegue alcançá-lo.',
      'Leve este Grimório. Ele vai registrar cada estratégia que você usar.',
      'Lembre-se: cada sala tem um recurso limitado. Se ele acabar, sua estratégia não escala.',
      'Para aquecer, a porta a leste leva a uma sala de treino. Volte quando quiser.',
    ],
  },
  placa_movimento: {
    falante: NARRADOR,
    linhas: ['Use WASD ou as setas para andar. Dá para andar na diagonal.'],
  },
  placa_interacao: {
    falante: NARRADOR,
    linhas: ['Chegue perto de algo e aperte E ou Espaço para interagir. Experimente o baú logo à frente.'],
  },
  placa_teclas: {
    falante: NARRADOR,
    linhas: ['Esc pausa o jogo. R reinicia a sala atual e devolve o recurso ao máximo.'],
  },
  bau_tutorial: {
    falante: NARRADOR,
    linhas: ['O baú estava vazio. Mas agora você sabe abrir baús!'],
  },
  sala_teste_placa: {
    falante: NARRADOR,
    linhas: [
      'Sala de treino. Cada baú aberto gasta 1 unidade da tocha.',
      'Quando a tocha acabar, aperte R para reiniciar a sala.',
    ],
  },
  tocha_apagada: {
    falante: SABIO,
    linhas: [
      'Sua tocha apagou antes de você terminar.',
      'Aperte R para tentar de novo com a tocha cheia.',
    ],
  },
} as const satisfies Record<string, Fala>;

export type ChaveFala = keyof typeof FALAS;

export const TEXTOS = {
  titulo: {
    nome: 'ASYMPTOTIA',
    subtitulo: 'A Lenda do Rei Exponencial',
    novoJogo: 'Novo Jogo',
    continuar: 'Continuar',
    controles: 'Controles',
    instrucaoMenu: '↑/↓ escolher   Enter/E confirmar',
  },
  pausa: {
    titulo: 'PAUSA',
    continuar: 'Continuar',
    reiniciar: 'Reiniciar sala',
    voltarVila: 'Voltar à vila',
    controles: 'Ver controles',
  },
  controles: {
    titulo: 'CONTROLES',
    linhas: [
      'WASD / setas ... mover',
      'E / Espaço ..... interagir',
      'J .............. usar item',
      'G .............. Grimório',
      'R .............. reiniciar sala',
      'Esc ............ pausa',
      'F2 ............. modo apresentação',
    ],
    fechar: 'Esc / Enter para voltar',
  },
  dialogo: {
    continuar: '[E] continuar',
  },
  prompts: {
    bau: '[E] Abrir',
    porta: '[E] Entrar',
    npc: '[E] Falar',
    placa: '[E] Ler',
  },
  hud: {
    dicas: 'E interagir  ·  R reiniciar  ·  Esc pausa',
  },
  recursos: {
    tocha: 'Tocha',
  },
  salas: {
    vila: 'Vila de Asymptotia',
    sala_teste: 'Sala de Treino',
  },
} as const;
