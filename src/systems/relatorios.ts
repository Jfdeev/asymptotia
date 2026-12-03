import { GRIMORIO, MASMORRA_3, TRONO } from '../config';
import {
  type Fala,
  letraDoPilar,
  TEXTOS,
  TEXTOS_BUSCA,
  TEXTOS_GULOSO,
  TEXTOS_LACOS,
  TEXTOS_ORDENACAO,
  TEXTOS_TRONO,
} from '../data/dialogos';
import { fatorial, heldKarp, type Ponto, vizinhoMaisProximo } from '../logic/tsp';
import {
  type Item,
  mochilaGulosa,
  mochilaOtima,
  type Quantidades,
  trocoGuloso,
  trocoOtimo,
  valorTotal,
} from '../logic/guloso';
import { type Classe, formatar } from '../logic/complexidade';
import {
  avaliarMontagem,
  type AvaliacaoMontagem,
  classeDaColuna,
  classeDe,
  contarVoltas,
  direcaoDoErro,
  type Exigencia,
  type Mecanismo,
  nomeDaColuna,
  pseudocodigo,
} from '../logic/lacos';
import { foiLinear, piorCasoBinaria } from '../logic/busca';
import {
  contarInversoes,
  crescente,
  Fileira,
  ordenarPorMergeSort,
  piorCasoMergeSort,
  piorCasoQuadratico,
  tetoLog2,
} from '../logic/ordenacao';
import { type ClasseBestiario, paginaDoBestiario, type Progresso } from './progresso';

/** Curva de referência do gráfico: y = f(x) amostrada nos inteiros. */
export interface Curva {
  readonly rotulo: string;
  readonly cor: number;
  readonly f: (x: number) => number;
}

export interface DadosGrafico {
  readonly rotuloX: string;
  readonly rotuloY: string;
  readonly xMax: number;
  readonly curvas: readonly Curva[];
  /** Resultado do jogador; ausente quando o gráfico mostra outra grandeza (ex.: totais acumulados). */
  readonly ponto?: { readonly x: number; readonly y: number; readonly rotulo: string };
  readonly escalaY: 'linear' | 'log';
}

export interface LinhaRelatorio {
  readonly rotulo: string;
  /** Número (formatado em pt-BR no Grimório) ou um texto pronto, como a classe exigida. */
  readonly valor: number | string;
  /** Classe Θ da estratégia, quando faz sentido ("Θ(log n)"). */
  readonly classe?: string;
}

/** Tudo o que o Grimório precisa para mostrar o relatório de uma sala. */
export interface DadosRelatorio {
  readonly titulo: string;
  readonly conceito: string;
  readonly linhas: readonly LinhaRelatorio[];
  readonly grafico: DadosGrafico;
  readonly explicacao: string;
  /** Marca do jogador, guardada no Índice (menor é melhor, salvo `marcaMaiorEMelhor`). */
  readonly marca: number;
  /** Mochila: a marca é o valor, e quanto maior melhor. */
  readonly marcaMaiorEMelhor?: boolean;
  /** Classes de complexidade que o jogador encontrou na sala. */
  readonly classes: readonly ClasseBestiario[];
}

export const CORES_CURVAS = {
  linear: 0xe76f51,
  log: 0x2ec4b6,
  quadratica: 0xe9c46a,
  nlogn: 0x8ecae6,
  mecanismo: 0xf4f1de,
} as const;

