import { describe, expect, it } from 'vitest';
import { MASMORRA_3 } from '../src/config';
import { TEXTOS_LACOS } from '../src/data/dialogos';
import { LINEAR, LOGARITMICA, N_LOG_N, QUADRATICA } from '../src/logic/complexidade';
import { avaliarMontagem, type Mecanismo } from '../src/logic/lacos';
import {
  explicarMecanismo,
  falaMontagemRecusada,
  paginasDoMecanismo,
  relatorioLacos,
  relatorioPrevisao,
} from '../src/systems/relatorios';
import { progressoInicial } from '../src/systems/progresso';
import { type Armazenamento, SaveSystem } from '../src/systems/SaveSystem';
import { espacarMarcas, numeroGrande, rotuloCompacto } from '../src/ui/escalas';

const exemplo: Mecanismo = [['linear', 'dobradora'], ['linear']];

describe('explicarMecanismo', () => {
  it('descreve cada coluna e a regra da soma (exemplo da spec)', () => {
    const texto = explicarMecanismo(exemplo);
    expect(texto).toContain('coluna A aninha linear ⊃ dobradora: Θ(n log n)');
    expect(texto).toContain('coluna B tem um laço linear: Θ(n)');
    expect(texto).toContain('domina o termo que cresce mais rápido: Θ(n log n)');
  });

  it('com uma coluna só não fala da soma; colunas vazias são ignoradas', () => {
    const texto = explicarMecanismo([[], ['dobradora']]);
    expect(texto).toBe(TEXTOS_LACOS.colunaUnica('B', 'dobradora', 'Θ(log n)'));
  });
});

describe('falaMontagemRecusada', () => {
  it('classe errada: explica a montagem e diz se cresce rápido ou devagar demais', () => {
    const mec: Mecanismo = [['linear', 'linear']];
    const av = avaliarMontagem(mec, { classe: LINEAR });
    if (av.tipo === 'ok') throw new Error('deveria recusar');
    const texto = falaMontagemRecusada(av, mec, LINEAR).linhas.join(' ');
    expect(texto).toContain('Θ(n²)');
    expect(texto).toContain('pede Θ(n)');
    expect(texto).toContain('rápido');
  });

  it('vazio, excesso e colunas usam os textos próprios', () => {
    expect(falaMontagemRecusada({ tipo: 'vazio' }, [[]], LINEAR)).toEqual(TEXTOS_LACOS.avisoVazio());
    expect(falaMontagemRecusada({ tipo: 'excessoEngrenagens', usadas: 3, maximo: 2 }, [], LOGARITMICA)).toEqual(
      TEXTOS_LACOS.avisoExcesso(3, 2),
    );
    expect(falaMontagemRecusada({ tipo: 'colunasInsuficientes', usadas: 1, minimo: 2 }, [], QUADRATICA)).toEqual(
      TEXTOS_LACOS.avisoColunas(1, 2),
    );
  });
});

describe('relatorioLacos', () => {
  const r = relatorioLacos('Sala 3.3', exemplo, N_LOG_N, MASMORRA_3.nsDeTeste);

  it('voltas para 8, 64 e 1024, com a classe montada e a exigida', () => {
    expect(r.linhas.map((l) => [l.valor, l.classe])).toEqual([
      [8 * 3 + 8, undefined],
      [64 * 6 + 64, undefined],
      [1024 * 10 + 1024, 'Θ(n log n)'],
      ['Θ(n log n)', undefined],
    ]);
    expect(r.marca).toBe(64 * 6 + 64);
  });

  it('gráfico em escala log, com curvas ≥ 1 (log de 0 quebraria o traço)', () => {
    expect(r.grafico.escalaY).toBe('log');
    expect(r.grafico.xMax).toBe(1280);
    expect(r.grafico.ponto).toMatchObject({ x: 1024, y: 11264 });
    for (const curva of r.grafico.curvas) {
      for (const x of [1, 1.5, 2, 1280]) expect(curva.f(x)).toBeGreaterThanOrEqual(1);
    }
  });

  it('libera no Bestiário as classes das colunas e do total', () => {
    expect(r.classes).toEqual(['nlogn', 'linear', 'nlogn']);
    expect(paginasDoMecanismo([['linear', 'linear', 'linear']])).toEqual([]);
  });
});

