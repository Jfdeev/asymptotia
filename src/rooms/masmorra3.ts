import { MASMORRA_3 } from '../config';
import { type ChaveFala, TEXTOS } from '../data/dialogos';
import type { TipoEngrenagem } from '../logic/lacos';
import type { Celula, DefinicaoSala } from './tipos';

/**
 * Oficina com um mecanismo de `colunas` × `niveis` encaixes (m), a alavanca de teste (A)
 * e `pedestais` com as engrenagens disponíveis (p). Ex.: 2 × 3 com 3 pedestais:
 *
 *   ############
 *   #..........#
 *   #..m..m....#   ← nível 0 (laço externo)
 *   #..m..m....#
 *   #..m..m..A.#   ← nível 2 (laço interno) e a alavanca
 *   V..P.......D   ← corredor: V volta, D segue (trancada até a montagem passar)
 *   #..........#
 *   #..p.p.p...#   ← pedestais
 *   #..........#
 *   ############
 *
 * Colunas a 3 tiles de distância e pedestais numa fileira própria: cada vaga tem uma célula
 * livre onde ela é o alvo mais próximo, sem empate com as vizinhas.
 */
export function oficinaMapa(colunas: number, niveis: number, pedestais: number): string[] {
  for (const [nome, v] of [
    ['colunas', colunas],
    ['niveis', niveis],
    ['pedestais', pedestais],
  ] as const) {
    if (!Number.isInteger(v) || v < 1) throw new RangeError(`${nome} deve ser inteiro ≥ 1; recebido ${v}`);
  }
  const xAlavanca = 3 + 3 * colunas;
  const largura = Math.max(xAlavanca + 3, 3 + 2 * pedestais + 1);
  const linha = (marcas: Readonly<Record<number, string>>) =>
    `#${Array.from({ length: largura - 2 }, (_, i) => marcas[i + 1] ?? '.').join('')}#`;
  const colunasX = Array.from({ length: colunas }, (_, k) => 3 + 3 * k);
  const vazia = linha({});

  const niveisMapa = Array.from({ length: niveis }, (_, n) =>
    linha({
      ...Object.fromEntries(colunasX.map((x) => [x, 'm'])),
      ...(n === niveis - 1 ? { [xAlavanca]: 'A' } : {}),
    }),
  );
  const pedestaisMapa = linha(Object.fromEntries(Array.from({ length: pedestais }, (_, i) => [3 + 2 * i, 'p'])));
  return [
    '#'.repeat(largura),
    vazia,
    ...niveisMapa,
    `V..P${'.'.repeat(largura - 5)}D`,
    vazia,
    pedestaisMapa,
    vazia,
    '#'.repeat(largura),
  ];
}

/** Sala do Relógio Selado: só o mostrador (M) e as portas. */
export function relogioMapa(): string[] {
  return ['##########', '#........#', '#...M....#', 'V..P.....D', '#........#', '##########'];
}

/**
 * Coluna e nível de cada encaixe a partir das posições no mapa:
 * colunas da esquerda para a direita, níveis de cima (laço externo) para baixo.
 */
export function posicoesNaGrade(encaixes: readonly Celula[]): { coluna: number; nivel: number }[] {
  const xs = [...new Set(encaixes.map((e) => e.col))].sort((a, b) => a - b);
  return encaixes.map((e) => {
    const ys = encaixes.filter((o) => o.col === e.col).map((o) => o.lin).sort((a, b) => a - b);
    return { coluna: xs.indexOf(e.col), nivel: ys.indexOf(e.lin) };
  });
}

const salas = MASMORRA_3.salas;
const { colunas, niveis } = MASMORRA_3.grade;

const LEGENDA = {
  '#': 'parede',
  '.': 'chao',
  P: 'spawn',
  m: 'encaixe',
  p: 'pedestal',
  A: 'alavanca',
  M: 'mostrador',
  V: 'porta',
  D: 'porta',
} as const;

/** As seis salas das Engrenagens do Relojoeiro, encadeadas: vila → 3.1 → … → 3.6 → vila. */
export const masmorra3: readonly DefinicaoSala[] = salas.map((s, i): DefinicaoSala => {
  const comum = {
    id: s.id,
    nome: TEXTOS.salas[s.id],
    legenda: LEGENDA,
    destinos: { V: i === 0 ? 'vila' : salas[i - 1].id, D: i === salas.length - 1 ? 'vila' : salas[i + 1].id },
    falaEntrada: `${s.id}_entrada` as ChaveFala,
    dica: `${s.id}_dica` as ChaveFala,
    concedeItem: s.id === MASMORRA_3.salaDaEngrenagem ? ('engrenagemMestra' as const) : undefined,
  };
  if (s.tipo === 'previsao') {
    return {
      ...comum,
      mapa: relogioMapa(),
      recurso: { tipo: 'tentativas', maximo: s.tentativas },
      puzzle: { tipo: 'previsao', oculto: s.oculto, n: s.n, saida: 'D' },
    };
  }
  const travada: readonly TipoEngrenagem[] | undefined = 'travada' in s ? s.travada : undefined;
  return {
    ...comum,
    mapa: oficinaMapa(colunas, niveis, s.pedestais.length),
    puzzle: {
      tipo: 'lacos',
      exigencia: {
        classe: s.exige,
        maxEngrenagens: 'maxEngrenagens' in s ? s.maxEngrenagens : undefined,
        colunasMinimas: 'colunasMinimas' in s ? s.colunasMinimas : undefined,
      },
      colunas,
      niveis,
      estoque: s.pedestais,
      travada,
      saida: 'D',
    },
  };
});
