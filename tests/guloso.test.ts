import { describe, expect, it } from 'vitest';
import { MASMORRA_4 } from '../src/config';
import {
  avaliarMochila,
  avaliarTroco,
  type Item,
  mochila01Otima,
  mochilaGulosa,
  mochilaOtima,
  ordemGulosa,
  passoGulosoMochila,
  passoGulosoTroco,
  pesoTotal,
  trocoGuloso,
  trocoOtimo,
  valorTotal,
} from '../src/logic/guloso';
import { itensDaSala, lojaMapa, valorExigido } from '../src/rooms/masmorra4';
import type { PuzzleMochila, PuzzleTroco } from '../src/rooms/tipos';
import { obterSala } from '../src/systems/RoomManager';

const COMUNS = [1, 5, 10, 25, 50, 100];
const ALIENIGENAS = [1, 3, 4];
const ITENS_CLASSICOS: Item[] = [
  { peso: 10, valor: 60 },
  { peso: 20, valor: 100 },
  { peso: 30, valor: 120 },
];

/** Menor número de moedas por força bruta (busca em largura). */
function menorTrocoForcaBruta(moedas: readonly number[], valor: number): number {
  let nivel = new Set([0]);
  for (let k = 0; k <= valor; k++) {
    if (nivel.has(valor)) return k;
    const prox = new Set<number>();
    for (const s of nivel) for (const m of moedas) if (s + m <= valor) prox.add(s + m);
    nivel = prox;
  }
  return Infinity;
}

/** Melhor valor 0/1 testando todos os 2ⁿ subconjuntos. */
function mochilaForcaBruta(itens: readonly Item[], capacidade: number): number {
  let melhor = 0;
  for (let mask = 0; mask < 1 << itens.length; mask++) {
    let peso = 0;
    let valor = 0;
    itens.forEach((it, i) => {
      if (mask & (1 << i)) {
        peso += it.peso;
        valor += it.valor;
      }
    });
    if (peso <= capacidade) melhor = Math.max(melhor, valor);
  }
  return melhor;
}

describe('troco', () => {
  it('tabela 7.4: 4.1 guloso = 50+25+10+1+1 (ótimo); 4.2 guloso = 4+1+1, ótimo = 3+3', () => {
    expect(trocoGuloso(COMUNS, 87)).toEqual([50, 25, 10, 1, 1]);
    expect(trocoOtimo(COMUNS, 87)).toEqual([50, 25, 10, 1, 1]);
    expect(trocoGuloso(ALIENIGENAS, 6)).toEqual([4, 1, 1]);
    expect(trocoOtimo(ALIENIGENAS, 6)).toEqual([3, 3]);
  });

  it.each([
    ['comuns', COMUNS],
    ['alienígenas', ALIENIGENAS],
  ])('PD bate com a força bruta para todos os valores de 1 a 120 (moedas %s)', (_n, moedas) => {
    for (let v = 1; v <= 120; v++) {
      const otimo = trocoOtimo(moedas, v)!;
      expect(otimo.reduce((a, b) => a + b, 0)).toBe(v);
      expect(otimo.length).toBe(menorTrocoForcaBruta(moedas, v));
    }
  });

  it('passo guloso: a maior moeda que cabe; null se nenhuma cabe', () => {
    expect(passoGulosoTroco(COMUNS, 87)).toBe(50);
    expect(passoGulosoTroco(ALIENIGENAS, 2)).toBe(1);
    expect(passoGulosoTroco([5, 10], 3)).toBeNull();
    expect(trocoGuloso([5, 10], 3)).toBeNull();
    expect(trocoOtimo([5, 10], 3)).toBeNull();
  });

  it('avaliarTroco: soma errada, não ótimo (com o ótimo) e ok', () => {
    expect(avaliarTroco([4, 1], ALIENIGENAS, 6)).toEqual({ tipo: 'somaErrada', soma: 5 });
    expect(avaliarTroco([4, 1, 1], ALIENIGENAS, 6)).toEqual({ tipo: 'naoOtimo', usadas: 3, otimo: [3, 3] });
    expect(avaliarTroco([3, 3], ALIENIGENAS, 6)).toEqual({ tipo: 'ok' });
  });
});