/** Relatório de uma sala da Masmorra 1. */
export function relatorioBusca(titulo: string, n: number, aberturas: number, ordenado: boolean): DadosRelatorio {
  const otimo = ordenado ? piorCasoBinaria(n) : n;
  const t = TEXTOS.busca;
  return {
    titulo,
    conceito: ordenado ? t.conceitoOrdenado : t.conceitoCaos,
    linhas: [
      { rotulo: t.suas, valor: aberturas },
      { rotulo: t.linear, valor: n, classe: 'Θ(n)' },
      ordenado
        ? { rotulo: t.binaria, valor: otimo, classe: 'Θ(log n)' }
        : { rotulo: t.semOrdem, valor: n, classe: 'Θ(n)' },
    ],
    grafico: {
      rotuloX: TEXTOS.grimorio.eixoX,
      rotuloY: TEXTOS.grimorio.eixoYBusca,
      xMax: Math.ceil(n * GRIMORIO.fatorEixoX),
      curvas: [
        { rotulo: t.curvaLinear, cor: CORES_CURVAS.linear, f: (x) => x },
        { rotulo: t.curvaBinaria, cor: CORES_CURVAS.log, f: (x) => piorCasoBinaria(Math.max(1, Math.floor(x))) },
      ],
      ponto: { x: n, y: aberturas, rotulo: TEXTOS.grimorio.voce },
      escalaY: 'linear',
    },
    explicacao: ordenado ? TEXTOS_BUSCA.explicacaoOrdenado(n, aberturas, otimo) : TEXTOS_BUSCA.explicacaoCaos(n),
    marca: aberturas,
    classes: ordenado ? ['logaritmica', 'linear'] : ['linear'],
  };
}

/**
 * Explicação do Sábio quando a tocha acaba: diagnostica a estratégia usada.
 * Busca linear recebe o texto do pior caso n; as demais, o do intervalo que sobrou.
 */
export function falaFalhaBusca(
  n: number,
  tocha: number,
  aberturas: readonly number[],
  candidatos: number,
  desperdicadas: number,
): Fala {
  const otimo = piorCasoBinaria(n);
  return foiLinear(aberturas)
    ? TEXTOS_BUSCA.falhaLinear(n, tocha, otimo)
    : TEXTOS_BUSCA.falhaGenerica(n, otimo, candidatos, desperdicadas);
}

/** Comparações do Merge Sort numa fileira já ordenada de n pilares (executado no próprio modelo). */
export function mergeSortEmOrdenada(n: number): number {
  const f = new Fileira(crescente(n));
  ordenarPorMergeSort(f);
  return f.comparacoes;
}

/**
 * Relatório de uma sala da Masmorra 2. Na Sala Serena (`serena`), a referência é o melhor caso
 * (passada única, n − 1) contra o Merge Sort rodando na mesma fileira ordenada.
 */
export function relatorioOrdenacao(titulo: string, n: number, comparacoes: number, serena: boolean): DadosRelatorio {
  const t = TEXTOS.ordenacao;
  const quadratico = piorCasoQuadratico(n);
  const merge = piorCasoMergeSort(n);
  const curvas: Curva[] = [
    { rotulo: t.curvaQuadratica, cor: CORES_CURVAS.quadratica, f: (x) => piorCasoQuadratico(x) },
    { rotulo: t.curvaMerge, cor: CORES_CURVAS.nlogn, f: (x) => piorCasoMergeSort(Math.max(1, Math.floor(x))) },
  ];
  const base = {
    titulo,
    grafico: {
      rotuloX: TEXTOS.grimorio.eixoX,
      rotuloY: TEXTOS.grimorio.eixoYOrdenacao,
      xMax: Math.ceil(n * GRIMORIO.fatorEixoX),
      curvas: serena
        ? [...curvas, { rotulo: t.curvaPassada, cor: CORES_CURVAS.linear, f: (x: number) => Math.max(0, x - 1) }]
        : curvas,
      ponto: { x: n, y: comparacoes, rotulo: TEXTOS.grimorio.voce },
      escalaY: 'linear' as const,
    },
    marca: comparacoes,
  };
  if (serena) {
    const mergeAqui = mergeSortEmOrdenada(n);
    return {
      ...base,
      conceito: t.conceitoSerena,
      linhas: [
        { rotulo: t.suas, valor: comparacoes },
        { rotulo: t.passada, valor: n - 1, classe: 'Ω(n)' },
        { rotulo: t.mergeNaFileira, valor: mergeAqui, classe: 'Θ(n log n)' },
      ],
      explicacao: TEXTOS_ORDENACAO.explicacaoSerena(n, comparacoes, mergeAqui),
      classes: ['linear', 'nlogn'],
    };
  }
  return {
    ...base,
    conceito: t.conceito,
    linhas: [
      { rotulo: t.suas, valor: comparacoes },
      { rotulo: t.quadratica, valor: quadratico, classe: 'Θ(n²)' },
      { rotulo: t.merge, valor: merge, classe: 'Θ(n log n)' },
    ],
    explicacao: TEXTOS_ORDENACAO.explicacao(n, comparacoes, quadratico, merge),
    classes: ['nlogn', 'quadratica'],
  };
}