describe('relatorioPrevisao (Relógio Selado)', () => {
  it('previsão vs voltas reais para n = 16 e a marca é o número de tentativas', () => {
    const r = relatorioPrevisao('Relógio', [['linear', 'dobradora']], 16, 2);
    expect(r.linhas.map((l) => l.valor)).toEqual([64, 64]);
    expect(r.linhas[1].classe).toBe('Θ(n log n)');
    expect(r.marca).toBe(2);
    expect(r.explicacao).toContain('64');
  });
});

describe('dicas progressivas do Relógio Selado', () => {
  it('a 2ª dica é diferente da 1ª, mesmo na mesma direção, e fica concreta com o n', () => {
    const primeira = TEXTOS_LACOS.errouPrevisao(16, 'maior', 2, 1, 16).linhas;
    const segunda = TEXTOS_LACOS.errouPrevisao(32, 'maior', 1, 2, 16).linhas;
    expect(segunda[1]).not.toBe(primeira[1]);
    expect(segunda[1]).toContain('n = 16');
    expect(segunda[1]).not.toContain('64');
    expect(primeira[2]).toContain('2 tentativa');
  });

  it('na 1ª dica, a direção muda o conselho', () => {
    const mais = TEXTOS_LACOS.errouPrevisao(16, 'maior', 2, 1, 16).linhas[1];
    const menos = TEXTOS_LACOS.errouPrevisao(256, 'menor', 2, 1, 16).linhas[1];
    expect(mais).not.toBe(menos);
  });
});

describe('rotuloCompacto', () => {
  it.each([
    [0, '0'],
    [950, '950'],
    [1000, '1 mil'],
    [1500, '1,5 mil'],
    [100000, '100 mil'],
    [1000000, '1 mi'],
    [2500000000, '2,5 bi'],
    [1.3e12, '1,3 tri'],
  ])('%d → %s', (v, texto) => {
    expect(rotuloCompacto(v)).toBe(texto);
  });
});

describe('save com os itens da Masmorra 3', () => {
  it('a Engrenagem Mestra é um item válido', () => {
    const mapa = new Map<string, string>();
    const armazenamento: Armazenamento = {
      getItem: (k) => mapa.get(k) ?? null,
      setItem: (k, v) => void mapa.set(k, v),
      removeItem: (k) => void mapa.delete(k),
    };
    const save = new SaveSystem(() => armazenamento, 'teste');
    const p = { ...progressoInicial('m3_s6'), itens: ['grimorio', 'engrenagemMestra'] as const };
    save.salvar(p);
    expect(save.carregar()).toEqual(p);
  });
});

describe('numeroGrande', () => {
  it.each([
    [239_500_800, '239,5 mi'],
    [6.5e11, '650 bi'],
    [1.2e18, '1,2 × 10¹⁸'],
    [7.76e24, '7,8 × 10²⁴'],
  ])('%d → %s', (v, texto) => {
    expect(numeroGrande(v)).toBe(texto);
  });
});

describe('espacarMarcas', () => {
  it('mantém no máximo o limite, pulando de forma regular', () => {
    const potencias = Array.from({ length: 14 }, (_, i) => 10 ** i);
    const marcas = espacarMarcas(potencias, 7);
    expect(marcas).toHaveLength(7);
    expect(marcas.slice(0, 3)).toEqual([1, 100, 10_000]);
    expect(espacarMarcas([1, 10, 100], 7)).toEqual([1, 10, 100]);
  });
});
