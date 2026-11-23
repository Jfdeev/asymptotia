/**
 * Todos os textos visíveis do jogo, em pt-BR.
 * Nenhuma cena deve ter texto literal: tudo vem daqui.
 * Textos que dependem de números da partida são funções.
 */

export interface Fala {
  readonly falante: string;
  readonly linhas: readonly string[];
}

const SABIO = 'Sábio Bigó';
const NARRADOR = '';

/** Falas acionadas por NPCs, placas, objetos e eventos. A chave é referenciada nas salas. */
export const FALAS = {
  sabio_intro: {
    falante: SABIO,
    linhas: [
      'Ah, Lin! Até que enfim. O Rei Exponencial tomou Asymptotia.',
      'O poder dele dobra a cada passo. Nenhum exército que cresce devagar consegue alcançá-lo.',
      'Leve este Grimório. Ele vai registrar cada estratégia que você usar. Abra-o com G.',
      'Lembre-se: cada sala tem um recurso limitado. Se ele acabar, sua estratégia não escala.',
      'A porta a leste leva à Cripta dos Baús. Comece por lá.',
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
    linhas: ['Esc pausa o jogo. R reinicia a sala atual e devolve o recurso ao máximo. G abre o Grimório.'],
  },
  bau_tutorial: {
    falante: NARRADOR,
    linhas: ['O baú estava vazio. Mas agora você sabe abrir baús!'],
  },
  porta_trancada: {
    falante: NARRADOR,
    linhas: ['A porta está trancada. A chave está em algum destes baús.'],
  },
  m1_s1_entrada: {
    falante: SABIO,
    linhas: [
      'Esta é a Cripta dos Baús. Os baús estão numerados em ordem crescente, e um deles guarda a chave.',
      'Cada baú aberto gasta 1 unidade da tocha. Num baú vazio aparece uma runa:',
      '▲ quer dizer que a chave está num baú de número maior; ▼, num de número menor.',
      'Cuidado: um Espírito Travesso muda a chave de lugar, sempre de acordo com as runas. Ele joga contra você.',
    ],
  },
  m1_s2_entrada: {
    falante: SABIO,
    linhas: ['Agora são 16 baús, e a tocha só dura 5 aberturas. Abrir um por um não vai dar.'],
  },
  m1_s3_entrada: {
    falante: SABIO,
    linhas: [
      'Sessenta e quatro baús e uma tocha para 7 aberturas.',
      'Se cada abertura descartar metade dos candidatos: 64 → 32 → 16 → 8 → 4 → 2 → 1.',
    ],
  },
  m1_s4_entrada: {
    falante: SABIO,
    linhas: [
      'A Sala do Caos. Os números destes baús estão fora de ordem.',
      'Repare: a Lanterna Binária não acende aqui, e as runas não dizem nada.',
      'Sem ordem, um baú aberto não diz nada sobre os outros. Não dá para descartar metade.',
    ],
  },
  m1_s1_dica: {
    falante: SABIO,
    linhas: ['Toda runa descarta um lado inteiro. Nunca abra um baú que as runas já descartaram.'],
  },
  m1_s2_dica: {
    falante: SABIO,
    linhas: [
      'E se você começar pelo meio?',
      'Abra o baú do meio dos candidatos. Qualquer que seja a runa, metade dos baús sai do jogo.',
    ],
  },
  m1_s3_dica: {
    falante: SABIO,
    linhas: [
      'Anote o intervalo que ainda pode ter a chave, por exemplo de 1 a 64.',
      'Abra sempre o baú do meio desse intervalo e corte o intervalo ao meio conforme a runa.',
    ],
  },
  m1_s4_dica: {
    falante: SABIO,
    linhas: ['Aqui não há atalho: sem ordem, é preciso olhar baú por baú.'],
  },
  lanterna_ganha: {
    falante: SABIO,
    linhas: [
      'Você ganhou a Lanterna Binária!',
      'Em salas de busca, ela ilumina o baú do meio dos candidatos que ainda restam.',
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
    tentarDeNovo: 'Tentar de novo',
    verDica: 'Ver dica',
  },
  prompts: {
    bau: '[E] Abrir',
    porta: '[E] Entrar',
    npc: '[E] Falar',
    placa: '[E] Ler',
  },
  hud: {
    dicas: 'E interagir  ·  G Grimório  ·  R reiniciar  ·  Esc pausa',
    lanterna: 'Lanterna Binária',
  },
  recursos: {
    tocha: 'Tocha',
  },
  runas: {
    maior: '▲',
    menor: '▼',
    nada: '·',
  },
  salas: {
    vila: 'Vila de Asymptotia',
    m1_s1: 'Cripta dos Baús — Sala 1.1',
    m1_s2: 'Cripta dos Baús — Sala 1.2',
    m1_s3: 'Cripta dos Baús — Sala 1.3',
    m1_s4: 'Cripta dos Baús — Sala do Caos',
  } as Readonly<Record<string, string>>,
  grimorio: {
    titulo: 'GRIMÓRIO',
    relatorio: 'Relatório',
    fechar: '[G/Esc] fechar',
    indice: 'Salas concluídas',
    nenhumaSala: 'Nenhuma sala concluída ainda.',
    melhorMarca: (marca: number) => `melhor: ${marca}`,
    bestiario: 'Bestiário das Complexidades',
    bloqueado: '???',
    eixoX: 'n',
    eixoY: 'aberturas',
    voce: 'você',
  },
  bestiario: {
    constante: 'O(1)',
    logaritmica: 'O(log n)',
    linear: 'O(n)',
    nlogn: 'O(n log n)',
    quadratica: 'O(n²)',
    exponencial: 'O(2ⁿ)',
    fatorial: 'O(n!)',
  },
  busca: {
    conceitoOrdenado: 'Busca binária e o argumento do adversário',
    conceitoCaos: 'Pré-condição: busca binária exige entrada ordenada',
    suas: 'Suas aberturas',
    linear: 'Pior caso ingênuo (linear)',
    binaria: 'Pior caso da busca binária',
    semOrdem: 'Melhor possível sem ordem',
    curvaLinear: 'linear: n',
    curvaBinaria: 'binária: ⌊log₂ n⌋+1',
  },
} as const;

/** Textos dinâmicos da Masmorra 1. */
export const TEXTOS_BUSCA = {
  falhaLinear: (n: number, tocha: number, otimo: number): Fala => ({
    falante: SABIO,
    linhas: [
      `Você abriu os baús um por um. Com ${n} baús, o pior caso exige ${n} aberturas, mas sua tocha só tinha ${tocha}.`,
      `Se cada abertura descartar metade dos candidatos, ${otimo} bastam: ⌊log₂ ${n}⌋ + 1 = ${otimo}.`,
    ],
  }),
  falhaGenerica: (n: number, otimo: number, restantes: number, desperdicadas: number): Fala => ({
    falante: SABIO,
    linhas: [
      `Sua tocha apagou com ${restantes} baús ainda possíveis.` +
        (desperdicadas > 0 ? ` Você abriu ${desperdicadas} baú(s) que as runas já tinham descartado.` : ''),
      `Abrindo sempre o baú do meio dos candidatos, cada abertura descarta metade: ⌊log₂ ${n}⌋ + 1 = ${otimo} aberturas bastam.`,
    ],
  }),
  explicacaoOrdenado: (n: number, aberturas: number, otimo: number): string =>
    (aberturas <= otimo
      ? `Você achou a chave em ${aberturas} aberturas, dentro do pior caso da busca binária (${otimo}). `
      : `Você achou a chave em ${aberturas} aberturas; a busca binária garante no máximo ${otimo}. `) +
    `O Espírito Travesso sempre escondia a chave no lado com mais baús, então cada abertura descartou no máximo metade. ` +
    `Por isso nenhuma estratégia garante menos que ⌊log₂ ${n}⌋ + 1 = ${otimo}: a busca é Θ(log n), contra Θ(n) da linear.`,
  explicacaoCaos: (n: number): string =>
    `Sem ordem, abrir um baú não diz nada sobre os outros, e o Espírito pôde deixar a chave no último. ` +
    `O pior caso é abrir todos os ${n}: Θ(n). A busca binária só funciona porque a entrada ordenada permite descartar metade: ` +
    `ordenação é uma pré-condição, não um detalhe.`,
} as const;