/** Diagnóstico do Sábio quando a energia acaba (ou, na Sala Serena, quando não sobra energia para a prova). */
export function falaFalhaEnergia(f: Fileira, exigeProva: boolean): Fala {
  if (exigeProva) return TEXTOS_ORDENACAO.falhaSemProva(f.n);
  return TEXTOS_ORDENACAO.falhaEnergia(
    f.n,
    f.comparacoes,
    contarInversoes(f.pesos),
    piorCasoQuadratico(f.n),
    piorCasoMergeSort(f.n),
  );
}

/** Diagnóstico ao confirmar uma fileira fora de ordem: mostra o primeiro par trocado. */
export function falaFalhaOrdem(f: Fileira, indice: number): Fala {
  const [a, b] = [f.ordem[indice], f.ordem[indice + 1]];
  return TEXTOS_ORDENACAO.falhaOrdem(letraDoPilar(a.id), a.peso, letraDoPilar(b.id), b.peso);
}

// ---------------------------------------------------------------------------
// Masmorra 3 — Engrenagens do Relojoeiro
// ---------------------------------------------------------------------------

/**
 * Explicação gerada da estrutura do mecanismo, coluna por coluna, e a regra da soma no fim.
 * Ex.: "A coluna A aninha linear ⊃ dobradora: Θ(n log n). A coluna B tem um laço linear: Θ(n).
 *       Somando as colunas, domina o termo que cresce mais rápido: Θ(n log n)."
 */
export function explicarMecanismo(mecanismo: Mecanismo): string {
  const nomes = TEXTOS.lacos.engrenagens;
  const frases = mecanismo.flatMap((coluna, k) => {
    const classe = classeDaColuna(coluna);
    if (classe === null) return [];
    const nome = nomeDaColuna(k);
    const tipos = coluna.map((t) => nomes[t].toLowerCase());
    return [
      coluna.length === 1
        ? TEXTOS_LACOS.colunaUnica(nome, tipos[0], formatar(classe))
        : TEXTOS_LACOS.coluna(nome, tipos.join(' ⊃ '), formatar(classe)),
    ];
  });
  const total = classeDe(mecanismo);
  if (frases.length > 1 && total) frases.push(TEXTOS_LACOS.soma(formatar(total)));
  return frases.join(' ');
}

/**
 * Painel da oficina: a classe da montagem atual ao lado da que a porta pede, o que falta e o código.
 * É o "porquê" ao vivo: cada engrenagem colocada muda a classe, e o jogador vê se já bate.
 */
export function painelDoMecanismo(mecanismo: Mecanismo, exigencia: Exigencia): { titulo: string; linhas: string[] } {
  const t = TEXTOS.lacos;
  const avaliacao = avaliarMontagem(mecanismo, exigencia);
  const classe = classeDe(mecanismo);
  const estado = (() => {
    switch (avaliacao.tipo) {
      case 'vazio':
        return t.estado.vazio;
      case 'ok':
        return t.estado.ok;
      case 'classeErrada':
        return t.estado.classeErrada;
      case 'excessoEngrenagens':
        return t.estado.excessoEngrenagens(avaliacao.maximo);
      case 'colunasInsuficientes':
        return t.estado.colunasInsuficientes(avaliacao.minimo);
    }
  })();
  const codigo = pseudocodigo(mecanismo);
  return {
    titulo: t.painel,
    linhas: [
      t.suaMontagem(classe ? formatar(classe) : '—'),
      t.portaPede(formatar(exigencia.classe)),
      estado,
      '',
      ...(codigo.length > 0 ? codigo : [t.painelVazio]),
    ],
  };
}

