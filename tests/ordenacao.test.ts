import { describe, expect, it } from 'vitest';
import { MASMORRA_2 } from '../src/config';
import { mulberry32 } from '../src/logic/aleatorio';
import {
  contarInversoes,
  crescente,
  desfechoAoConfirmar,
  Fileira,
  fundirSegmento,
  limiteFusao,
  ordenarPorInsercao,
  ordenarPorMergeSort,
  passadaUnica,
  permutacaoComInversoes,
  permutacaoDesordenada,
  piorCasoMergeSort,
  piorCasoQuadratico,
  primeiroParForaDeOrdem,
  provaImpossivel,
  tetoLog2,
} from '../src/logic/ordenacao';
import { pesosIniciais } from '../src/rooms/masmorra2';

const sala = (id: string) => MASMORRA_2.salas.find((s) => s.id === id)!;

describe('contas da tabela 7.2', () => {
  it('pior caso quadrático n(n−1)/2', () => {
    expect([4, 8, 16].map(piorCasoQuadratico)).toEqual([6, 28, 120]);
  });

  it('⌈log₂ n⌉', () => {
    expect([1, 2, 3, 4, 5, 8, 9, 16].map(tetoLog2)).toEqual([0, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('pior caso do Merge Sort: 16 → 49, 8 → 17, 4 → 5, 1 → 0', () => {
    expect([16, 8, 4, 1].map(piorCasoMergeSort)).toEqual([49, 17, 5, 0]);
  });

  it('limite da fusão a + b − 1', () => {
    expect(limiteFusao(8, 8)).toBe(15);
    expect(limiteFusao(1, 1)).toBe(1);
  });

  it('inversões e primeiro par fora de ordem', () => {
    expect(contarInversoes([1, 2, 3])).toBe(0);
    expect(contarInversoes([3, 2, 1])).toBe(3);
    expect(contarInversoes([2, 1, 4, 3])).toBe(2);
    expect(primeiroParForaDeOrdem([1, 2, 3])).toBeNull();
    expect(primeiroParForaDeOrdem([1, 3, 2, 4])).toBe(1);
  });
});

describe('geração de entradas com seed', () => {
  it('permutação desordenada é reproduzível, válida e nunca já ordenada', () => {
    expect(permutacaoDesordenada(8, mulberry32(1))).toEqual(permutacaoDesordenada(8, mulberry32(1)));
    for (let seed = 0; seed < 200; seed++) {
      const p = permutacaoDesordenada(2, mulberry32(seed));
      expect(p).toEqual([2, 1]);
    }
    const p = permutacaoDesordenada(8, mulberry32(7));
    expect([...p].sort((a, b) => a - b)).toEqual(crescente(8));
  });

  it('permutação com mínimo de inversões é reproduzível e respeita o mínimo', () => {
    const a = permutacaoComInversoes(16, 80, mulberry32(203));
    expect(a).toEqual(permutacaoComInversoes(16, 80, mulberry32(203)));
    expect(contarInversoes(a)).toBeGreaterThanOrEqual(80);
    expect([...a].sort((x, y) => x - y)).toEqual(crescente(16));
  });

  it('mínimo impossível ou tentativas esgotadas lançam erro', () => {
    expect(() => permutacaoComInversoes(4, 7, mulberry32(1))).toThrow(RangeError);
    expect(() => permutacaoComInversoes(16, 120, mulberry32(1), 5)).toThrow(Error);
  });

  it('entradas das salas: 2.1/2.2 desordenadas, 2.3 com ≥ 24 inversões, 2.4 já ordenada', () => {
    expect(primeiroParForaDeOrdem(pesosIniciais(sala('m2_s1')))).not.toBeNull();
    expect(primeiroParForaDeOrdem(pesosIniciais(sala('m2_s2')))).not.toBeNull();
    expect(contarInversoes(pesosIniciais(sala('m2_s3')))).toBeGreaterThanOrEqual(24);
    expect(pesosIniciais(sala('m2_s4'))).toEqual(crescente(6));
  });
});

describe('Fileira (modelo de comparação)', () => {
  it('comparar devolve a posição do mais pesado e conta 1', () => {
    const f = new Fileira([3, 1, 2]);
    expect(f.comparar(0, 1)).toBe(0);
    expect(f.comparar(2, 1)).toBe(2);
    expect(f.comparacoes).toBe(2);
  });

  it('trocar é grátis e move a identidade do pilar', () => {
    const f = new Fileira([2, 1]);
    f.trocar(0);
    expect(f.pesos).toEqual([1, 2]);
    expect(f.ordem.map((p) => p.id)).toEqual([1, 0]);
    expect(f.comparacoes).toBe(0);
  });

  it('valida entradas e operações', () => {
    expect(() => new Fileira([])).toThrow(RangeError);
    expect(() => new Fileira([1, 1])).toThrow(RangeError);
    const f = new Fileira([1, 2, 3]);
    expect(() => f.comparar(0, 0)).toThrow(RangeError);
    expect(() => f.comparar(0, 3)).toThrow(RangeError);
    expect(() => f.trocar(2)).toThrow(RangeError);
    expect(() => f.iniciarFusao(0)).toThrow(RangeError);
    expect(() => f.compararFrentes()).toThrow(Error);
  });

  it('dividir parte o segmento ao meio (esquerda maior) até tamanho 1', () => {
    const f = new Fileira([5, 4, 3, 2, 1]);
    expect(f.dividir(4)).toBe(true);
    expect(f.segmentos).toEqual([
      { inicio: 0, fim: 3 },
      { inicio: 3, fim: 5 },
    ]);
    expect(f.dividir(0)).toBe(true);
    expect(f.segmentoDe(2)).toBe(1);
    expect(f.dividir(2)).toBe(false);
  });

  it('não troca entre segmentos diferentes', () => {
    const f = new Fileira([2, 1]);
    f.dividir(0);
    expect(() => f.trocar(0)).toThrow(RangeError);
  });

  it('fusão: compara as frentes, escolhe e junta os segmentos', () => {
    const f = new Fileira([1, 3, 2, 4]);
    f.dividir(0);
    f.iniciarFusao(0);
    expect(f.fusaoAtual!.esquerda.map((p) => p.peso)).toEqual([1, 3]);
    expect(f.compararFrentes()).toBe('esquerda');
    f.escolher('esquerda');
    expect(f.compararFrentes()).toBe('direita');
    f.escolher('direita');
    expect(f.compararFrentes()).toBe('esquerda');
    f.escolher('esquerda');
    // A esquerda esvaziou: o 4 entra de graça.
    expect(f.fusaoAtual).toBeNull();
    expect(f.pesos).toEqual([1, 2, 3, 4]);
    expect(f.segmentos).toEqual([{ inicio: 0, fim: 4 }]);
    expect(f.comparacoes).toBe(3);
  });

  it('nada além da fusão é permitido enquanto ela está em andamento', () => {
    const f = new Fileira([2, 1]);
    f.dividir(0);
    f.iniciarFusao(0);
    expect(() => f.comparar(0, 1)).toThrow(Error);
    expect(() => f.confirmar()).toThrow(Error);
    expect(() => f.dividir(0)).toThrow(Error);
  });

  it.each([
    [[1, 3, 5, 7], [2, 4, 6, 8], 7],
    [[1, 2, 3, 4], [5, 6, 7, 8], 4],
    [[3, 4], [1, 2], 2],
    [[1, 4, 6], [2, 5], 4],
  ])('fundir %j com %j custa %i (≤ a + b − 1)', (a, b, custo) => {
    const f = new Fileira([...a, ...b]);
    f.dividir(0);
    expect(f.segmentos[0].fim).toBe(a.length);
    fundirSegmento(f, 0);
    expect(f.comparacoes).toBe(custo);
    expect(custo).toBeLessThanOrEqual(limiteFusao(a.length, b.length));
  });

  it('confirmar revela a ordem ou o primeiro par fora de ordem', () => {
    expect(new Fileira([1, 2, 3]).confirmar()).toEqual({ ordenado: true });
    expect(new Fileira([1, 3, 2]).confirmar()).toEqual({ ordenado: false, indice: 1 });
  });

  it('prova de ordem exige cada par vizinho comparado diretamente, por identidade', () => {
    const f = new Fileira([1, 2, 3]);
    expect(f.provouOrdem()).toBe(false);
    f.comparar(0, 1);
    expect(f.provouOrdem()).toBe(false);
    f.comparar(0, 2); // não vizinhos: não prova 2 < 3
    expect(f.provouOrdem()).toBe(false);
    f.comparar(1, 2);
    expect(f.provouOrdem()).toBe(true);

    // Trocas não fabricam prova: depois de trocar, o par vizinho é outro.
    const g = new Fileira([2, 1]);
    g.comparar(0, 1);
    expect(g.provouOrdem()).toBe(false);
    g.trocar(0);
    expect(g.provouOrdem()).toBe(true);
  });
});

describe('aceite do M2 (estratégias rodando no modelo do jogo)', () => {
  it('2.3: Insertion Sort estoura a energia (> 20) e Merge Sort cabe (≤ 17)', () => {
    const s = sala('m2_s3');
    const insercao = new Fileira(pesosIniciais(s));
    ordenarPorInsercao(insercao);
    expect(insercao.confirmar()).toEqual({ ordenado: true });
    expect(insercao.comparacoes).toBeGreaterThan(s.energia);

    const merge = new Fileira(pesosIniciais(s));
    ordenarPorMergeSort(merge);
    expect(merge.confirmar()).toEqual({ ordenado: true });
    expect(merge.comparacoes).toBeLessThanOrEqual(piorCasoMergeSort(8));
    expect(piorCasoMergeSort(8)).toBe(17);
    expect(piorCasoMergeSort(8)).toBeLessThanOrEqual(s.energia);
    // Insertion faz ao menos uma comparação por inversão: ≥ 24 inversões > 20 de energia, em qualquer entrada da sala.
    expect(MASMORRA_2.salas[2].minimoInversoes).toBeGreaterThan(s.energia);
  });

  it('2.1 e 2.2: Insertion Sort cabe na energia n(n−1)/2 (6 e 15)', () => {
    const s1 = sala('m2_s1');
    expect(s1.energia).toBe(piorCasoQuadratico(4));
    const f1 = new Fileira(pesosIniciais(s1));
    ordenarPorInsercao(f1);
    expect(f1.comparacoes).toBeLessThanOrEqual(s1.energia);

    const s = sala('m2_s2');
    const f = new Fileira(pesosIniciais(s));
    ordenarPorInsercao(f);
    expect(f.confirmar()).toEqual({ ordenado: true });
    expect(f.comparacoes).toBeLessThanOrEqual(s.energia);
    expect(s.energia).toBe(piorCasoQuadratico(6));
  });

  it('pior caso do Insertion na fileira invertida é n(n−1)/2', () => {
    const f = new Fileira([...crescente(8)].reverse());
    ordenarPorInsercao(f);
    expect(f.comparacoes).toBe(28);
  });

  it('2.4: a passada única gasta 5, prova a ordem e é aceita; Merge Sort gastaria 9', () => {
    const s = sala('m2_s4');
    const f = new Fileira(pesosIniciais(s));
    passadaUnica(f);
    expect(f.comparacoes).toBe(5);
    expect(f.comparacoes).toBeLessThanOrEqual(s.energia);
    expect(f.provouOrdem()).toBe(true);
    expect(f.confirmar()).toEqual({ ordenado: true });

    const merge = new Fileira(pesosIniciais(s));
    ordenarPorMergeSort(merge);
    expect(merge.comparacoes).toBe(9);
    expect(merge.comparacoes).toBeGreaterThan(s.energia);
  });

  it('Merge Sort nunca passa de 49 comparações em fileiras de 16', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const f = new Fileira(permutacaoDesordenada(16, mulberry32(seed)));
      ordenarPorMergeSort(f);
      expect(f.comparacoes).toBeLessThanOrEqual(49);
      expect(f.confirmar()).toEqual({ ordenado: true });
    }
  });
});

describe('regras de encerramento (energia zerada não é falha por si só)', () => {
  const provada = () => {
    const f = new Fileira([1, 2, 3]);
    passadaUnica(f);
    return f;
  };

  it('sala comum: conclui se está em ordem, mesmo sem energia', () => {
    expect(desfechoAoConfirmar(new Fileira([1, 2, 3]), false, true)).toEqual({ tipo: 'concluir' });
  });

  it('sala comum: fora de ordem falha apontando o primeiro par', () => {
    expect(desfechoAoConfirmar(new Fileira([2, 1, 3]), false, false)).toEqual({ tipo: 'falhaOrdem', indice: 0 });
  });

  it('Sala Serena sem prova: aviso com energia, falha sem energia', () => {
    const f = new Fileira([1, 2, 3]);
    expect(desfechoAoConfirmar(f, true, false)).toEqual({ tipo: 'avisoSemProva' });
    expect(desfechoAoConfirmar(f, true, true)).toEqual({ tipo: 'falhaSemProva' });
  });

  it('Sala Serena com prova: conclui mesmo com a energia zerada', () => {
    expect(desfechoAoConfirmar(provada(), true, true)).toEqual({ tipo: 'concluir' });
  });

  it('prova impossível só na Sala Serena, sem energia e sem prova', () => {
    const semProva = new Fileira([1, 2, 3]);
    expect(provaImpossivel(semProva, true, true)).toBe(true);
    expect(provaImpossivel(semProva, true, false)).toBe(false);
    expect(provaImpossivel(semProva, false, true)).toBe(false);
    expect(provaImpossivel(provada(), true, true)).toBe(false);
  });
});
