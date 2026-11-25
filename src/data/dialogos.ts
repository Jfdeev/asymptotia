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
      'As portas a leste levam às masmorras, de cima para baixo, e abrem uma depois da outra.',
      'A primeira leva à Cripta dos Baús. Comece por lá.',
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
  porta_trancada_pilares: {
    falante: NARRADOR,
    linhas: ['A porta está trancada. Ela abre quando os pilares estiverem do mais leve ao mais pesado.'],
  },
  porta_selada: {
    falante: NARRADOR,
    linhas: ['Um selo mantém esta porta fechada. Ela só abre depois que você vencer a masmorra anterior.'],
  },
  m2_s1_entrada: {
    falante: SABIO,
    linhas: [
      'O Templo dos Pilares. Cada pilar tem um peso, mas os véus escondem qual.',
      'No Altar da Balança você compara dois pilares: ela só diz qual é o mais pesado, e cada comparação gasta 1 de energia.',
      'Trocar dois pilares vizinhos é grátis. Deixe a fileira do mais leve ao mais pesado e confirme.',
    ],
  },
  m2_s2_entrada: {
    falante: SABIO,
    linhas: [
      'Oito pilares e 28 de energia: exatamente n(n−1)/2, o número de pares.',
      'Comparar vizinhos e trocar, como no Bubble ou no Insertion Sort, cabe no pior caso.',
    ],
  },
  m2_s3_entrada: {
    falante: SABIO,
    linhas: [
      'Dezesseis pilares, quase todos fora do lugar, e só 56 de energia.',
      'Comparar vizinhos aqui custaria mais do que você tem. Use a Espada Divisora: J, de frente para a fileira.',
      'Depois, o Altar da Fusão junta dois segmentos ordenados comparando só as frentes.',
    ],
  },
  m2_s4_entrada: {
    falante: SABIO,
    linhas: [
      'A Sala Serena. Só 7 de energia para 8 pilares.',
      'Para confirmar, você precisa provar a ordem: comparar cada pilar com o vizinho.',
    ],
  },
  m2_s1_dica: {
    falante: SABIO,
    linhas: ['Compare dois vizinhos; se o da esquerda for o mais pesado, troque. Repita até não sobrar par fora de ordem.'],
  },
  m2_s2_dica: {
    falante: SABIO,
    linhas: [
      'Insertion Sort: pegue o próximo pilar e vá trocando para a esquerda enquanto ele for mais leve que o vizinho.',
      'Nunca compare duas vezes o mesmo par: o histórico da Balança guarda tudo.',
    ],
  },
  m2_s3_dica: {
    falante: SABIO,
    linhas: [
      'Divida a fileira com a Espada até cada segmento ter 1 pilar: um pilar sozinho já está ordenado.',
      'Depois funda segmentos vizinhos de mesmo tamanho: 1+1, 2+2, 4+4, 8+8. No máximo 49 comparações.',
    ],
  },
  m2_s4_dica: {
    falante: SABIO,
    linhas: [
      'Compare cada pilar só com o vizinho da direita: A com B, B com C, e assim por diante.',
      'Se nenhum par estiver fora de ordem, a fileira já está ordenada. Esse é o melhor caso: Ω(n).',
    ],
  },
  ordenacao_sem_prova: {
    falante: SABIO,
    linhas: ['Ainda não. Você só pode confirmar depois de comparar cada par de vizinhos e ver que estão em ordem.'],
  },
  espada_ganha: {
    falante: SABIO,
    linhas: [
      'Você ganhou a Espada Divisora!',
      'De frente para uma fileira, aperte J para partir o segmento ao meio.',
      'Dividir até sobrar 1 pilar e depois fundir: isso é o Merge Sort.',
    ],
  },
  encaixe_travado: {
    falante: NARRADOR,
    linhas: ['Esta coluna está travada. As engrenagens dela não saem do lugar.'],
  },
  porta_trancada_mecanismo: {
    falante: NARRADOR,
    linhas: ['A porta está presa ao mecanismo. Monte as engrenagens e puxe a alavanca de teste.'],
  },
  m3_s1_entrada: {
    falante: SABIO,
    linhas: [
      'As Engrenagens do Relojoeiro. Cada engrenagem é um laço de código.',
      'Azul é um laço linear: for i in 1..n, n voltas. Cinza repete 3 vezes. Verde dobra o contador: ⌈log₂ n⌉ voltas.',
      'Pegue uma engrenagem com E e coloque num encaixe. Empilhar na mesma coluna é aninhar laços; colunas diferentes rodam uma depois da outra.',
      'O painel à direita mostra o código que você montou. Puxe a alavanca para testar. Esta porta pede Θ(n).',
    ],
  },
  m3_s2_entrada: {
    falante: SABIO,
    linhas: ['Esta porta pede Θ(n²). Lembre: laços em sequência somam; laços aninhados multiplicam.'],
  },
  m3_s3_entrada: {
    falante: SABIO,
    linhas: ['Agora a engrenagem verde aparece. Esta porta pede Θ(n log n).'],
  },
  m3_s4_entrada: {
    falante: SABIO,
    linhas: ['Θ(log n), com no máximo 2 engrenagens. Um laço que dobra o contador chega a n bem rápido.'],
  },
  m3_s5_entrada: {
    falante: SABIO,
    linhas: [
      'A coluna A já está travada com um laço linear. Esta porta pede Θ(n²), usando as duas colunas.',
      'Repare no que acontece com o termo n quando a outra coluna cresce mais rápido.',
    ],
  },
  m3_s6_entrada: {
    falante: SABIO,
    linhas: [
      'O Relógio Selado. O mecanismo está escondido; só o código aparece no painel.',
      'Gire o mostrador e preveja quantas voltas ele dá para n = 16. Você tem 3 tentativas.',
    ],
  },
  m3_s1_dica: {
    falante: SABIO,
    linhas: ['Uma engrenagem azul sozinha numa coluna já é Θ(n). As cinzas só somam ou multiplicam por constantes.'],
  },
  m3_s2_dica: {
    falante: SABIO,
    linhas: ['Empilhe as duas azuis na MESMA coluna: um for dentro do outro dá n · n = n².'],
  },
  m3_s3_dica: {
    falante: SABIO,
    linhas: ['Empilhe uma azul e uma verde na mesma coluna: n · log n.'],
  },
  m3_s4_dica: {
    falante: SABIO,
    linhas: ['Uma verde sozinha já é Θ(log n). Duas verdes empilhadas dariam log² n, que cresce mais rápido.'],
  },
  m3_s5_dica: {
    falante: SABIO,
    linhas: ['Na coluna B, empilhe duas azuis: n² + n ainda é Θ(n²), porque n² domina.'],
  },
  m3_s6_dica: {
    falante: SABIO,
    linhas: [
      'O for externo gira n = 16 vezes. Para cada uma, o while dobra j de 1 até chegar a 16: 1, 2, 4, 8, ou seja, 4 voltas.',
      'Total: 16 · 4 = 64 voltas. É o n log n do Merge Sort, agora visto como código.',
    ],
  },
  engrenagemMestra_ganha: {
    falante: SABIO,
    linhas: [
      'Você ganhou a Engrenagem Mestra!',
      'Quem lê um laço e já sabe quanto ele custa não precisa mais girar engrenagens às cegas.',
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
    pilar: '[J] Dividir',
    balanca: '[E] Balança',
    fusao: '[E] Fundir',
    encaixe: '[E] Encaixe',
    pedestal: '[E] Engrenagem',
    alavanca: '[E] Alavanca',
    mostrador: '[E] Mostrador',
  },
  hud: {
    dicas: 'E interagir  ·  G Grimório  ·  R reiniciar  ·  Esc pausa',
    selo: '★',
  },
  itens: {
    grimorio: 'Grimório',
    lanterna: 'Lanterna Binária',
    espada: 'Espada Divisora',
    engrenagemMestra: 'Engrenagem Mestra',
  },
  recursos: {
    tocha: 'Tocha',
    energia: 'Energia',
    tentativas: 'Tentativas',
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
    m2_s1: 'Templo dos Pilares — Sala 2.1',
    m2_s2: 'Templo dos Pilares — Sala 2.2',
    m2_s3: 'Templo dos Pilares — Sala 2.3',
    m2_s4: 'Templo dos Pilares — Sala Serena',
    m3_s1: 'Engrenagens do Relojoeiro — Sala 3.1',
    m3_s2: 'Engrenagens do Relojoeiro — Sala 3.2',
    m3_s3: 'Engrenagens do Relojoeiro — Sala 3.3',
    m3_s4: 'Engrenagens do Relojoeiro — Sala 3.4',
    m3_s5: 'Engrenagens do Relojoeiro — Sala 3.5',
    m3_s6: 'Engrenagens do Relojoeiro — Relógio Selado',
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
    eixoYBusca: 'aberturas',
    eixoYOrdenacao: 'comparações',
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
  lacos: {
    painel: 'Código do mecanismo',
    painelVazio: '(mecanismo vazio)',
    carregando: 'Nas mãos:',
    engrenagens: { linear: 'Linear', dobradora: 'Dobradora', constante: 'Constante' },
    conceito: 'Análise de laços: regras da soma e do produto',
    conceitoPrevisao: 'Contar operações lendo o código',
    voltasPara: (n: number) => `Voltas para n = ${n}`,
    exigida: 'Exigida pela porta',
    suaPrevisao: 'Sua previsão',
    voltasReais: (n: number) => `Voltas reais (n = ${n})`,
    tituloAlavanca: 'ALAVANCA DE TESTE',
    tituloMostrador: 'MOSTRADOR DO RELÓGIO',
    montada: 'Montagem',
    passou: 'A porta destrava!',
    naoPassou: 'A porta continua presa.',
    fecharAlavanca: '[E] continuar',
    ajudaMostrador: '←/→ ±1   ↑/↓ ±10   E confirmar   Esc sair',
    previsao: (n: number) => `Voltas para n = ${n}:`,
    curva: 'seu mecanismo',
    curvaLinear: 'n',
    curvaNlogn: 'n log n',
    curvaQuadratica: 'n²',
    eixoY: 'voltas',
  },
  ordenacao: {
    conceito: 'Ordenação por comparação e divisão e conquista',
    conceitoSerena: 'Melhor caso: provar a ordem custa Ω(n)',
    suas: 'Suas comparações',
    quadratica: 'Bubble/Insertion (pior caso)',
    merge: 'Merge Sort (pior caso)',
    passada: 'Passada única (melhor caso)',
    mergeNaFileira: 'Merge Sort nesta fileira',
    curvaQuadratica: 'n(n−1)/2',
    curvaMerge: 'Merge Sort (pior caso)',
    curvaPassada: 'passada: n−1',
  },
  balanca: {
    tituloBalanca: 'ALTAR DA BALANÇA',
    tituloFusao: 'ALTAR DA FUSÃO',
    energia: (atual: number, maximo: number) => `Energia: ${atual}/${maximo}`,
    ajudaBalanca: '←/→ cursor   E pôr na balança   T trocar com o da direita   C confirmar   Esc sair',
    ajudaEscolhaFusao: '←/→ escolher a fronteira   E fundir os dois segmentos   Esc sair',
    ajudaFusao: 'C comparar as frentes   ← frente da esquerda   → frente da direita',
    semSegmentos: 'Só há um segmento. Divida a fileira com a Espada (J) primeiro.',
    historico: 'Histórico',
    comparacao: (pesado: string, leve: string) => `${pesado} > ${leve}`,
    frenteMaisLeve: (letra: string) => `Frente mais leve: ${letra}`,
    esquerda: 'Esquerda',
    direita: 'Direita',
    resultado: 'Resultado',
    trocaProibida: 'Esses pilares estão em segmentos diferentes.',
    marcado: (letra: string) => `${letra} está na balança. Escolha o outro pilar.`,
    oculto: '?',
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

/** Letra que identifica um pilar (o id é fixo; a posição muda com as trocas). */
export function letraDoPilar(id: number): string {
  return String.fromCharCode('A'.charCodeAt(0) + id);
}

/** Textos dinâmicos da Masmorra 2. */
export const TEXTOS_ORDENACAO = {
  falhaEnergia: (n: number, comparacoes: number, inversoes: number, quadratico: number, merge: number): Fala => ({
    falante: SABIO,
    linhas: [
      `A energia acabou depois de ${comparacoes} comparações, e a fileira ainda tem ${inversoes} par(es) fora de ordem.`,
      `Comparar vizinho a vizinho pode exigir n(n−1)/2 = ${quadratico} comparações com ${n} pilares.`,
      `Dividindo e fundindo (Merge Sort), ${merge} bastam no pior caso.`,
    ],
  }),
  falhaOrdem: (antes: string, pesoAntes: number, depois: string, pesoDepois: number): Fala => ({
    falante: SABIO,
    linhas: [
      `Os véus caíram: ${antes} pesa ${pesoAntes} e está antes de ${depois}, que pesa ${pesoDepois}.`,
      'A fileira não estava em ordem crescente. Sem comparar, a ordem é só um palpite.',
    ],
  }),
  falhaSemProva: (n: number): Fala => ({
    falante: SABIO,
    linhas: [
      'A energia acabou antes de você comparar todos os vizinhos.',
      `Provar que ${n} pilares estão em ordem exige n − 1 = ${n - 1} comparações: cada pilar com o seguinte, sem repetir.`,
    ],
  }),
  explicacao: (n: number, comparacoes: number, quadratico: number, merge: number): string =>
    `Você ordenou ${n} pilares com ${comparacoes} comparações. ` +
    `Comparar vizinhos (Bubble/Insertion) pode exigir n(n−1)/2 = ${quadratico}: Θ(n²). ` +
    `Dividir ao meio e fundir (Merge Sort) nunca passa de ${merge}: Θ(n log n), e nenhum algoritmo por comparação faz melhor no pior caso.`,
  explicacaoSerena: (n: number, comparacoes: number, merge: number): string =>
    `Você provou a ordem com ${comparacoes} comparações. Numa fileira já ordenada, a passada única gasta n − 1 = ${n - 1}: ` +
    `é o melhor caso, Ω(n), pois cada pilar precisa ser comparado ao menos uma vez. ` +
    `O Merge Sort gastaria ${merge} aqui: o algoritmo certo depende da entrada.`,
} as const;

/** Textos dinâmicos da Masmorra 3. */
export const TEXTOS_LACOS = {
  coluna: (nome: string, engrenagens: string, classe: string): string =>
    `A coluna ${nome} aninha ${engrenagens}: ${classe}.`,
  colunaUnica: (nome: string, engrenagem: string, classe: string): string =>
    `A coluna ${nome} tem um laço ${engrenagem}: ${classe}.`,
  soma: (classe: string): string => `Somando as colunas, domina o termo que cresce mais rápido: ${classe}.`,
  avisoVazio: (): Fala => ({ falante: SABIO, linhas: ['O mecanismo está vazio. Coloque engrenagens nos encaixes antes de puxar a alavanca.'] }),
  avisoClasse: (explicacao: string, montada: string, exigida: string, rapido: boolean): Fala => ({
    falante: SABIO,
    linhas: [
      explicacao,
      `Sua montagem é ${montada}, mas a porta pede ${exigida}. Ela cresce ${rapido ? 'rápido' : 'devagar'} demais.`,
    ],
  }),
  avisoExcesso: (usadas: number, maximo: number): Fala => ({
    falante: SABIO,
    linhas: [`Você usou ${usadas} engrenagens; esta porta aceita no máximo ${maximo}.`],
  }),
  avisoColunas: (usadas: number, minimo: number): Fala => ({
    falante: SABIO,
    linhas: [`Esta porta exige ${minimo} colunas em uso; a sua montagem usa ${usadas}.`],
  }),
  /**
   * Dica progressiva do Relógio Selado: a 1ª dá a direção e a ideia geral;
   * a 2ª fica concreta com o n da sala, sem entregar o produto.
   */
  errouPrevisao: (palpite: number, direcao: 'maior' | 'menor', restantes: number, erros: number, n: number): Fala => ({
    falante: SABIO,
    linhas: [
      `${palpite} não é a resposta: o mecanismo gira ${direcao === 'maior' ? 'mais' : 'menos'} que isso.`,
      erros === 1
        ? direcao === 'maior'
          ? 'Lembre que o while roda inteiro para CADA volta do for: as contagens se multiplicam.'
          : 'O while não vai até n: ele dobra j, então chega a n em ⌈log₂ n⌉ passos.'
        : `O for externo gira n = ${n} vezes. Para cada uma, conte quantas vezes o while dobra j, de 1 até chegar a ${n}.`,
      `Restam ${restantes} tentativa(s).`,
    ],
  }),
  falhaPrevisao: (n: number, resposta: number): Fala => ({
    falante: SABIO,
    linhas: [
      'As tentativas acabaram e o relógio continua selado.',
      `Para n = ${n}, o for gira ${n} vezes e o while ⌈log₂ ${n}⌉ vezes dentro de cada uma: ${resposta} voltas.`,
    ],
  }),
  explicacaoPrevisao: (n: number, resposta: number, classe: string): string =>
    `O laço externo gira n = ${n} vezes; o interno dobra j até n, então gira ⌈log₂ ${n}⌉ vezes a cada passo. ` +
    `Aninhados, multiplicam: ${resposta} voltas, ${classe}. Ler o código e contar as operações é a análise de algoritmos.`,
} as const;