/** Fala do Sábio quando a alavanca é puxada e a porta não destrava (não encerra a sala). */
export function falaMontagemRecusada(
  avaliacao: Exclude<AvaliacaoMontagem, { tipo: 'ok' }>,
  mecanismo: Mecanismo,
  exigida: Classe,
): Fala {
  switch (avaliacao.tipo) {
    case 'vazio':
      return TEXTOS_LACOS.avisoVazio();
    case 'excessoEngrenagens':
      return TEXTOS_LACOS.avisoExcesso(avaliacao.usadas, avaliacao.maximo);
    case 'colunasInsuficientes':
      return TEXTOS_LACOS.avisoColunas(avaliacao.usadas, avaliacao.minimo);
    case 'classeErrada':
      return TEXTOS_LACOS.avisoClasse(
        explicarMecanismo(mecanismo),
        formatar(avaliacao.classe),
        formatar(exigida),
        direcaoDoErro(avaliacao.classe, exigida) === 'rapido',
      );
  }
}

/** Páginas do Bestiário que um mecanismo revela: a classe de cada coluna e a do total. */
export function paginasDoMecanismo(mecanismo: Mecanismo): ClasseBestiario[] {
  const classes = [...mecanismo.map(classeDaColuna), classeDe(mecanismo)];
  return classes
    .filter((c): c is Classe => c !== null)
    .map(paginaDoBestiario)
    .filter((p): p is ClasseBestiario => p !== null);
}

/** Gráfico das voltas do mecanismo sobre as curvas de referência (escala log: n² chega a milhões). */
function graficoDoMecanismo(mecanismo: Mecanismo, xMax: number, ponto: NonNullable<DadosGrafico['ponto']>): DadosGrafico {
  const t = TEXTOS.lacos;
  const inteiro = (x: number) => Math.max(1, Math.floor(x));
  return {
    rotuloX: TEXTOS.grimorio.eixoX,
    rotuloY: t.eixoY,
    xMax,
    // O mecanismo vem por último para ser desenhado por cima da referência igual a ele.
    curvas: [
      { rotulo: t.curvaLinear, cor: CORES_CURVAS.linear, f: (x) => x },
      { rotulo: t.curvaNlogn, cor: CORES_CURVAS.nlogn, f: (x) => Math.max(1, x * tetoLog2(inteiro(x))) },
      { rotulo: t.curvaQuadratica, cor: CORES_CURVAS.quadratica, f: (x) => x * x },
      { rotulo: t.curva, cor: CORES_CURVAS.mecanismo, f: (x) => Math.max(1, contarVoltas(mecanismo, inteiro(x))) },
    ],
    ponto,
    escalaY: 'log',
  };
}

/** Relatório das salas 3.1–3.5: voltas para n = 8, 64, 1024, a classe montada e a exigida. */
export function relatorioLacos(titulo: string, mecanismo: Mecanismo, exigida: Classe, ns: readonly number[]): DadosRelatorio {
  const t = TEXTOS.lacos;
  const classe = classeDe(mecanismo)!;
  const nMax = ns[ns.length - 1];
  return {
    titulo,
    conceito: t.conceito,
    linhas: [
      ...ns.map((n, i) => ({
        rotulo: t.voltasPara(n),
        valor: contarVoltas(mecanismo, n),
        classe: i === ns.length - 1 ? formatar(classe) : undefined,
      })),
      { rotulo: t.exigida, valor: formatar(exigida) },
    ],
    grafico: graficoDoMecanismo(mecanismo, Math.ceil(nMax * GRIMORIO.fatorEixoX), {
      x: nMax,
      y: contarVoltas(mecanismo, nMax),
      rotulo: TEXTOS.grimorio.voce,
    }),
    explicacao: explicarMecanismo(mecanismo),
    // Voltas para n = 64: menor é melhor (sem laços supérfluos) e o final soma essas voltas.
    marca: contarVoltas(mecanismo, MASMORRA_3.nsDeTeste[1]),
    classes: paginasDoMecanismo(mecanismo),
  };
}

