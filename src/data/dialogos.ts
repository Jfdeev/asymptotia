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
const MERCADOR = 'Mercador Guloso';
const REI = 'Rei Exponencial';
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
      'Quando as quatro estiverem vencidas, a porta a oeste leva ao Trono do Rei.',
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
      'Esqueceu como fazer? Aperte H: o Grimório mostra o passo a passo da técnica desta sala.',
    ],
  },
  m1_s2_entrada: {
    falante: SABIO,
    linhas: ['Agora são 16 baús, e a tocha só dura 5 aberturas. Abrir um por um não vai dar.'],
  },
  m1_s3_entrada: {
    falante: SABIO,
    linhas: [
      'Trinta e dois baús e uma tocha para 6 aberturas.',
      'Se cada abertura descartar metade dos candidatos: 32 → 16 → 8 → 4 → 2 → 1.',
      'A luz amarela da Lanterna marca o baú do meio dos candidatos. Abra-o e veja a luz pular para o meio do que sobrou.',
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
      'Na próxima sala, siga a luz: cada abertura corta os candidatos pela metade.',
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
      'Esqueceu como fazer? Aperte H: o Grimório mostra o passo a passo da técnica desta sala.',
    ],
  },
  m2_s2_entrada: {
    falante: SABIO,
    linhas: [
      'Seis pilares e 15 de energia: exatamente n(n−1)/2, o número de pares.',
      'Comparar vizinhos e trocar, como no Bubble ou no Insertion Sort, cabe no pior caso.',
    ],
  },
  m2_s3_entrada: {
    falante: SABIO,
    linhas: [
      'Oito pilares, quase todos fora do lugar, e só 20 de energia.',
      'Comparar vizinhos aqui custaria mais do que você tem. Use a Espada Divisora: J, de frente para a fileira.',
      'Depois, o Altar da Fusão junta dois segmentos ordenados comparando só as frentes.',
    ],
  },
  m2_s4_entrada: {
    falante: SABIO,
    linhas: [
      'A Sala Serena. Só 5 de energia para 6 pilares.',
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
      'Depois funda segmentos vizinhos de mesmo tamanho: 1+1, 2+2, 4+4. No máximo 17 comparações.',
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
      'As Engrenagens do Relojoeiro. Aqui as portas são fechaduras de COMPLEXIDADE.',
      'O mecanismo é um programa: cada engrenagem é um laço, e cada volta é uma operação. A porta não quer um número de voltas: quer o RITMO em que as voltas crescem quando n aumenta.',
      'Azul (Linear) é for i in 1..n: n voltas. Verde (Dobradora) dobra um contador até n: ⌈log₂ n⌉ voltas. Cinza (Constante) repete 3 vezes, não importa o n.',
      'Empilhar na MESMA coluna põe um laço dentro do outro: as voltas se multiplicam. Colunas DIFERENTES rodam uma depois da outra: as voltas se somam.',
      'Pegue engrenagens com E e encaixe. O painel à direita mostra o código, a classe da sua montagem e a que a porta pede. Quando baterem, puxe a alavanca.',
      'Esta porta pede Θ(n): voltas que crescem junto com n. Com n = 8 são cerca de 8; com n = 1024, cerca de 1024.',
      'Esqueceu como fazer? Aperte H: o Grimório mostra o passo a passo da técnica desta sala.',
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
  porta_trancada_mercado: {
    falante: NARRADOR,
    linhas: ['A porta só abre para quem resolver o negócio desta loja.'],
  },
  mercador: {
    falante: MERCADOR,
    linhas: [
      'Bem-vindo ao meu mercado! Aqui eu sempre pego o que parece melhor AGORA. Nunca volto atrás.',
      'Leve esta Bússola Gulosa, de graça. Nos balcões e nas mochilas, aperte B e ela faz a escolha gulosa por você.',
      'Às vezes ela acerta. Às vezes... bem, aí é problema seu!',
    ],
  },
  mercador_de_novo: {
    falante: MERCADOR,
    linhas: ['A Bússola já é sua. Siga-a quando quiser; só não reclame se ela errar!'],
  },
  bussola_ganha: {
    falante: SABIO,
    linhas: [
      'Você ganhou a Bússola Gulosa!',
      'Ela sempre aponta a escolha que parece melhor no momento. Descubra quando isso basta e quando não basta.',
    ],
  },
  m4_s1_entrada: {
    falante: SABIO,
    linhas: [
      'O Mercado do Mercador Guloso. Converse com ele antes de ir ao balcão.',
      'No balcão, dê 87 de troco com o MENOR número de moedas. Clique nas moedas ou use ←/→ e E.',
      'Esqueceu como fazer? Aperte H: o Grimório mostra o passo a passo da técnica desta sala.',
    ],
  },
  m4_s2_entrada: {
    falante: SABIO,
    linhas: ['Moedas alienígenas: 1, 3 e 4. Dê 6 de troco com o menor número de moedas. Será que a Bússola acerta?'],
  },
  m4_s3_entrada: {
    falante: SABIO,
    linhas: [
      'Uma mochila que aguenta 50. As poções podem ser despejadas em parte: dá para levar só um pouco de uma.',
      'A porta pede valor 240.',
    ],
  },
  m4_s4_entrada: {
    falante: SABIO,
    linhas: ['Os mesmos itens, mas agora são relíquias inteiras: ou leva, ou não leva. A porta pede 220.'],
  },
  m4_s5_entrada: {
    falante: SABIO,
    linhas: ['Mochila de 15 e cinco relíquias. A porta só abre com o maior valor possível.'],
  },
  m4_s1_dica: {
    falante: SABIO,
    linhas: ['Com estas moedas, pegar sempre a maior que cabe funciona. Experimente a Bússola (B).'],
  },
  m4_s2_dica: {
    falante: SABIO,
    linhas: ['A moeda 4 parece ótima, mas deixa 2 para pagar com 1 + 1. E se você usasse duas moedas de 3?'],
  },
  m4_s3_dica: {
    falante: SABIO,
    linhas: ['Comece pelo que vale mais por unidade de peso e despeje até encher. Na fracionária, isso é ótimo.'],
  },
  m4_s4_dica: {
    falante: SABIO,
    linhas: ['O melhor valor por peso deixa um buraco que nada preenche. Compare as combinações que enchem a mochila.'],
  },
  m4_s5_dica: {
    falante: SABIO,
    linhas: ['Esqueça a relíquia de melhor razão: duas relíquias médias juntas enchem exatamente a mochila.'],
  },
  rei_intro: {
    falante: REI,
    linhas: [
      'Então você chegou ao meu trono. Meu poder dobra a cada passo; o seu cresce devagar.',
      'Toque todos os cristais e volte ao trono. A mana mede a distância da sua rota, na ordem em que tocar os cristais.',
      'Se a rota passar do orçamento, eu absorvo a mana e você recomeça. Quatro cristais: só 12 rotas. Fácil demais.',
      'E não espere que eu fique parado: meus projéteis vão te empurrar e atordoar. Não custam mana, mas atrapalham o caminho.',
    ],
  },
  rei_fase2: {
    falante: REI,
    linhas: [
      'Sorte. Agora são 7 cristais: 7!/2 = 2.520 rotas.',
      'Cada cristal a mais multiplica as rotas. Isso é crescimento FATORIAL, mais rápido até que o exponencial.',
    ],
  },
  rei_fase3: {
    falante: REI,
    linhas: [
      'Doze cristais: 239.500.800 rotas. Encontrar a melhor é NP-difícil; ninguém conhece um algoritmo eficiente.',
      'Repare: VERIFICAR o tamanho de uma rota é rápido, O(k). ENCONTRAR a menor é que explode.',
      'Veja eu calcular a rota perfeita testando todas!',
    ],
  },
  rei_final: {
    falante: REI,
    linhas: [
      'Impossível! Uma heurística gulosa... e a rota coube!',
      'O caixeiro-viajante é NP-difícil, e a versão de decisão ("existe rota menor que L?") é NP-completa.',
      'Se alguém achar um algoritmo polinomial para ele, resolve TODOS os problemas de NP: é a questão P vs NP.',
      'Enquanto ninguém responde, usamos heurísticas: rápidas, nem sempre ótimas, muitas vezes boas o bastante.',
    ],
  },
  trono_dica: {
    falante: SABIO,
    linhas: [
      'A mana conta só a ordem: trono, cristais e de volta ao trono. Cuidado para não encostar num cristal fora de hora.',
      'Na última fase, siga a Bússola Gulosa: ela aponta o cristal mais próximo do ÚLTIMO que você tocou.',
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
      'B .............. seguir a Bússola',
      'G .............. Grimório',
      'H .............. técnica da sala (passo a passo)',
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
    balcao: '[E] Balcão',
    mochila: '[E] Mochila',
    mercador: '[E] Falar',
  },
  hud: {
    dicas: 'E interagir  ·  H técnica  ·  G Grimório  ·  R reiniciar  ·  Esc pausa  ·  F2 apresentação',
    selo: '★',
  },
  itens: {
    grimorio: 'Grimório',
    lanterna: 'Lanterna Binária',
    espada: 'Espada Divisora',
    engrenagemMestra: 'Engrenagem Mestra',
    bussola: 'Bússola Gulosa',
  },
  recursos: {
    tocha: 'Tocha',
    energia: 'Energia',
    tentativas: 'Tentativas',
    mana: 'Mana',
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
    m4_s1: 'Mercado do Mercador Guloso — Sala 4.1',
    m4_s2: 'Mercado do Mercador Guloso — Moedas Alienígenas',
    m4_s3: 'Mercado do Mercador Guloso — Sala 4.3',
    m4_s4: 'Mercado do Mercador Guloso — Sala 4.4',
    m4_s5: 'Mercado do Mercador Guloso — Sala 4.5',
    trono: 'Trono do Rei Exponencial',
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
    tecnicas: 'Técnicas',
    nenhumaTecnica: 'Nenhuma técnica ainda. Entre numa masmorra para aprender a primeira.',
    ajudaPaginas: '←/→ página   ↑/↓ técnica   G/H/Esc fechar',
    quando: 'Quando usar',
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
  trono: {
    fase: (n: number, total: number) => `Fase ${n}/${total}`,
    cristais: (n: number, k: number) => `Cristais: ${n}/${k}`,
    rota: (d: string) => `Rota até agora: ${d}`,
    tituloForcaBruta: 'O REI CALCULA A ROTA PERFEITA',
    botaoForcaBruta: '[Calcular a rota perfeita (força bruta)]',
    pularForcaBruta: 'Esc pular',
    fecharForcaBruta: '[E] continuar',
    testadas: (n: string, total: string) => `Rotas testadas: ${n} de ${total}`,
    taxa: (n: string) => `Taxa: ${n} rotas por segundo`,
    melhorAteAgora: (v: string) => `Melhor rota até agora: ${v}`,
    estimativa: (k: number, tempo: string) => `Para testar as ${k}!/2 rotas de ${k} cristais: ~${tempo}`,
    extrapolacao: 'Na mesma velocidade, com mais cristais:',
    linhaExtrapolada: (k: number, rotas: string, tempo: string) => `${k} cristais (${rotas} rotas): ~${tempo}`,
    conclusao: 'A Bússola escolhe cada cristal num instante. A força bruta cresce como k!.',
    conceito: 'Caixeiro-viajante: NP-difícil, explosão fatorial e heurísticas',
    sua: 'Sua rota',
    otima: 'Ótima (Held-Karp)',
    vizinho: 'Vizinho mais próximo (Bússola)',
    eixoX: 'k (cristais)',
    eixoY: 'operações',
    curvaQuadratica: 'k²',
    curvaExponencial: '2ᵏ',
    curvaFatorial: 'k!',
    pontoFase3: 'fase 3',
  },
  apresentacao: {
    indicador: 'MODO APRESENTAÇÃO',
    titulo: 'MODO APRESENTAÇÃO',
    revelar: 'Revelar a solução desta sala',
    ingenua: 'Mostrar a estratégia ingênua falhando',
    sair: 'Sair do modo apresentação',
    irPara: 'Ir para:',
    fase: (nome: string, n: number) => `${nome} — fase ${n}`,
    ajuda: '↑/↓ escolher   ←/→ página   Enter confirmar   F2/Esc fechar',
    pagina: (atual: number, total: number) => `página ${atual}/${total}`,
  },
  fim: {
    titulo: 'O REI FOI REDUZIDO',
    subtitulo: 'Por uma redução polinomial, o Rei Exponencial virou... um problema que você já sabia resolver.',
    licoes: 'O que você aprendeu',
    licao1: 'Busca binária: Θ(log n), e o adversário prova que não dá para menos.',
    licao2: 'Ordenação por comparação: dividir e conquistar leva a Θ(n log n).',
    licao3: 'Análise de laços: em sequência somam, aninhados multiplicam.',
    licao4: 'Gulosos: ótimos quando a escolha gulosa é segura; senão, programação dinâmica.',
    licao5: 'Caixeiro-viajante: as rotas crescem como k!; verificar é fácil, achar a melhor não tem método rápido conhecido (P vs NP). Heurísticas ajudam.',
    estatisticas: 'Suas marcas',
    aberturas: (v: string) => `Aberturas de baú (Cripta): ${v}`,
    comparacoes: (v: string) => `Comparações (Templo): ${v}`,
    voltas: (v: string) => `Voltas para n = 64 (Relojoeiro): ${v}`,
    distancia: (v: string) => `Distância da rota final (Trono): ${v}`,
    semMarca: '—',
    creditos: 'Equipe: João Felipe Soares · Vithor dos Santos · Paulo Ricardo',
    voltar: '[Enter] voltar ao título',
  },
  mercado: {
    tituloBalcao: 'BALCÃO DO TROCO',
    tituloMochila: 'MOCHILA',
    troco: (valor: number) => `Troco: ${valor}`,
    dado: (valor: number) => `Dado: ${valor}`,
    faltam: (valor: number) => `Faltam: ${valor}`,
    moedasDadas: 'Moedas dadas:',
    nenhuma: '(nenhuma)',
    ajudaBalcao: '←/→ moeda   E dar   X devolver a última   C confirmar   Esc sair',
    ajudaMochila01: '↑/↓ item   E pôr/tirar   C confirmar   Esc sair',
    ajudaMochilaFracionaria: '↑/↓ item   →/E despejar   ← devolver   C confirmar   Esc sair',
    bussola: '[B] Seguir a Bússola',
    capacidade: (peso: number, capacidade: number) => `Peso: ${peso}/${capacidade}`,
    valor: (valor: string) => `Valor: ${valor}`,
    colunasItens: ['item', 'peso', 'valor', 'valor/peso'],
    conceitoTroco: 'Algoritmos gulosos: o troco',
    conceitoMochila: 'Algoritmos gulosos: a mochila',
    sua: 'Sua solução',
    gulosa: 'Gulosa (Bússola)',
    otimaPD: 'Ótima (PD)',
    otimaFracionaria: 'Ótima (gulosa fracionária)',
    eixoXTroco: 'troco',
    eixoYTroco: 'moedas para dar os trocos de 1 a x',
    eixoXMochila: 'capacidade',
    eixoYMochila: 'valor',
    curvaGulosa: 'gulosa',
    curvaOtima: 'ótima',
  },
  lacos: {
    painel: 'Código do mecanismo',
    suaMontagem: (classe: string) => `Sua montagem: ${classe}`,
    portaPede: (classe: string) => `A porta pede: ${classe}`,
    estado: {
      vazio: '→ coloque engrenagens nos encaixes',
      ok: '→ bate! Puxe a alavanca',
      classeErrada: '→ ainda não bate com a porta',
      excessoEngrenagens: (maximo: number) => `→ engrenagens demais (máx. ${maximo})`,
      colunasInsuficientes: (minimo: number) => `→ use ${minimo} colunas`,
    },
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

/** Textos dinâmicos da Masmorra 4. */
export const TEXTOS_GULOSO = {
  moedas: (moedas: readonly number[]): string =>
    moedas.length === 0 ? '—' : `${moedas.length} (${moedas.join(' + ')})`,
  avisoSoma: (soma: number, valor: number): Fala => ({
    falante: SABIO,
    linhas: [`As moedas somam ${soma}, mas o troco é ${valor}. Acerte a soma antes de confirmar.`],
  }),
  avisoExcesso: (peso: number, capacidade: number): Fala => ({
    falante: SABIO,
    linhas: [`A mochila pesa ${peso}, mas só aguenta ${capacidade}. Tire alguma coisa antes de confirmar.`],
  }),
  falhaTroco: (usadas: number, otimo: string, guloso: string): Fala => ({
    falante: SABIO,
    linhas: [
      `O troco está certo, mas com ${usadas} moedas. Dá para pagar com menos: ${otimo}.`,
      `A escolha gulosa dá ${guloso}: ela pega a maior moeda primeiro e não volta atrás. Com estas moedas, isso não é seguro.`,
    ],
  }),
  falhaMochila: (valor: string, exigido: string, otimo: string, guloso: string): Fala => ({
    falante: SABIO,
    linhas: [
      `A mochila vale ${valor}, e a porta pede ${exigido}.`,
      `O melhor possível é ${otimo}. A escolha gulosa por valor/peso daria ${guloso}.`,
    ],
  }),
  explicacaoTrocoOtimo: (): string =>
    'Neste sistema de moedas a escolha gulosa é ótima: pegar a maior moeda que cabe nunca atrapalha ' +
    '(propriedade da escolha gulosa), e o que sobra é o mesmo problema, menor (subestrutura ótima).',
  explicacaoTrocoFalho: (guloso: string, otimo: string): string =>
    `Aqui a escolha gulosa falha: pegar a maior moeda primeiro dá ${guloso}, mas o ótimo é ${otimo}. ` +
    'A subestrutura ótima continua valendo, só que a escolha gulosa não é segura: a programação dinâmica ' +
    'testa todas as moedas para cada valor e acha o mínimo.',
  explicacaoFracionaria: (): string =>
    'Na mochila fracionária, encher pelo maior valor por unidade de peso é ótimo: se sobra espaço, ' +
    'despejar mais do melhor item nunca piora (propriedade da escolha gulosa), e o espaço restante é o mesmo problema menor.',
  explicacao01: (guloso: string, otimo: string): string =>
    `Na mochila 0/1 não dá para levar um pedaço: a melhor razão valor/peso pode deixar um buraco inútil. ` +
    `A Bússola chega a ${guloso}; o ótimo, ${otimo}, vem da programação dinâmica, que testa levar ou não cada item ` +
    'para cada capacidade (a subestrutura ótima continua valendo; a escolha gulosa, não).',
} as const;

/** Textos dinâmicos do Trono. */
export const TEXTOS_TRONO = {
  absorve: (gasto: string, orcamento: string, otimo: string): Fala => ({
    falante: REI,
    linhas: [
      `Sua rota já gastou ${gasto} e o orçamento era ${orcamento}. Essa mana agora é minha!`,
      `Existe rota de ${otimo}. Pense na ordem antes de sair correndo. Recomece a fase.`,
    ],
  }),
  /** Percentual a mais que o ótimo: "+3,2%". */
  acimaDoOtimo: (percentual: number): string =>
    `+${percentual.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}%`,
  explicacao: (sua: string, otimo: string, vizinho: string): string =>
    `Sua rota mediu ${sua}; a melhor possível, achada pelo Held-Karp, mede ${otimo}; o vizinho mais próximo, ${vizinho}. ` +
    'O Held-Karp é programação dinâmica sobre subconjuntos, O(k²·2ᵏ): exato, mas exponencial. A força bruta é pior, k!. ' +
    'Por isso, para muitos cristais, usamos heurísticas como a Bússola: rápidas e quase sempre boas, sem garantia de ótimo.',
} as const;

/** Técnicas do Grimório: o passo a passo de cada algoritmo, do jeito que se aplica no jogo. */
export interface Tecnica {
  readonly titulo: string;
  /** Quando a técnica serve (e o custo dela). */
  readonly quando: string;
  readonly passos: readonly string[];
}

export const TECNICAS = {
  busca_linear: {
    titulo: 'Busca linear',
    quando: 'Funciona em qualquer ordem, mas no pior caso abre todos os n baús: Θ(n). Use quando os baús estão fora de ordem.',
    passos: [
      'Comece pelo primeiro baú.',
      'Abra um por um, da esquerda para a direita.',
      'Pare quando achar a chave.',
    ],
  },
  busca_binaria: {
    titulo: 'Busca binária',
    quando: 'Só com os baús em ordem. Cada abertura descarta metade: ⌊log₂ n⌋ + 1 aberturas no pior caso, Θ(log n).',
    passos: [
      'Guarde o intervalo de candidatos: no começo, do baú 1 ao último.',
      'Abra o baú do MEIO do intervalo (a Lanterna Binária o ilumina).',
      'Runa ▲: a chave está à direita; o intervalo passa a começar logo depois desse baú.',
      'Runa ▼: a chave está à esquerda; o intervalo passa a terminar logo antes dele.',
      'Repita com o novo intervalo até achar a chave. Nunca abra um baú fora do intervalo.',
    ],
  },
  insertion_sort: {
    titulo: 'Insertion Sort (vizinho a vizinho)',
    quando: 'Simples e bom para fileiras pequenas. Pior caso n(n−1)/2 comparações: Θ(n²).',
    passos: [
      'Pense na fileira em duas partes: a da esquerda já ordenada (começa só com o 1º pilar) e o resto.',
      'Pegue o primeiro pilar do resto.',
      'Na Balança, ponha ele e o vizinho da ESQUERDA (E em um, E no outro).',
      'Se ele for o mais leve, troque os dois (T) e compare de novo com o novo vizinho da esquerda.',
      'Quando o vizinho da esquerda for o mais leve (ou ele chegar ao início), passe ao próximo pilar.',
      'Quando todos passarem, confirme (C).',
    ],
  },
  merge_sort: {
    titulo: 'Merge Sort (dividir e fundir)',
    quando:
      'Quando comparar vizinhos gasta energia demais. A ideia: juntar duas fileiras JÁ ordenadas é barato; então quebre tudo em pedaços de 1 pilar e vá juntando. Com 8 pilares, no máximo 17 comparações.',
    passos: [
      'DIVIDIR: perto de um pilar, aperte J. O segmento dele parte ao meio (8 → 4 + 4). Repita em cada pedaço até sobrarem 8 pedaços de 1 pilar.',
      'Um pilar sozinho já está em ordem. Agora é só juntar.',
      'FUNDIR: no Altar da Fusão, escolha com ←/→ a fronteira entre dois pedaços vizinhos de mesmo tamanho e aperte E.',
      'Os dois pedaços estão em ordem, então o mais leve de todos é uma das duas FRENTES. Compare as frentes (C) e mande a mais leve para o resultado (← esquerda, → direita).',
      'Repita com as novas frentes. Quando um lado esvaziar, o resto do outro entra de graça.',
      'Ordem: quatro fusões 1 + 1, duas 2 + 2 e uma 4 + 4. Com um só pedaço, confirme na Balança (C).',
    ],
  },
  passada_unica: {
    titulo: 'Passada única (provar a ordem)',
    quando: 'Quando a fileira talvez já esteja em ordem. Custa exatamente n − 1 comparações: o melhor caso, Ω(n).',
    passos: [
      'Compare o 1º pilar com o 2º, o 2º com o 3º, e assim por diante: cada um só com o vizinho da direita.',
      'Não repita nenhum par: a energia é exatamente n − 1.',
      'Se em todo par o da esquerda for o mais leve, a fileira está provada em ordem: confirme (C).',
    ],
  },
  lacos: {
    titulo: 'Contar laços (somar e multiplicar)',
    quando:
      'As portas da oficina pedem uma CLASSE de crescimento: como o número de voltas (operações) cresce quando n aumenta. Monte o programa que tem exatamente essa classe; o painel mostra a sua e a da porta.',
    passos: [
      'Cada engrenagem é um laço: azul (Linear) gira n vezes, verde (Dobradora) ⌈log₂ n⌉, cinza (Constante) 3.',
      'Na MESMA coluna, uma engrenagem fica dentro da outra: multiplique (n · n = n²; n · log n = n log n).',
      'Colunas DIFERENTES rodam uma depois da outra: some e fique com o termo que cresce mais rápido (n² + n = Θ(n²)).',
      'Constantes não mudam a classe: 3 · n continua Θ(n).',
      'Monte, confira o código no painel e puxe a alavanca.',
    ],
  },
  prever_lacos: {
    titulo: 'Prever as voltas de um código',
    quando: 'No Relógio Selado: só o código aparece, e é preciso contar as voltas para um n.',
    passos: [
      'Conte quantas vezes o laço de FORA gira para o n dado (for i in 1..n gira n vezes).',
      'Conte quantas vezes o laço de DENTRO gira a cada volta do de fora (um while que dobra j de 1 até n gira ⌈log₂ n⌉ vezes).',
      'Laços aninhados: multiplique. Laços em sequência: some.',
      'Gire o mostrador até o resultado e confirme.',
    ],
  },
  troco_guloso: {
    titulo: 'Troco guloso (Bússola)',
    quando: 'Ótimo com as moedas comuns (1, 5, 10, 25, 50, 100). Com outros sistemas pode falhar.',
    passos: [
      'Dê a MAIOR moeda que ainda cabe no que falta.',
      'Repita até faltar zero.',
      'A Bússola (B) faz exatamente isso, passo a passo.',
    ],
  },
  troco_pd: {
    titulo: 'Troco ótimo (pensar adiante)',
    quando: 'Quando a maior moeda leva a mais moedas no total (ex.: moedas 1, 3 e 4).',
    passos: [
      'Antes de pegar a maior moeda, olhe o que sobra depois dela.',
      'Para cada moeda que cabe, conte quantas moedas faltariam para pagar o resto.',
      'Escolha a moeda que leva ao MENOR total: 6 = 3 + 3 (2 moedas), não 4 + 1 + 1 (3).',
      'É o que a programação dinâmica faz: resolve todos os valores menores primeiro e reaproveita.',
    ],
  },
  mochila_fracionaria: {
    titulo: 'Mochila fracionária',
    quando: 'Quando dá para levar só um pedaço de um item (poções). Aqui a escolha gulosa é ótima.',
    passos: [
      'Olhe a coluna valor/peso de cada item.',
      'Ponha inteiro o item de maior valor/peso, depois o seguinte, e assim por diante.',
      'Quando o próximo não couber inteiro, despeje só a parte que cabe (→ despeja, ← devolve).',
    ],
  },
  mochila_01: {
    titulo: 'Mochila 0/1',
    quando: 'Quando os itens não se partem (relíquias). O guloso por valor/peso pode deixar espaço vazio e perder.',
    passos: [
      'Esqueça a ordem valor/peso: procure combinações que ENCHAM a mochila (ou quase).',
      'Para cada combinação que cabe, some os valores.',
      'Fique com a de maior valor (ex.: B + C = 220, contra A + B = 160).',
      'A programação dinâmica faz isso sem testar tudo: para cada capacidade, decide levar ou não cada item.',
    ],
  },
  rota_planejada: {
    titulo: 'Planejar a rota (caixeiro-viajante)',
    quando: 'Fases 1 e 2 do Trono: poucos cristais, orçamento perto do ótimo.',
    passos: [
      'Olhe a arena inteira antes de sair do trono.',
      'Evite cruzar o próprio caminho: uma rota que se cruza quase sempre pode encurtar.',
      'Percorra os cristais "em volta", como um contorno, e volte ao trono.',
      'Ande desviando: encostar num cristal fora de hora muda a ordem da rota.',
    ],
  },
  vizinho_proximo: {
    titulo: 'Vizinho mais próximo (Bússola)',
    quando: 'Fase 3 do Trono: com 12 cristais há 239.500.800 rotas; uma heurística rápida basta.',
    passos: [
      'Do último ponto da rota (no começo, o trono), vá ao cristal mais próximo ainda não tocado.',
      'Repita até tocar todos e volte ao trono.',
      'A seta da Bússola aponta sempre esse próximo cristal.',
    ],
  },
} as const satisfies Record<string, Tecnica>;

export type TecnicaId = keyof typeof TECNICAS;

/** Objetivo de cada sala na HUD: o que é preciso para a porta abrir (os números vêm da sala). */
export const TEXTOS_OBJETIVO = {
  vila: 'Objetivo: fale com o Sábio (E) e entre nas portas a leste, de cima para baixo.',
  busca: (n: number, tocha: number) =>
    `Objetivo: ache a chave entre ${n} baús abrindo no máximo ${tocha}. As runas dizem para que lado ela está.`,
  caos: (n: number) => `Objetivo: ache a chave entre ${n} baús. Eles estão fora de ordem: as runas não ajudam.`,
  ordenar: (n: number) => `Objetivo: deixe os ${n} pilares do mais leve ao mais pesado e confirme na Balança (C).`,
  ordenarComEspada: (n: number) =>
    `Objetivo: ordene os ${n} pilares do mais leve ao mais pesado. Comparar vizinhos não cabe na energia: divida com a Espada (J) e funda no Altar da Fusão.`,
  prova: (n: number) => `Objetivo: prove que os ${n} pilares já estão em ordem, comparando cada um com o vizinho, e confirme.`,
  lacos: (classe: string, maxEngrenagens?: number, colunasMinimas?: number) =>
    `Objetivo: a porta só abre se as voltas do mecanismo crescerem como ${classe} quando n aumenta. Monte e puxe a alavanca.` +
    (maxEngrenagens ? ` Use no máximo ${maxEngrenagens} engrenagens.` : '') +
    (colunasMinimas ? ` Use ${colunasMinimas} colunas.` : ''),
  previsao: (n: number) => `Objetivo: leia o código no painel e preveja no mostrador quantas voltas ele dá para n = ${n}.`,
  troco: (valor: number) => `Objetivo: dê ${valor} de troco no balcão com o MENOR número de moedas possível.`,
  mochila: (capacidade: number, exigido: string, fracionaria: boolean) =>
    `Objetivo: encha a mochila (aguenta ${capacidade}) com valor de pelo menos ${exigido}.` +
    (fracionaria ? ' Dá para levar só parte de uma poção.' : ' Os itens não se partem.'),
  tsp: () =>
    'Objetivo: toque todos os cristais e volte ao trono antes de a mana (a distância da rota) acabar. Desvie dos projéteis do Rei: atordoam, mas não gastam mana.',
} as const;
