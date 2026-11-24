import { describe, expect, it } from 'vitest';
import { PILARES_VISUAL } from '../src/config';
import { letraDoPilar } from '../src/data/dialogos';
import { Fileira, passadaUnica } from '../src/logic/ordenacao';
import { salaoDePilares } from '../src/rooms/masmorra2';
import {
  falaFalhaEnergia,
  falaFalhaOrdem,
  mergeSortEmOrdenada,
  relatorioOrdenacao,
} from '../src/systems/relatorios';
import { layoutFileira } from '../src/ui/layoutPilares';

describe('salaoDePilares', () => {
  it('gera o salão com pilares, altares e portas', () => {
    expect(salaoDePilares(4, true)).toEqual([
      '########',
      '#......#',
      '#.LLLL.#',
      'V..P...D',
      '#.B.F..#',
      '#......#',
      '########',
    ]);
    expect(salaoDePilares(4, false)[4]).toBe('#.B....#');
    expect(salaoDePilares(16, true).every((l) => l.length === 20)).toBe(true);
  });

  it('rejeita n pequeno demais para os altares', () => {
    expect(() => salaoDePilares(3, false)).toThrow(RangeError);
    expect(() => salaoDePilares(4.5, false)).toThrow(RangeError);
  });
});

describe('relatorioOrdenacao', () => {
  it('salas comuns: suas comparações vs n(n−1)/2 vs pior caso do Merge Sort', () => {
    const r = relatorioOrdenacao('Sala 2.3', 16, 45, false);
    expect(r.linhas.map((l) => [l.valor, l.classe])).toEqual([
      [45, undefined],
      [120, 'Θ(n²)'],
      [49, 'Θ(n log n)'],
    ]);
    expect(r.marca).toBe(45);
    expect(r.classes).toEqual(['nlogn', 'quadratica']);
    expect(r.grafico.ponto).toMatchObject({ x: 16, y: 45 });
    expect(r.grafico.xMax).toBe(20);
    expect(r.grafico.curvas.map((c) => c.f(16))).toEqual([120, 49]);
    expect(r.explicacao).toContain('120');
    expect(r.explicacao).toContain('49');
  });

  it('Sala Serena: passada única (n − 1) vs Merge Sort na fileira ordenada', () => {
    const r = relatorioOrdenacao('Serena', 8, 7, true);
    expect(r.linhas.map((l) => [l.valor, l.classe])).toEqual([
      [7, undefined],
      [7, 'Ω(n)'],
      [12, 'Θ(n log n)'],
    ]);
    expect(r.classes).toEqual(['linear', 'nlogn']);
    expect(r.grafico.curvas).toHaveLength(3);
    expect(r.grafico.curvas[2].f(8)).toBe(7);
    expect(r.explicacao).toContain('12');
  });

  it('Merge Sort numa fileira ordenada gasta (n/2)·log₂ n quando n é potência de 2', () => {
    expect(mergeSortEmOrdenada(8)).toBe(12);
    expect(mergeSortEmOrdenada(16)).toBe(32);
  });
});

describe('diagnósticos de falha da ordenação', () => {
  it('energia: cita comparações feitas, inversões restantes, n(n−1)/2 e o Merge Sort', () => {
    const f = new Fileira([3, 1, 2]);
    f.comparar(0, 1);
    const texto = falaFalhaEnergia(f, false).linhas.join(' ');
    expect(texto).toContain('1 comparações');
    expect(texto).toContain('2 par(es)');
    expect(texto).toContain('= 3');
  });

  it('Sala Serena: explica que a prova exige n − 1 comparações', () => {
    const f = new Fileira([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(falaFalhaEnergia(f, true).linhas.join(' ')).toContain('n − 1 = 7');
  });

  it('ordem: aponta o primeiro par fora de ordem com letras e pesos', () => {
    const f = new Fileira([1, 3, 2]);
    const texto = falaFalhaOrdem(f, 1).linhas[0];
    expect(texto).toContain(`${letraDoPilar(1)} pesa 3`);
    expect(texto).toContain(`${letraDoPilar(2)}, que pesa 2`);
  });

  it('letras dos pilares: A, B, ..., P', () => {
    expect([0, 1, 15].map(letraDoPilar)).toEqual(['A', 'B', 'P']);
  });

  it('a passada única prova a ordem da Sala Serena sem falha', () => {
    const f = new Fileira([1, 2, 3, 4, 5, 6, 7, 8]);
    passadaUnica(f);
    expect(f.provouOrdem()).toBe(true);
  });
});

describe('layoutFileira', () => {
  const cfg = PILARES_VISUAL.overlay;

  it('pilares de um só segmento ficam centralizados, com a largura máxima', () => {
    const l = layoutFileira(0, 1000, [4], cfg);
    expect(l.largura).toBe(cfg.larguraMaxPilar);
    const passo = cfg.larguraMaxPilar * (1 + cfg.espacoRelativo);
    expect(l.xs[1] - l.xs[0]).toBeCloseTo(passo);
    const fim = l.xs[3] + l.largura;
    expect(l.xs[0]).toBeCloseTo(1000 - fim);
  });

  it('16 pilares separados em 16 segmentos cabem na largura disponível', () => {
    const l = layoutFileira(40, 880, Array(16).fill(1), cfg);
    expect(l.xs).toHaveLength(16);
    expect(l.xs[0]).toBeGreaterThanOrEqual(40);
    expect(l.xs[15] + l.largura).toBeLessThanOrEqual(920 + 1e-9);
    expect(l.largura).toBeLessThan(cfg.larguraMaxPilar);
  });

  it('o vão entre segmentos é maior que o espaço entre pilares', () => {
    const l = layoutFileira(0, 1000, [2, 2], cfg);
    expect(l.xs[2] - l.xs[1]).toBeGreaterThan(l.xs[1] - l.xs[0]);
  });
});