/** Relatório do Relógio Selado: a previsão do jogador contra as voltas reais. */
export function relatorioPrevisao(titulo: string, oculto: Mecanismo, n: number, tentativasUsadas: number): DadosRelatorio {
  const t = TEXTOS.lacos;
  const resposta = contarVoltas(oculto, n);
  const classe = formatar(classeDe(oculto)!);
  return {
    titulo,
    conceito: t.conceitoPrevisao,
    linhas: [
      { rotulo: t.suaPrevisao, valor: resposta },
      { rotulo: t.voltasReais(n), valor: resposta, classe },
    ],
    grafico: graficoDoMecanismo(oculto, Math.ceil(n * GRIMORIO.fatorEixoX), {
      x: n,
      y: resposta,
      rotulo: TEXTOS.grimorio.voce,
    }),
    explicacao: TEXTOS_LACOS.explicacaoPrevisao(n, resposta, classe),
    marca: tentativasUsadas,
    classes: paginasDoMecanismo(oculto),
  };
}

// ---------------------------------------------------------------------------
// Masmorra 4 — Mercado do Mercador Guloso
// ---------------------------------------------------------------------------

/** Número com até 2 casas, em pt-BR (a mochila fracionária pode valer 233,33). */
export function formatarValor(v: number): string {
  return (Math.round(v * 100) / 100).toLocaleString('pt-BR');
}

/** Fração reduzida: 20/30 → "2/3". */
function fracao(parte: number, total: number): string {
  const mdc = (a: number, b: number): number => (b === 0 ? a : mdc(b, a % b));
  const d = mdc(parte, total);
  return `${parte / d}/${total / d}`;
}

/** "A + B + 2/3 de C": itens levados (por letra), com a fração quando não vai inteiro. */
export function composicaoMochila(itens: readonly Item[], quantidades: Quantidades): string {
  const partes = quantidades.flatMap((q, i) => {
    if (q === 0) return [];
    const letra = letraDoPilar(i);
    return [q === itens[i].peso ? letra : `${fracao(q, itens[i].peso)} de ${letra}`];
  });
  return partes.length === 0 ? '—' : partes.join(' + ');
}

/** "220 (B + C)": valor e composição de uma mochila. */
export function descreverMochila(itens: readonly Item[], quantidades: Quantidades): string {
  return `${formatarValor(valorTotal(itens, quantidades))} (${composicaoMochila(itens, quantidades)})`;
}

/** Fala ao confirmar um troco de soma certa, mas com moedas demais: mostra o ótimo e o guloso. */
export function falaFalhaTroco(dadas: readonly number[], moedas: readonly number[], valor: number): Fala {
  return TEXTOS_GULOSO.falhaTroco(
    dadas.length,
    TEXTOS_GULOSO.moedas(trocoOtimo(moedas, valor) ?? []),
    TEXTOS_GULOSO.moedas(trocoGuloso(moedas, valor) ?? []),
  );
}

/** Fala ao confirmar uma mochila abaixo do exigido: mostra o ótimo e o guloso. */
export function falaFalhaMochila(
  itens: readonly Item[],
  quantidades: Quantidades,
  capacidade: number,
  fracionaria: boolean,
  exigido: number,
): Fala {
  return TEXTOS_GULOSO.falhaMochila(
    formatarValor(valorTotal(itens, quantidades)),
    formatarValor(exigido),
    descreverMochila(itens, mochilaOtima(itens, capacidade, fracionaria)),
    descreverMochila(itens, mochilaGulosa(itens, capacidade, fracionaria)),
  );
}

/**
 * Total de moedas para dar todos os trocos de 1 a x (índice x), por uma estratégia.
 * Valores que a estratégia não consegue pagar não somam nada.
 */
export function moedasAcumuladas(
  moedas: readonly number[],
  xMax: number,
  estrategia: (moedas: readonly number[], valor: number) => number[] | null,
): number[] {
  const total = [0];
  for (let v = 1; v <= xMax; v++) total[v] = total[v - 1] + (estrategia(moedas, v)?.length ?? 0);
  return total;
}

/** Curva a partir de uma tabela por inteiro (o gráfico amostra x quebrados). */
function acumulado(tabela: readonly number[]): (x: number) => number {
  return (x) => tabela[Math.min(tabela.length - 1, Math.max(0, Math.floor(x)))];
}

