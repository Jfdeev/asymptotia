import { APRESENTACAO } from '../config';
import { mochilaGulosa, mochilaOtima, trocoGuloso, trocoOtimo } from '../logic/guloso';
import { avaliarMontagem, contarVoltas, engrenagensUsadas, type Mecanismo, type TipoEngrenagem } from '../logic/lacos';
import { type Vaga } from '../logic/oficina';
import { Fileira, type Lado, ordenarPorInsercao, ordenarPorMergeSort, passadaUnica } from '../logic/ordenacao';
import { heldKarp, vizinhoMaisProximo } from '../logic/tsp';
import type { DefinicaoSala, PuzzleLacos, PuzzleOrdenacao } from '../rooms/tipos';

/**
 * Modo Apresentação: o que "revelar a solução" e "mostrar a ingênua falhando" executam em cada sala.
 * São dados puros; os controladores das salas só os reproduzem, com animação, pelas MESMAS regras do jogo.
 */

/** Operação no modelo de comparação, gravada numa cópia da fileira e repetida na real (gastando energia). */
export type OperacaoFileira =
  | { readonly op: 'comparar'; readonly i: number; readonly j: number }
  | { readonly op: 'trocar'; readonly i: number }
  | { readonly op: 'dividir'; readonly i: number }
  | { readonly op: 'iniciarFusao'; readonly k: number }
  | { readonly op: 'compararFrentes' }
  | { readonly op: 'escolher'; readonly lado: Lado };

export type Plano =
  /** Busca: política, porque o Espírito responde a cada abertura. */
  | { readonly tipo: 'busca'; readonly politica: 'binaria' | 'linear' }
  | { readonly tipo: 'ordenacao'; readonly ops: readonly OperacaoFileira[] }
  /** Sequência de E em vagas (pegar do pedestal, colocar no encaixe); depois, a alavanca. */
  | { readonly tipo: 'lacos'; readonly usos: readonly Vaga[] }
  | { readonly tipo: 'previsao'; readonly palpite: number }
  | { readonly tipo: 'troco'; readonly moedas: readonly number[] }
  | { readonly tipo: 'mochila'; readonly quantidades: readonly number[] }
  /** Ordem dos cristais da fase (o trono no fim é implícito). */
  | { readonly tipo: 'tsp'; readonly ordem: readonly number[] };

/** Fileira que anota cada operação (para repetir depois na sala, com energia de verdade). */
class FileiraGravada extends Fileira {
  readonly ops: OperacaoFileira[] = [];
  override comparar(i: number, j: number): number {
    this.ops.push({ op: 'comparar', i, j });
    return super.comparar(i, j);
  }
  override trocar(i: number): void {
    this.ops.push({ op: 'trocar', i });
    super.trocar(i);
  }
  override dividir(i: number): boolean {
    const dividiu = super.dividir(i);
    if (dividiu) this.ops.push({ op: 'dividir', i });
    return dividiu;
  }
  override iniciarFusao(k: number): void {
    this.ops.push({ op: 'iniciarFusao', k });
    super.iniciarFusao(k);
  }
  override compararFrentes(): Lado {
    this.ops.push({ op: 'compararFrentes' });
    return super.compararFrentes();
  }
  override escolher(lado: Lado): void {
    this.ops.push({ op: 'escolher', lado });
    super.escolher(lado);
  }
}

type Estrategia = (f: Fileira) => void;

function gravar(pesos: readonly number[], estrategia: Estrategia): { ops: OperacaoFileira[]; comparacoes: number } {
  const f = new FileiraGravada(pesos);
  estrategia(f);
  return { ops: f.ops, comparacoes: f.comparacoes };
}

/**
 * Ordenação: na Sala Serena, a passada única; nas outras, Insertion se couber na energia, senão Merge Sort.
 * A ingênua é a primeira entre Insertion e Merge Sort que ESTOURA a energia (2.3: Insertion; 2.4: Merge Sort).
 */
function planosOrdenacao(p: PuzzleOrdenacao, energia: number): { otimo: Plano; ingenuo: Plano | null } {
  const insercao = gravar(p.pesos, ordenarPorInsercao);
  const merge = gravar(p.pesos, ordenarPorMergeSort);
  const otimo = p.exigeProva ? gravar(p.pesos, passadaUnica) : insercao.comparacoes <= energia ? insercao : merge;
  const ingenuo = [insercao, merge].find((e) => e.comparacoes > energia);
  return {
    otimo: { tipo: 'ordenacao', ops: otimo.ops },
    ingenuo: ingenuo ? { tipo: 'ordenacao', ops: ingenuo.ops } : null,
  };
}

/** Todas as montagens que o estoque e a grade permitem (colunas de cima para baixo, coluna A travada se houver). */
export function montagensPossiveis(p: PuzzleLacos): Mecanismo[] {
  const tipos: TipoEngrenagem[] = ['linear', 'dobradora', 'constante'];
  const contar = (lista: readonly TipoEngrenagem[]) =>
    Object.fromEntries(tipos.map((t) => [t, lista.filter((e) => e === t).length])) as Record<TipoEngrenagem, number>;
  const sequencias = (max: number, disp: Record<TipoEngrenagem, number>): TipoEngrenagem[][] => {
    const res: TipoEngrenagem[][] = [[]];
    if (max === 0) return res;
    for (const t of tipos) {
      if (disp[t] === 0) continue;
      for (const resto of sequencias(max - 1, { ...disp, [t]: disp[t] - 1 })) res.push([t, ...resto]);
    }
    return res;
  };
  const resultados: Mecanismo[] = [];
  const porColuna = (k: number, disp: Record<TipoEngrenagem, number>, atual: TipoEngrenagem[][]) => {
    if (k === p.colunas) {
      resultados.push(atual);
      return;
    }
    if (k === 0 && p.travada) {
      porColuna(1, disp, [[...p.travada]]);
      return;
    }
    for (const seq of sequencias(p.niveis, disp)) {
      const resto = { ...disp };
      for (const t of seq) resto[t]--;
      porColuna(k + 1, resto, [...atual, seq]);
    }
  };
  porColuna(0, contar(p.estoque), []);
  return resultados;
}

