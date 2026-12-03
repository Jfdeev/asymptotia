import { describe, expect, it } from 'vitest';
import { TRONO } from '../src/config';
import { fatorial, heldKarp, vizinhoMaisProximo } from '../src/logic/tsp';
import { montarFase } from '../src/rooms/trono';
import { formatarRecurso } from '../src/ui/escalas';
import { progressoInicial } from '../src/systems/progresso';
import {
  estatisticasFinais,
  falaAbsorve,
  formatarDistancia,
  percentualAcima,
  relatorioTrono,
} from '../src/systems/relatorios';

const fase3 = montarFase(TRONO.fases[2]);

describe('relatório final do Trono (aceite: o ótimo mostrado bate com o Held-Karp)', () => {
  const nn = vizinhoMaisProximo(fase3.pontos);
  const r = relatorioTrono('Trono', fase3.pontos, nn.comprimento);
  const otimo = heldKarp(fase3.pontos).comprimento;

  it('linha "Ótima (Held-Karp)" = heldKarp(pontos), e as outras com % acima do ótimo', () => {
    expect(r.linhas[1].valor).toBe(formatarDistancia(otimo));
    const pct = percentualAcima(nn.comprimento, otimo).toLocaleString('pt-BR', {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
    });
    expect(r.linhas[0].valor).toBe(`${formatarDistancia(nn.comprimento)} (+${pct}%)`);
    expect(r.linhas[2].valor).toBe(r.linhas[0].valor);
  });

  it('gráfico k², 2ᵏ e k! em escala log, com as rotas da fase 3', () => {
    expect(r.grafico.escalaY).toBe('log');
    expect(r.grafico.curvas.map((c) => c.f(12))).toEqual([144, 4096, fatorial(12)]);
    expect(r.grafico.curvas.map((c) => c.f(0.5))).toEqual([1, 2, 1]);
    expect(r.grafico.ponto).toMatchObject({ x: 12, y: 239_500_800 });
  });

  it('libera as páginas exponencial e fatorial do Bestiário; a marca é a distância', () => {
    expect(r.classes).toEqual(['exponencial', 'fatorial']);
    expect(r.marca).toBe(nn.comprimento);
  });

  it('mana na HUD: inteiros como estão, distâncias com uma casa', () => {
    expect([formatarRecurso(5), formatarRecurso(78.24), formatarRecurso(0.06)]).toEqual(['5', '78,2', '0,1']);
  });

  it('percentual acima do ótimo', () => {
    expect(percentualAcima(110, 100)).toBeCloseTo(10);
    expect(percentualAcima(100, 100)).toBe(0);
    expect(formatarDistancia(64.43)).toBe('64,4');
  });
});

describe('fala do Rei ao absorver a mana', () => {
  it('cita o gasto, o orçamento e o ótimo da fase', () => {
    const texto = falaAbsorve(50, 40.4, fase3.pontos).linhas.join(' ');
    expect(texto).toContain('50,0');
    expect(texto).toContain('40,4');
    expect(texto).toContain(formatarDistancia(heldKarp(fase3.pontos).comprimento));
  });
});

describe('estatísticas do final', () => {
  it('soma as marcas por masmorra; voltas sem o Relógio Selado; distância do Trono', () => {
    const p = {
      ...progressoInicial('trono'),
      melhores: { m1_s1: 4, m1_s2: 5, m2_s1: 3, m2_s3: 43, m3_s1: 1088, m3_s6: 2, m4_s4: 220, trono: 74.5 },
    };
    expect(estatisticasFinais(p)).toEqual({ aberturas: 9, comparacoes: 46, voltas: 1088, distancia: 74.5 });
  });

  it('masmorras sem marca (puladas) ficam como null', () => {
    expect(estatisticasFinais(progressoInicial('vila'))).toEqual({
      aberturas: null,
      comparacoes: null,
      voltas: null,
      distancia: null,
    });
  });
});

describe('créditos do final', () => {
  it('lista a equipe', async () => {
    const { TEXTOS } = await import('../src/data/dialogos');
    for (const nome of ['João Felipe Soares', 'Vithor dos Santos', 'Paulo Ricardo']) {
      expect(TEXTOS.fim.creditos).toContain(nome);
    }
  });
});
