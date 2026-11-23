import { describe, expect, it } from 'vitest';
import { embaralhar, mulberry32 } from '../src/logic/aleatorio';
import {
  type Busca,
  BuscaAdversaria,
  BuscaCaos,
  foiLinear,
  meioDoIntervalo,
  piorCasoBinaria,
} from '../src/logic/busca';

/** Joga até achar a chave e devolve o número de aberturas. */
function jogar(busca: Busca, escolher: () => number): number {
  while (!busca.achou) busca.abrir(escolher());
  return busca.aberturas.length;
}

function binaria(n: number, seed = 1): number {
  const b = new BuscaAdversaria(n, mulberry32(seed));
  return jogar(b, () => meioDoIntervalo(b.intervalo.lo, b.intervalo.hi));
}

function linearDaEsquerda(n: number): number {
  const b = new BuscaAdversaria(n, mulberry32(1));
  let proximo = 1;
  return jogar(b, () => proximo++);
}

describe('mulberry32 e embaralhar', () => {
  it('a mesma seed gera a mesma sequência, em [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const seqA = Array.from({ length: 50 }, a);
    expect(Array.from({ length: 50 }, b)).toEqual(seqA);
    expect(seqA.every((x) => x >= 0 && x < 1)).toBe(true);
    expect(mulberry32(43)()).not.toBe(seqA[0]);
  });

  it('embaralhar é uma permutação reproduzível e não altera a original', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8];
    const e1 = embaralhar(original, mulberry32(7));
    expect(e1).toEqual(embaralhar(original, mulberry32(7)));
    expect([...e1].sort((x, y) => x - y)).toEqual(original);
    expect(original).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});

describe('piorCasoBinaria', () => {
  it.each([
    [1, 1],
    [2, 2],
    [7, 3],
    [8, 4],
    [16, 5],
    [64, 7],
    [100, 7],
  ])('n = %i → %i', (n, esperado) => {
    expect(piorCasoBinaria(n)).toBe(esperado);
  });

  it.each([0, -1, 2.5])('rejeita n inválido %s', (n) => {
    expect(() => piorCasoBinaria(n)).toThrow(RangeError);
  });
});