/** A montagem aceita mais enxuta (menos engrenagens, depois menos voltas), convertida em E nas vagas. */
function planoLacos(p: PuzzleLacos): Plano {
  const aceitas = montagensPossiveis(p).filter((m) => avaliarMontagem(m, p.exigencia).tipo === 'ok');
  const melhor = aceitas.sort(
    (a, b) => engrenagensUsadas(a) - engrenagensUsadas(b) || contarVoltas(a, 64) - contarVoltas(b, 64),
  )[0];
  const usados = new Set<number>();
  const usos: Vaga[] = [];
  melhor.forEach((coluna, c) => {
    if (c === 0 && p.travada) return;
    coluna.forEach((tipo, nivel) => {
      const indice = p.estoque.findIndex((e, i) => e === tipo && !usados.has(i));
      usados.add(indice);
      usos.push({ tipo: 'pedestal', indice }, { tipo: 'encaixe', coluna: c, nivel });
    });
  });
  return { tipo: 'lacos', usos };
}

/**
 * Planos de uma sala (e, no Trono, de uma fase). `ingenuo` é null quando a estratégia ingênua
 * não falha ali (ex.: 1.1, 2.1, 2.2, 4.1, 4.3) ou não há uma (laços, Relógio Selado, Sala do Caos).
 */
export function planosDaSala(def: DefinicaoSala, fase = 0): { otimo: Plano; ingenuo: Plano | null } | null {
  const p = def.puzzle;
  if (!p) return null;
  switch (p.tipo) {
    case 'busca': {
      const n = def.mapa.join('').split('C').length - 1;
      const tocha = def.recurso?.maximo ?? n;
      if (!p.ordenado) return { otimo: { tipo: 'busca', politica: 'linear' }, ingenuo: null };
      return {
        otimo: { tipo: 'busca', politica: 'binaria' },
        ingenuo: n > tocha ? { tipo: 'busca', politica: 'linear' } : null,
      };
    }
    case 'ordenacao':
      return planosOrdenacao(p, def.recurso?.maximo ?? Infinity);
    case 'lacos':
      return { otimo: planoLacos(p), ingenuo: null };
    case 'previsao':
      return { otimo: { tipo: 'previsao', palpite: contarVoltas(p.oculto, p.n) }, ingenuo: null };
    case 'troco': {
      const otimo = trocoOtimo(p.moedas, p.valor) ?? [];
      const guloso = trocoGuloso(p.moedas, p.valor) ?? [];
      return {
        otimo: { tipo: 'troco', moedas: otimo },
        ingenuo: guloso.length > otimo.length ? { tipo: 'troco', moedas: guloso } : null,
      };
    }
    case 'mochila': {
      const otimo = mochilaOtima(p.itens, p.capacidade, p.fracionaria);
      const guloso = mochilaGulosa(p.itens, p.capacidade, p.fracionaria);
      const igual = guloso.every((q, i) => q === otimo[i]);
      return {
        otimo: { tipo: 'mochila', quantidades: otimo },
        ingenuo: igual ? null : { tipo: 'mochila', quantidades: guloso },
      };
    }
    case 'tsp': {
      const { pontos, orcamento } = p.fases[fase];
      const nn = vizinhoMaisProximo(pontos);
      return {
        otimo: { tipo: 'tsp', ordem: heldKarp(pontos).ordem },
        ingenuo: nn.comprimento > orcamento ? { tipo: 'tsp', ordem: nn.ordem } : null,
      };
    }
  }
}

/** Quantos passos animados um plano tem (busca: o pior caso da política). */
export function passosDoPlano(plano: Plano, def: DefinicaoSala): number {
  switch (plano.tipo) {
    case 'busca': {
      const n = def.mapa.join('').split('C').length - 1;
      return plano.politica === 'linear' ? n : Math.floor(Math.log2(n)) + 1;
    }
    case 'ordenacao':
      return plano.ops.length;
    case 'lacos':
      return plano.usos.length + 1;
    case 'previsao':
      return 1;
    case 'troco':
      return plano.moedas.length;
    case 'mochila':
      return plano.quantidades.filter((q) => q > 0).length;
    case 'tsp':
      return plano.ordem.length + 1;
  }
}

/** Intervalo entre passos: cabe no orçamento de tempo da demonstração, entre um mínimo e um máximo. */
export function atrasoDoPasso(passos: number): number {
  const { orcamentoMs, passoMinMs, passoMaxMs } = APRESENTACAO;
  return Math.max(passoMinMs, Math.min(passoMaxMs, Math.floor(orcamentoMs / Math.max(1, passos))));
}

/** Próximo baú (1..n) de uma política de busca: o meio do intervalo, ou o primeiro ainda fechado. */
export function proximaAbertura(
  politica: 'binaria' | 'linear',
  intervalo: { readonly lo: number; readonly hi: number },
  abertos: ReadonlySet<number>,
  n: number,
): number {
  if (politica === 'binaria') return Math.floor((intervalo.lo + intervalo.hi) / 2);
  for (let i = 1; i <= n; i++) if (!abertos.has(i)) return i;
  return n;
}
