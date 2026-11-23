import { GRIMORIO } from '../config';
import { type Fala, TEXTOS, TEXTOS_BUSCA } from '../data/dialogos';
import { foiLinear, piorCasoBinaria } from '../logic/busca';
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

export const CORES_CURVAS = { linear: 0xe76f51, log: 0x2ec4b6 } as const;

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
      rotuloY: TEXTOS.grimorio.eixoY,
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