describe('BuscaAdversaria', () => {
  it.each([8, 16, 64])('busca binária com o adversário gasta ⌊log₂ n⌋ + 1 aberturas (n = %i)', (n) => {
    expect(binaria(n)).toBe(piorCasoBinaria(n));
  });

  it.each([8, 16, 64])('busca linear da esquerda para a direita gasta n aberturas (n = %i)', (n) => {
    expect(linearDaEsquerda(n)).toBe(n);
  });

  it('busca linear da direita para a esquerda também gasta n', () => {
    const b = new BuscaAdversaria(16, mulberry32(1));
    let proximo = 16;
    expect(jogar(b, () => proximo--)).toBe(16);
  });

  it('na sala 1.2 (n=16, tocha 5) a linear não cabe e a binária cabe', () => {
    expect(linearDaEsquerda(16)).toBeGreaterThan(5);
    expect(binaria(16)).toBeLessThanOrEqual(5);
  });

  it('nenhuma estratégia escapa do pior caso: aberturas aleatórias dentro do intervalo gastam ≥ ⌊log₂ n⌋ + 1', () => {
    const rng = mulberry32(99);
    for (let n = 1; n <= 40; n++) {
      for (let rodada = 0; rodada < 20; rodada++) {
        const b = new BuscaAdversaria(n, mulberry32(rodada));
        const total = jogar(b, () => {
          const { lo, hi } = b.intervalo;
          return lo + Math.floor(rng() * (hi - lo + 1));
        });
        expect(total).toBeGreaterThanOrEqual(piorCasoBinaria(n));
      }
    }
  });

  it('runas são consistentes e o intervalo encolhe para o lado maior', () => {
    const b = new BuscaAdversaria(8, mulberry32(1));
    // [1,8], abrir 3: esquerda tem 2, direita tem 5 → chave vai para a direita.
    expect(b.abrir(3)).toEqual({ tipo: 'vazio', runa: 'maior' });
    expect(b.intervalo).toEqual({ lo: 4, hi: 8 });
    // abrir 7: esquerda [4,6] tem 3, direita [8] tem 1 → esquerda.
    expect(b.abrir(7)).toEqual({ tipo: 'vazio', runa: 'menor' });
    expect(b.intervalo).toEqual({ lo: 4, hi: 6 });
    expect(b.candidatos).toBe(3);
  });

  it('baú fora do intervalo devolve a runa certa e conta como desperdício', () => {
    const b = new BuscaAdversaria(8, mulberry32(1));
    b.abrir(3); // intervalo vira [4, 8]
    expect(b.abrir(1)).toEqual({ tipo: 'vazio', runa: 'maior' });
    expect(b.desperdicadas).toBe(1);
    expect(b.intervalo).toEqual({ lo: 4, hi: 8 });
  });

  it('empate é decidido pela seed, de forma reproduzível', () => {
    const lado = (seed: number) => new BuscaAdversaria(3, mulberry32(seed)).abrir(2);
    expect(lado(5)).toEqual(lado(5));
    const lados = new Set(Array.from({ length: 20 }, (_, s) => JSON.stringify(lado(s))));
    expect(lados.size).toBe(2);
  });

  it('com n = 1, a primeira abertura acha', () => {
    const b = new BuscaAdversaria(1, mulberry32(1));
    expect(b.abrir(1)).toEqual({ tipo: 'achou' });
    expect(b.achou).toBe(true);
  });

  it('rejeita aberturas inválidas', () => {
    const b = new BuscaAdversaria(4, mulberry32(1));
    expect(() => b.abrir(0)).toThrow(RangeError);
    expect(() => b.abrir(5)).toThrow(RangeError);
    expect(() => b.abrir(1.5)).toThrow(RangeError);
    b.abrir(2);
    expect(() => b.abrir(2)).toThrow(/já foi aberto/);
    const achada = new BuscaAdversaria(1, mulberry32(1));
    achada.abrir(1);
    expect(() => achada.abrir(1)).toThrow(/já foi encontrada/);
    expect(() => new BuscaAdversaria(0, mulberry32(1))).toThrow(RangeError);
  });
});

describe('BuscaCaos', () => {
  it('a chave fica sempre no último baú fechado: o pior caso é n', () => {
    const ordens = [
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16],
      embaralhar(Array.from({ length: 16 }, (_, k) => k + 1), mulberry32(3)),
    ];
    for (const ordem of ordens) {
      const b = new BuscaCaos(16);
      let k = 0;
      expect(jogar(b, () => ordem[k++])).toBe(16);
    }
  });

  it('não mostra runas e conta candidatos', () => {
    const b = new BuscaCaos(4);
    expect(b.abrir(2)).toEqual({ tipo: 'vazio', runa: null });
    expect(b.candidatos).toBe(3);
  });

  it('rejeita repetição e n inválido', () => {
    const b = new BuscaCaos(3);
    b.abrir(1);
    expect(() => b.abrir(1)).toThrow(/já foi aberto/);
    expect(() => new BuscaCaos(0)).toThrow(RangeError);
  });
});

describe('foiLinear', () => {
  it.each([
    [[1, 2, 3, 4, 5], true],
    [[16, 15, 14], true],
    [[3, 4], true],
    [[1], false],
    [[], false],
    [[8, 4, 2], false],
    [[1, 2, 4], false],
    [[2, 3, 2], false],
  ])('%j → %s', (aberturas, esperado) => {
    expect(foiLinear(aberturas)).toBe(esperado);
  });
});

describe('meioDoIntervalo', () => {
  it('arredonda para baixo', () => {
    expect(meioDoIntervalo(1, 8)).toBe(4);
    expect(meioDoIntervalo(5, 8)).toBe(6);
    expect(meioDoIntervalo(3, 3)).toBe(3);
  });
});
