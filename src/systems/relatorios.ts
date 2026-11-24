import { GRIMORIO } from '../config';
import { type Fala, letraDoPilar, TEXTOS, TEXTOS_BUSCA, TEXTOS_ORDENACAO } from '../data/dialogos';
import { foiLinear, piorCasoBinaria } from '../logic/busca';
import {
  contarInversoes,
  crescente,
  Fileira,
  ordenarPorMergeSort,
  piorCasoMergeSort,
  piorCasoQuadratico,
} from '../logic/ordenacao';
import type { ClasseBestiario } from './progresso';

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
  readonly valor: number;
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

export const CORES_CURVAS = { linear: 0xe76f51, log: 0x2ec4b6, quadratica: 0xe9c46a, nlogn: 0x8ecae6 } as const;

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