/** Relatório do balcão: sua solução × gulosa × ótima, e o total de moedas acumulado por valor de troco. */
export function relatorioTroco(titulo: string, dadas: readonly number[], moedas: readonly number[], valor: number): DadosRelatorio {
  const t = TEXTOS.mercado;
  const guloso = trocoGuloso(moedas, valor) ?? [];
  const otimo = trocoOtimo(moedas, valor) ?? [];
  const xMax = Math.ceil(valor * GRIMORIO.fatorEixoX);
  const gulosoEOtimo = guloso.length === otimo.length;
  return {
    titulo,
    conceito: t.conceitoTroco,
    linhas: [
      { rotulo: t.sua, valor: TEXTOS_GULOSO.moedas(dadas) },
      { rotulo: t.gulosa, valor: TEXTOS_GULOSO.moedas(guloso) },
      { rotulo: t.otimaPD, valor: TEXTOS_GULOSO.moedas(otimo) },
    ],
    grafico: {
      rotuloX: t.eixoXTroco,
      rotuloY: t.eixoYTroco,
      xMax,
      // Ótima primeiro e gulosa por cima: quando coincidem (4.1), a gulosa aparece inteira.
      curvas: [
        { rotulo: t.curvaOtima, cor: CORES_CURVAS.log, f: acumulado(moedasAcumuladas(moedas, xMax, trocoOtimo)) },
        { rotulo: t.curvaGulosa, cor: CORES_CURVAS.linear, f: acumulado(moedasAcumuladas(moedas, xMax, trocoGuloso)) },
      ],
      escalaY: 'linear',
    },
    explicacao: gulosoEOtimo
      ? TEXTOS_GULOSO.explicacaoTrocoOtimo()
      : TEXTOS_GULOSO.explicacaoTrocoFalho(TEXTOS_GULOSO.moedas(guloso), TEXTOS_GULOSO.moedas(otimo)),
    marca: dadas.length,
    classes: [],
  };
}

/** Relatório da mochila: seu valor × guloso × ótimo, e o gráfico do valor conforme a capacidade. */
export function relatorioMochila(
  titulo: string,
  itens: readonly Item[],
  quantidades: Quantidades,
  capacidade: number,
  fracionaria: boolean,
): DadosRelatorio {
  const t = TEXTOS.mercado;
  const guloso = mochilaGulosa(itens, capacidade, fracionaria);
  const otimo = mochilaOtima(itens, capacidade, fracionaria);
  const valorCom = (f: typeof mochilaGulosa) => (x: number) => valorTotal(itens, f(itens, Math.floor(x), fracionaria));
  return {
    titulo,
    conceito: t.conceitoMochila,
    linhas: [
      { rotulo: t.sua, valor: descreverMochila(itens, quantidades) },
      { rotulo: t.gulosa, valor: descreverMochila(itens, guloso) },
      { rotulo: fracionaria ? t.otimaFracionaria : t.otimaPD, valor: descreverMochila(itens, otimo) },
    ],
    grafico: {
      rotuloX: t.eixoXMochila,
      rotuloY: t.eixoYMochila,
      xMax: Math.ceil(capacidade * GRIMORIO.fatorEixoX),
      curvas: [
        { rotulo: t.curvaGulosa, cor: CORES_CURVAS.linear, f: valorCom(mochilaGulosa) },
        { rotulo: t.curvaOtima, cor: CORES_CURVAS.log, f: valorCom(mochilaOtima) },
      ],
      ponto: { x: capacidade, y: valorTotal(itens, quantidades), rotulo: TEXTOS.grimorio.voce },
      escalaY: 'linear',
    },
    explicacao: fracionaria
      ? TEXTOS_GULOSO.explicacaoFracionaria()
      : TEXTOS_GULOSO.explicacao01(descreverMochila(itens, guloso), descreverMochila(itens, otimo)),
    marca: valorTotal(itens, quantidades),
    marcaMaiorEMelhor: true,
    classes: [],
  };
}

// ---------------------------------------------------------------------------
// Chefe — Trono do Rei Exponencial
// ---------------------------------------------------------------------------

/** Distância em tiles com uma casa, em pt-BR. */
export function formatarDistancia(d: number): string {
  return d.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
}