describe('mochila', () => {
  it('ordem gulosa por valor/peso, empate pelo índice', () => {
    expect(ordemGulosa(ITENS_CLASSICOS)).toEqual([0, 1, 2]);
    expect(ordemGulosa([{ peso: 2, valor: 4 }, { peso: 1, valor: 2 }, { peso: 1, valor: 5 }])).toEqual([2, 0, 1]);
  });

  it('4.3 fracionária: guloso = 60 + 100 + 2/3·120 = 240, exato', () => {
    const q = mochilaGulosa(ITENS_CLASSICOS, 50, true);
    expect(q).toEqual([10, 20, 20]);
    expect(valorTotal(ITENS_CLASSICOS, q)).toBe(240);
    expect(mochilaOtima(ITENS_CLASSICOS, 50, true)).toEqual(q);
  });

  it('4.4 0/1: guloso por valor/peso = 160 (e não 220); ótimo = 100 + 120', () => {
    const guloso = mochilaGulosa(ITENS_CLASSICOS, 50, false);
    expect(guloso).toEqual([10, 20, 0]);
    expect(valorTotal(ITENS_CLASSICOS, guloso)).toBe(160);
    const otimo = mochila01Otima(ITENS_CLASSICOS, 50);
    expect(otimo).toEqual([0, 20, 30]);
    expect(valorTotal(ITENS_CLASSICOS, otimo)).toBe(220);
  });

  it.each(MASMORRA_4.salas.filter((s) => s.tipo === 'mochila').map((s) => [s.id, s] as const))(
    'PD 0/1 bate com a força bruta (%s)',
    (_id, s) => {
      const itens = itensDaSala(s.itens);
      const q = mochila01Otima(itens, s.capacidade);
      expect(pesoTotal(q)).toBeLessThanOrEqual(s.capacidade);
      expect(valorTotal(itens, q)).toBe(mochilaForcaBruta(itens, s.capacidade));
    },
  );

  it('passo 0/1 pula o item que não cabe e segue a ordem; sem passo quando nada cabe', () => {
    expect(passoGulosoMochila(ITENS_CLASSICOS, [10, 20, 0], 50, false)).toBeNull();
    expect(passoGulosoMochila(ITENS_CLASSICOS, [0, 0, 0], 25, false)).toEqual({ indice: 0, quantidade: 10 });
    expect(passoGulosoMochila(ITENS_CLASSICOS, [10, 0, 0], 25, false)).toBeNull();
  });

  it('passo fracionário despeja só o que couber e continua de onde o jogador parou', () => {
    expect(passoGulosoMochila(ITENS_CLASSICOS, [10, 20, 0], 50, true)).toEqual({ indice: 2, quantidade: 20 });
    expect(passoGulosoMochila(ITENS_CLASSICOS, [5, 0, 0], 50, true)).toEqual({ indice: 0, quantidade: 10 });
    expect(passoGulosoMochila(ITENS_CLASSICOS, [10, 20, 20], 50, true)).toBeNull();
  });

  it('avaliarMochila: excesso, insuficiente (com o ótimo) e ok', () => {
    expect(avaliarMochila(ITENS_CLASSICOS, [10, 20, 30], 50, false, 220)).toEqual({ tipo: 'excesso', peso: 60 });
    expect(avaliarMochila(ITENS_CLASSICOS, [10, 20, 0], 50, false, 220)).toEqual({
      tipo: 'insuficiente',
      valor: 160,
      otimo: [0, 20, 30],
    });
    expect(avaliarMochila(ITENS_CLASSICOS, [0, 20, 30], 50, false, 220)).toEqual({ tipo: 'ok' });
  });
});

describe('tabela 7.4 e salas', () => {
  it('valores da tabela', () => {
    const [s1, s2, s3, s4, s5] = MASMORRA_4.salas;
    expect([s1.tipo, s1.troco, s2.troco]).toEqual(['troco', 87, 6]);
    expect(s2.tipo === 'troco' && s2.moedas).toEqual([1, 3, 4]);
    expect([s3, s4].map((s) => s.tipo === 'mochila' && [s.fracionaria, s.capacidade, s.exige])).toEqual([
      [true, 50, 240],
      [false, 50, 220],
    ]);
    expect(s5.tipo === 'mochila' && [s5.itens.length, s5.capacidade, s5.exige]).toEqual([5, 15, 'otimo']);
  });

  it('4.5: guloso estritamente abaixo do ótimo da PD, e a porta exige o ótimo calculado', () => {
    const s5 = MASMORRA_4.salas[4];
    if (s5.tipo !== 'mochila') throw new Error('4.5 deveria ser mochila');
    const itens = itensDaSala(s5.itens);
    const guloso = valorTotal(itens, mochilaGulosa(itens, 15, false));
    const otimo = valorTotal(itens, mochila01Otima(itens, 15));
    expect(guloso).toBeLessThan(otimo);
    expect((obterSala('m4_s5').puzzle as PuzzleMochila).exigido).toBe(otimo);
    expect(valorExigido(itens, 15, 40)).toBe(40);
  });

  it('a fracionária da 4.3 tem o ótimo em múltiplos do passo de despejo', () => {
    const p = obterSala('m4_s3').puzzle as PuzzleMochila;
    for (const q of mochilaOtima(p.itens, p.capacidade, true)) expect(q % MASMORRA_4.passoFracionario).toBe(0);
  });

  it('mapa da loja', () => {
    expect(lojaMapa('balcao', true)[2]).toBe('#..T..G..#');
    expect(lojaMapa('mochila', false)[2]).toBe('#..K.....#');
  });
});

describe('aceite do M4: seguir a Bússola passa em 4.1 e 4.3 e falha em 4.2, 4.4 e 4.5', () => {
  /** Roda a Bússola até o fim (o mesmo passo do overlay) e avalia com a porta da sala. */
  function seguirBussola(id: string): string {
    const p = obterSala(id).puzzle!;
    if (p.tipo === 'troco') {
      const t = p as PuzzleTroco;
      const dadas: number[] = [];
      for (let m = passoGulosoTroco(t.moedas, t.valor); m !== null; ) {
        dadas.push(m);
        m = passoGulosoTroco(t.moedas, t.valor - dadas.reduce((a, b) => a + b, 0));
      }
      return avaliarTroco(dadas, t.moedas, t.valor).tipo;
    }
    const m = p as PuzzleMochila;
    const q = m.itens.map(() => 0);
    for (let passo = passoGulosoMochila(m.itens, q, m.capacidade, m.fracionaria); passo; ) {
      q[passo.indice] = passo.quantidade;
      passo = passoGulosoMochila(m.itens, q, m.capacidade, m.fracionaria);
    }
    return avaliarMochila(m.itens, q, m.capacidade, m.fracionaria, m.exigido).tipo;
  }

  it.each([
    ['m4_s1', 'ok'],
    ['m4_s2', 'naoOtimo'],
    ['m4_s3', 'ok'],
    ['m4_s4', 'insuficiente'],
    ['m4_s5', 'insuficiente'],
  ])('%s → %s', (id, esperado) => {
    expect(seguirBussola(id)).toBe(esperado);
  });
});
