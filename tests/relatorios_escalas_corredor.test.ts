import { describe, expect, it } from 'vitest';
import { corredorDeBusca } from '../src/rooms/masmorra1';
import { falaFalhaBusca, relatorioBusca } from '../src/systems/relatorios';
import { escalaLinear, escalaLog, marcasEixo, potenciasDe10 } from '../src/ui/escalas';

describe('corredorDeBusca', () => {
  it('gera o corredor com n baús entre as portas', () => {
    expect(corredorDeBusca(3)).toEqual([
      '#######',
      '#.....#',
      '#.CCC.#',
      'V..P..D',
      '#.....#',
      '#######',
    ]);
  });

  it('todas as linhas têm n + 4 colunas', () => {
    expect(corredorDeBusca(64).every((l) => l.length === 68)).toBe(true);
  });

  it.each([0, -2, 1.5])('rejeita n inválido %s', (n) => {
    expect(() => corredorDeBusca(n)).toThrow(RangeError);
  });
});

describe('relatorioBusca', () => {
  it('sala ordenada: suas aberturas vs linear (n) vs binária (⌊log₂ n⌋+1)', () => {
    const r = relatorioBusca('Sala 1.2', 16, 5, true);
    expect(r.linhas.map((l) => l.valor)).toEqual([5, 16, 5]);
    expect(r.linhas.map((l) => l.classe)).toEqual([undefined, 'Θ(n)', 'Θ(log n)']);
    expect(r.marca).toBe(5);
    expect(r.classes).toEqual(['logaritmica', 'linear']);
    expect(r.explicacao).toContain('⌊log₂ 16⌋ + 1 = 5');
    expect(r.explicacao).toContain('dentro do pior caso');
  });

  it('sala ordenada acima do ótimo explica a diferença', () => {
    const r = relatorioBusca('Sala 1.1', 8, 7, true);
    expect(r.explicacao).toContain('garante no máximo 4');
  });

  it('gráfico: curvas n e ⌊log₂ n⌋+1 e o ponto do jogador', () => {
    const { grafico } = relatorioBusca('Sala 1.3', 64, 7, true);
    expect(grafico.xMax).toBe(80);
    expect(grafico.curvas.map((c) => c.f(64))).toEqual([64, 7]);
    expect(grafico.curvas[1].f(0)).toBe(1);
    expect(grafico.ponto).toMatchObject({ x: 64, y: 7 });
  });

  it('Sala do Caos: ótimo sem ordem é n e explica a pré-condição', () => {
    const r = relatorioBusca('Caos', 16, 16, false);
    expect(r.linhas.map((l) => l.valor)).toEqual([16, 16, 16]);
    expect(r.classes).toEqual(['linear']);
    expect(r.explicacao).toContain('pré-condição');
  });
});

describe('escalas do gráfico', () => {
  it('escalaLinear mapeia as pontas e o meio (eixo y invertido também)', () => {
    const e = escalaLinear(0, 10, 100, 0);
    expect(e(0)).toBe(100);
    expect(e(10)).toBe(0);
    expect(e(5)).toBe(50);
    expect(() => escalaLinear(1, 1, 0, 10)).toThrow(RangeError);
  });

  it('escalaLog espaça potências de 10 por igual e prende valores ≤ 0', () => {
    const e = escalaLog(1, 100, 0, 200);
    expect(e(1)).toBe(0);
    expect(e(10)).toBeCloseTo(100);
    expect(e(100)).toBeCloseTo(200);
    expect(e(0)).toBe(0);
    expect(() => escalaLog(0, 10, 0, 1)).toThrow(RangeError);
    expect(() => escalaLog(10, 10, 0, 1)).toThrow(RangeError);
  });

  it('marcasEixo gera marcas inteiras de 0 até max', () => {
    expect(marcasEixo(10, 5)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(marcasEixo(3, 10)).toEqual([0, 1, 2, 3]);
    expect(marcasEixo(80, 4)).toEqual([0, 20, 40, 60, 80]);
    expect(marcasEixo(0, 4)).toEqual([0]);
  });

  it('potenciasDe10 lista 1, 10, 100... até max', () => {
    expect(potenciasDe10(1500)).toEqual([1, 10, 100, 1000]);
    expect(potenciasDe10(0.5)).toEqual([]);
  });
});

describe('falaFalhaBusca', () => {
  it('busca linear na 1.2 recebe o texto do pior caso n', () => {
    const fala = falaFalhaBusca(16, 5, [1, 2, 3, 4, 5], 11, 0);
    expect(fala.linhas.join(' ')).toContain('Você abriu os baús um por um. Com 16 baús, o pior caso exige 16 aberturas, mas sua tocha só tinha 5.');
    expect(fala.linhas.join(' ')).toContain('⌊log₂ 16⌋ + 1 = 5');
  });

  it('outra estratégia recebe candidatos restantes e desperdícios', () => {
    const fala = falaFalhaBusca(64, 7, [10, 40, 20, 30, 35, 37, 1], 3, 1);
    const texto = fala.linhas.join(' ');
    expect(texto).toContain('3 baús ainda possíveis');
    expect(texto).toContain('1 baú(s) que as runas já tinham descartado');
    expect(texto).toContain('= 7 aberturas bastam');
  });

  it('sem desperdício, não menciona baús descartados', () => {
    const texto = falaFalhaBusca(16, 5, [8, 12, 14, 13, 15], 1, 0).linhas.join(' ');
    expect(texto).not.toContain('descartado');
  });
});