/** Quanto uma rota passa do ótimo, em % (0 quando é ótima). */
export function percentualAcima(comprimento: number, otimo: number): number {
  return otimo === 0 ? 0 : ((comprimento - otimo) / otimo) * 100;
}

function descreverRota(comprimento: number, otimo: number): string {
  return `${formatarDistancia(comprimento)} (${TEXTOS_TRONO.acimaDoOtimo(percentualAcima(comprimento, otimo))})`;
}

/** Fala do Rei quando a rota estoura a mana: quanto gastou, o orçamento e o ótimo da fase. */
export function falaAbsorve(gasto: number, orcamento: number, pontos: readonly Ponto[]): Fala {
  return TEXTOS_TRONO.absorve(formatarDistancia(gasto), formatarDistancia(orcamento), formatarDistancia(heldKarp(pontos).comprimento));
}

/**
 * Relatório final do chefe (fase 3): sua rota × ótimo (Held-Karp) × vizinho mais próximo, com o percentual
 * acima do ótimo, e o gráfico de k², 2ᵏ e k! (escala log) com as rotas da fase 3.
 */
export function relatorioTrono(titulo: string, pontos: readonly Ponto[], comprimento: number): DadosRelatorio {
  const t = TEXTOS.trono;
  const otimo = heldKarp(pontos).comprimento;
  const vizinho = vizinhoMaisProximo(pontos).comprimento;
  const k = pontos.length - 1;
  const inteiro = (x: number) => Math.max(1, Math.floor(x));
  return {
    titulo,
    conceito: t.conceito,
    linhas: [
      { rotulo: t.sua, valor: descreverRota(comprimento, otimo) },
      { rotulo: t.otima, valor: formatarDistancia(otimo) },
      { rotulo: t.vizinho, valor: descreverRota(vizinho, otimo) },
    ],
    grafico: {
      rotuloX: t.eixoX,
      rotuloY: t.eixoY,
      xMax: Math.ceil(k * GRIMORIO.fatorEixoX),
      curvas: [
        { rotulo: t.curvaQuadratica, cor: CORES_CURVAS.quadratica, f: (x) => Math.max(1, inteiro(x) ** 2) },
        { rotulo: t.curvaExponencial, cor: CORES_CURVAS.nlogn, f: (x) => 2 ** inteiro(x) },
        { rotulo: t.curvaFatorial, cor: CORES_CURVAS.linear, f: (x) => fatorial(inteiro(x)) },
      ],
      ponto: { x: k, y: fatorial(k) / 2, rotulo: t.pontoFase3 },
      escalaY: 'log',
    },
    explicacao: TEXTOS_TRONO.explicacao(formatarDistancia(comprimento), formatarDistancia(otimo), formatarDistancia(vizinho)),
    marca: comprimento,
    classes: ['exponencial', 'fatorial'],
  };
}

export interface EstatisticasFinais {
  /** null quando o jogador não tem marca naquela masmorra (ex.: pulou pelo Modo Apresentação). */
  readonly aberturas: number | null;
  readonly comparacoes: number | null;
  readonly voltas: number | null;
  readonly distancia: number | null;
}

/** Soma as melhores marcas das salas cujo id começa com o prefixo; null se não há nenhuma. */
function somaDasMarcas(p: Progresso, prefixo: string, excluir: readonly string[] = []): number | null {
  const marcas = Object.entries(p.melhores).filter(([id]) => id.startsWith(prefixo) && !excluir.includes(id));
  return marcas.length === 0 ? null : marcas.reduce((total, [, m]) => total + m, 0);
}

/**
 * Estatísticas do final: aberturas (Cripta), comparações (Templo), voltas para n = 64 (Relojoeiro,
 * sem o Relógio Selado, cuja marca é de tentativas) e a distância da rota final (Trono).
 */
export function estatisticasFinais(p: Progresso): EstatisticasFinais {
  return {
    aberturas: somaDasMarcas(p, 'm1_'),
    comparacoes: somaDasMarcas(p, 'm2_'),
    voltas: somaDasMarcas(p, 'm3_', ['m3_s6']),
    distancia: p.melhores[TRONO.id] ?? null,
  };
}

