import { describe, expect, it } from 'vitest';
import { type Item, trocoGuloso, trocoOtimo } from '../src/logic/guloso';
import type { PuzzleMochila } from '../src/rooms/tipos';
import { obterSala } from '../src/systems/RoomManager';
import {
  composicaoMochila,
  descreverMochila,
  falaFalhaMochila,
  falaFalhaTroco,
  formatarValor,
  moedasAcumuladas,
  relatorioMochila,
  relatorioTroco,
} from '../src/systems/relatorios';
import { progressoInicial } from '../src/systems/progresso';
import { type Armazenamento, SaveSystem } from '../src/systems/SaveSystem';

const ITENS: Item[] = [
  { peso: 10, valor: 60 },
  { peso: 20, valor: 100 },
  { peso: 30, valor: 120 },
];

describe('composição e valores', () => {
  it('itens inteiros por letra e frações reduzidas', () => {
    expect(composicaoMochila(ITENS, [10, 20, 20])).toBe('A + B + 2/3 de C');
    expect(composicaoMochila(ITENS, [0, 0, 0])).toBe('—');
    expect(descreverMochila(ITENS, [0, 20, 30])).toBe('220 (B + C)');
  });

  it('formatarValor: até 2 casas, em pt-BR', () => {
    expect(formatarValor(240)).toBe('240');
    expect(formatarValor(700 / 3)).toBe('233,33');
  });
});

describe('falhas mostram o ótimo (aceite: "com o ótimo mostrado")', () => {
  it('4.2: troco não ótimo cita 3 + 3 e o guloso 4 + 1 + 1', () => {
    const texto = falaFalhaTroco([4, 1, 1], [1, 3, 4], 6).linhas.join(' ');
    expect(texto).toContain('3 moedas');
    expect(texto).toContain('2 (3 + 3)');
    expect(texto).toContain('3 (4 + 1 + 1)');
  });

  it('4.4: mochila abaixo do exigido cita o ótimo 220 (B + C) e o guloso 160 (A + B)', () => {
    const texto = falaFalhaMochila(ITENS, [10, 20, 0], 50, false, 220).linhas.join(' ');
    expect(texto).toContain('vale 160');
    expect(texto).toContain('220 (B + C)');
    expect(texto).toContain('160 (A + B)');
  });

  it('4.5: cita o ótimo da PD', () => {
    const p = obterSala('m4_s5').puzzle as PuzzleMochila;
    const texto = falaFalhaMochila(p.itens, p.itens.map(() => 0), p.capacidade, false, p.exigido).linhas.join(' ');
    expect(texto).toContain(`${p.exigido} (B + C)`);
  });
});

describe('relatórios do Mercado', () => {
  it('troco: sua × gulosa × ótima, gráfico do total de moedas acumulado', () => {
    const r = relatorioTroco('4.2', [3, 3], [1, 3, 4], 6);
    expect(r.linhas.map((l) => l.valor)).toEqual(['2 (3 + 3)', '3 (4 + 1 + 1)', '2 (3 + 3)']);
    expect(r.marca).toBe(2);
    expect(r.grafico.ponto).toBeUndefined();
    const [otima, gulosa] = r.grafico.curvas;
    // Trocos 1..6 com moedas 1, 3, 4 — ótimo: 1,2,1,1,2,2 (soma 9); guloso: 1,2,1,1,2,3 (soma 10).
    expect([otima.f(6), gulosa.f(6), gulosa.f(6.7), otima.f(0.4)]).toEqual([9, 10, 10, 0]);
    expect(r.explicacao).toContain('falha');
  });

  it('moedasAcumuladas soma as moedas de cada troco de 1 a x', () => {
    // Guloso por troco: 1, 2, 1, 1, 2, 3.
    expect(moedasAcumuladas([1, 3, 4], 6, trocoGuloso)).toEqual([0, 1, 3, 4, 5, 7, 10]);
    expect(moedasAcumuladas([5], 3, trocoOtimo)).toEqual([0, 0, 0, 0]);
  });

  it('troco comum: a explicação diz que o guloso é ótimo', () => {
    const r = relatorioTroco('4.1', [50, 25, 10, 1, 1], [1, 5, 10, 25, 50, 100], 87);
    expect(r.linhas[1].valor).toBe(r.linhas[2].valor);
    expect(r.explicacao).toContain('escolha gulosa é ótima');
  });

  it('mochila: valor como marca (maior é melhor) e curvas por capacidade', () => {
    const r = relatorioMochila('4.4', ITENS, [0, 20, 30], 50, false);
    expect(r.linhas.map((l) => l.valor)).toEqual(['220 (B + C)', '160 (A + B)', '220 (B + C)']);
    expect(r.marca).toBe(220);
    expect(r.marcaMaiorEMelhor).toBe(true);
    const [gulosa, otima] = r.grafico.curvas;
    expect([gulosa.f(50), otima.f(50), otima.f(50.7)]).toEqual([160, 220, 220]);
  });

  it('mochila fracionária: o ótimo é o próprio guloso', () => {
    const r = relatorioMochila('4.3', ITENS, [10, 20, 20], 50, true);
    expect(r.linhas[1].valor).toBe('240 (A + B + 2/3 de C)');
    expect(r.linhas[2].valor).toBe('240 (A + B + 2/3 de C)');
    expect(r.explicacao).toContain('fracionária');
  });
});

describe('save com a Bússola Gulosa', () => {
  it('é um item válido', () => {
    const mapa = new Map<string, string>();
    const armazenamento: Armazenamento = {
      getItem: (k) => mapa.get(k) ?? null,
      setItem: (k, v) => void mapa.set(k, v),
      removeItem: (k) => void mapa.delete(k),
    };
    const save = new SaveSystem(() => armazenamento, 'teste');
    const p = { ...progressoInicial('m4_s1'), itens: ['grimorio', 'bussola'] as const };
    save.salvar(p);
    expect(save.carregar()).toEqual(p);
  });
});
