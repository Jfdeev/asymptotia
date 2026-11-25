import { GRIMORIO } from '../config';
import { type Fala, letraDoPilar, TEXTOS, TEXTOS_BUSCA, TEXTOS_LACOS, TEXTOS_ORDENACAO } from '../data/dialogos';
import { type Classe, formatar } from '../logic/complexidade';
import {
  type AvaliacaoMontagem,
  classeDaColuna,
  classeDe,
  contarVoltas,
  direcaoDoErro,
  engrenagensUsadas,
  type Mecanismo,
  nomeDaColuna,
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
import { type ClasseBestiario, paginaDoBestiario } from './progresso';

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
  readonly ponto: { readonly x: number; readonly y: number; readonly rotulo: string };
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
  /** Marca do jogador (menor é melhor), guardada no Índice. */
  readonly marca: number;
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
function graficoDoMecanismo(mecanismo: Mecanismo, xMax: number, ponto: DadosGrafico['ponto']): DadosGrafico {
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
    marca: engrenagensUsadas(mecanismo),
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
