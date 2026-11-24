import { describe, expect, it } from 'vitest';
import { indiceMaisProximo } from '../src/systems/interacao';
import { velocidadeDoHeroi } from '../src/systems/movimento';
import { MenuEstado } from '../src/ui/MenuEstado';

const nada = { esquerda: false, direita: false, cima: false, baixo: false };

describe('velocidadeDoHeroi', () => {
  it('parado sem teclas', () => {
    expect(velocidadeDoHeroi(nada, 80)).toEqual({ x: 0, y: 0 });
  });

  it('teclas opostas se anulam', () => {
    expect(velocidadeDoHeroi({ ...nada, esquerda: true, direita: true }, 80)).toEqual({ x: 0, y: 0 });
  });

  it.each([
    [{ ...nada, direita: true }, { x: 80, y: 0 }],
    [{ ...nada, esquerda: true }, { x: -80, y: 0 }],
    [{ ...nada, cima: true }, { x: 0, y: -80 }],
    [{ ...nada, baixo: true }, { x: 0, y: 80 }],
  ])('anda em linha reta na velocidade cheia', (entrada, esperado) => {
    expect(velocidadeDoHeroi(entrada, 80)).toEqual(esperado);
  });

  it('normaliza a diagonal para a mesma velocidade', () => {
    const v = velocidadeDoHeroi({ ...nada, direita: true, cima: true }, 80);
    expect(Math.hypot(v.x, v.y)).toBeCloseTo(80);
    expect(v.x).toBeCloseTo(80 / Math.SQRT2);
    expect(v.y).toBeCloseTo(-80 / Math.SQRT2);
  });
});

describe('indiceMaisProximo', () => {
  const origem = { x: 0, y: 0 };

  it('null sem alvos ou fora do raio', () => {
    expect(indiceMaisProximo(origem, [], 10)).toBeNull();
    expect(indiceMaisProximo(origem, [{ x: 11, y: 0 }], 10)).toBeNull();
  });

  it('inclui alvo exatamente no raio', () => {
    expect(indiceMaisProximo(origem, [{ x: 6, y: 8 }], 10)).toBe(0);
  });

  it('no corredor do Templo, pilar (acima) e altar (abaixo) empatam: vence o primeiro da lista', () => {
    // Herói no corredor (y = 56); pilar na linha 2 (y = 40) e altar na linha 4 (y = 72).
    // Por isso a sala tira os pilares dos alvos do E e procura o pilar do J à parte.
    const heroi = { x: 40, y: 56 };
    expect(indiceMaisProximo(heroi, [{ x: 40, y: 40 }, { x: 40, y: 72 }], 22)).toBe(0);
    expect(indiceMaisProximo(heroi, [{ x: 40, y: 72 }], 22)).toBe(0);
  });

  it('escolhe o mais próximo', () => {
    expect(indiceMaisProximo(origem, [{ x: 9, y: 0 }, { x: 0, y: 3 }, { x: 5, y: 5 }], 10)).toBe(1);
  });

  it('em empate fica o primeiro', () => {
    expect(indiceMaisProximo(origem, [{ x: 4, y: 0 }, { x: 0, y: 4 }], 10)).toBe(0);
  });
});

describe('MenuEstado', () => {
  it('começa na primeira opção e navega com volta nas pontas', () => {
    const m = new MenuEstado(3);
    expect(m.indice).toBe(0);
    expect(m.mover(1)).toBe(1);
    expect(m.mover(1)).toBe(2);
    expect(m.mover(1)).toBe(0);
    expect(m.mover(-1)).toBe(2);
    expect(m.mover(-7)).toBe(1);
  });

  it.each([0, -1, 1.5])('rejeita total inválido %s', (t) => {
    expect(() => new MenuEstado(t)).toThrow(RangeError);
  });
});
