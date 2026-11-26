import { describe, expect, it } from 'vitest';
import { TRONO } from '../src/config';
import {
  comprimentoRota,
  distancia,
  EPSILON,
  ForcaBruta,
  formatarDuracao,
  heldKarp,
  Percurso,
  type Ponto,
  posicoesDaFase,
  proximaPermutacao,
  rotasDistintas,
  vizinhoMaisProximo,
} from '../src/logic/tsp';
import { arenaMapa, montarFase } from '../src/rooms/trono';

const QUADRADO: Ponto[] = [
  { x: 0, y: 0 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
  { x: 1, y: 0 },
];

/** Melhor rota por força bruta (todas as permutações), para conferir o Held-Karp. */
function otimoForcaBruta(pontos: readonly Ponto[]): number {
  const f = new ForcaBruta(pontos);
  while (!f.terminou) f.avancar(10_000);
  return f.melhor;
}

/** Distância de p ao segmento ab. */
function distanciaAoSegmento(p: Ponto, a: Ponto, b: Ponto): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Seguindo a rota em linha reta, nenhum trecho passa perto de um cristal ainda não coletado. */
function caminhavel(pontos: readonly Ponto[], ordem: readonly number[], folga: number): boolean {
  const seq = [0, ...ordem, 0];
  const restantes = new Set(ordem);
  for (let i = 0; i + 1 < seq.length; i++) {
    restantes.delete(seq[i + 1]);
    for (const r of restantes) {
      if (distanciaAoSegmento(pontos[r], pontos[seq[i]], pontos[seq[i + 1]]) < folga) return false;
    }
  }
  return true;
}

describe('rotas e contagens', () => {
  it('comprimento é a soma trono → cristais → trono', () => {
    expect(comprimentoRota(QUADRADO, [1, 2, 3])).toBe(4);
    expect(comprimentoRota(QUADRADO, [2, 1, 3])).toBeCloseTo(2 + 2 * Math.SQRT2);
    expect(distancia({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it('rotas distintas = k!/2: 12, 2.520 e 239.500.800 (tabela 7.5)', () => {
    expect([4, 7, 12].map(rotasDistintas)).toEqual([12, 2520, 239_500_800]);
    expect(rotasDistintas(1)).toBe(1);
  });

  it('próxima permutação em ordem lexicográfica', () => {
    const a = [1, 2, 3];
    const vistas = [[...a]];
    while (proximaPermutacao(a)) vistas.push([...a]);
    expect(vistas).toEqual([
      [1, 2, 3],
      [1, 3, 2],
      [2, 1, 3],
      [2, 3, 1],
      [3, 1, 2],
      [3, 2, 1],
    ]);
  });

  it('força bruta avalia exatamente k!/2 rotas e acha o ótimo', () => {
    for (let k = 1; k <= 6; k++) {
      const pontos = posicoesDaFase(k, k, TRONO.area, TRONO.trono, 2);
      const f = new ForcaBruta(pontos);
      while (!f.terminou) f.avancar(7);
      expect(f.avaliadas).toBe(rotasDistintas(k));
      expect(f.melhor).toBeCloseTo(heldKarp(pontos).comprimento, 9);
    }
  });

  it.each([
    [5, '5,0 segundos'],
    [90, '1,5 minutos'],
    [36_000, '10,0 horas'],
    [3 * 86_400, '3,0 dias'],
    [5000 * 365 * 86_400, '5.000 anos'],
    [0.2, '0,2 segundos'],
    [19_996_217_616 * 365 * 86_400, '20,0 bilhões de anos'],
    [3.5e6 * 365 * 86_400, '3,5 milhões de anos'],
  ])('formatarDuracao(%d) = %s', (s, texto) => {
    expect(formatarDuracao(s)).toBe(texto);
  });
});

describe('Held-Karp e vizinho mais próximo', () => {
  it('Held-Karp bate com a força bruta (k ≤ 8, várias seeds)', () => {
    for (let seed = 1; seed <= 6; seed++) {
      for (const k of [3, 5, 8]) {
        const pontos = posicoesDaFase(seed * 10 + k, k, TRONO.area, TRONO.trono, 2);
        const hk = heldKarp(pontos);
        expect(hk.comprimento).toBeCloseTo(otimoForcaBruta(pontos), 9);
        expect(comprimentoRota(pontos, hk.ordem)).toBeCloseTo(hk.comprimento, 9);
        expect([...hk.ordem].sort((a, b) => a - b)).toEqual(Array.from({ length: k }, (_, i) => i + 1));
      }
    }
  });

  it('vizinho mais próximo segue o mais perto do último ponto (empate: índice menor)', () => {
    expect(vizinhoMaisProximo(QUADRADO).ordem).toEqual([1, 2, 3]);
    const empate: Ponto[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: -1, y: 0 },
    ];
    expect(vizinhoMaisProximo(empate).ordem).toEqual([1, 2]);
    expect(heldKarp([{ x: 0, y: 0 }])).toEqual({ ordem: [], comprimento: 0 });
  });
});

describe('Percurso (mana = orçamento de distância)', () => {
  it('soma pela ordem de coleta; tocar de novo não conta; o trono só fecha no fim', () => {
    const p = new Percurso(QUADRADO, 4);
    expect(p.voltarAoTrono()).toEqual({ tipo: 'faltam' });
    expect(p.coletar(1)).toBe('ok');
    expect(p.coletar(1)).toBe('ok');
    expect(p.gasto).toBe(1);
    p.coletar(2);
    p.coletar(3);
    expect(p.completo).toBe(true);
    expect(p.voltarAoTrono()).toEqual({ tipo: 'venceu', comprimento: 4 });
    expect(p.rota).toEqual([1, 2, 3]);
  });

  it('terminar exatamente no orçamento passa; passar dele estoura', () => {
    const justo = new Percurso(QUADRADO, 4 - EPSILON / 2);
    [1, 2, 3].forEach((i) => justo.coletar(i));
    expect(justo.voltarAoTrono().tipo).toBe('venceu');

    const caro = new Percurso(QUADRADO, 3);
    expect(caro.coletar(2)).toBe('ok');
    expect(caro.coletar(1)).toBe('ok');
    expect(caro.coletar(3)).toBe('estourou');
    expect(caro.restante).toBe(0);
  });

  it('a Bússola aponta do ÚLTIMO ponto da rota e sua sequência é a rota do vizinho mais próximo', () => {
    const pontos = montarFase(TRONO.fases[2]).pontos;
    const p = new Percurso(pontos, Infinity);
    const alvos: number[] = [];
    while (!p.completo) {
      const alvo = p.alvoDaBussola();
      alvos.push(alvo);
      p.coletar(alvo);
    }
    expect(alvos).toEqual(vizinhoMaisProximo(pontos).ordem);
    expect(p.alvoDaBussola()).toBe(0);
  });

  it('valida o cristal', () => {
    expect(() => new Percurso(QUADRADO, 9).coletar(0)).toThrow(RangeError);
    expect(() => new Percurso(QUADRADO, 9).coletar(4)).toThrow(RangeError);
  });
});

describe('fases do Trono (tabela 7.5)', () => {
  const fases = TRONO.fases.map(montarFase);

  it('k = 4, 7 e 12 cristais, com espaço mínimo entre eles e o trono', () => {
    expect(fases.map((f) => f.pontos.length - 1)).toEqual([4, 7, 12]);
    for (const { pontos } of fases) {
      expect(pontos[0]).toEqual(TRONO.trono);
      for (let i = 0; i < pontos.length; i++) {
        for (let j = i + 1; j < pontos.length; j++) {
          expect(distancia(pontos[i], pontos[j])).toBeGreaterThanOrEqual(TRONO.espacoMinimo);
        }
      }
    }
  });

  it('orçamentos: ótimo × 1,05, ótimo × 1,15 e vizinho × 1,05; o ótimo sempre cabe', () => {
    const [f1, f2, f3] = fases;
    expect(f1.orcamento).toBeCloseTo(heldKarp(f1.pontos).comprimento * 1.05, 9);
    expect(f2.orcamento).toBeCloseTo(heldKarp(f2.pontos).comprimento * 1.15, 9);
    expect(f3.orcamento).toBeCloseTo(vizinhoMaisProximo(f3.pontos).comprimento * 1.05, 9);
    for (const f of fases) expect(heldKarp(f.pontos).comprimento).toBeLessThanOrEqual(f.orcamento);
  });

  it('fase 3: o vizinho mais próximo não é ótimo, mas seguir a Bússola cabe no orçamento (aceite)', () => {
    const f3 = fases[2];
    const nn = vizinhoMaisProximo(f3.pontos);
    expect(nn.comprimento).toBeGreaterThan(heldKarp(f3.pontos).comprimento + EPSILON);
    const p = new Percurso(f3.pontos, f3.orcamento);
    for (const i of nn.ordem) expect(p.coletar(i)).toBe('ok');
    expect(p.voltarAoTrono().tipo).toBe('venceu');
  });

  it('fases 1 e 2: só a Bússola não basta (o vizinho estoura o orçamento)', () => {
    for (const f of fases.slice(0, 2)) {
      expect(vizinhoMaisProximo(f.pontos).comprimento).toBeGreaterThan(f.orcamento);
    }
  });

  it('as rotas pretendidas são caminháveis: nenhum trecho roça outro cristal ainda não coletado', () => {
    const [f1, f2, f3] = fases;
    expect(caminhavel(f1.pontos, heldKarp(f1.pontos).ordem, TRONO.folgaCaminho)).toBe(true);
    expect(caminhavel(f2.pontos, heldKarp(f2.pontos).ordem, TRONO.folgaCaminho)).toBe(true);
    expect(caminhavel(f3.pontos, vizinhoMaisProximo(f3.pontos).ordem, TRONO.folgaCaminho)).toBe(true);
    // A folga cobre o raio de toque + metade do corpo do herói, em tiles.
    expect(TRONO.folgaCaminho * 16).toBeGreaterThan(TRONO.raioToque + 5);
  });

  it('com o zoom da arena, a arena inteira cabe na tela (todos os cristais à vista)', () => {
    expect(TRONO.arena.largura * 16 * TRONO.zoom).toBeLessThanOrEqual(960);
    expect(TRONO.arena.altura * 16 * TRONO.zoom).toBeLessThanOrEqual(540);
  });

  it('mapa da arena: herói começa sobre o trono, porta de volta na parede oeste', () => {
    const mapa = arenaMapa(TRONO.arena.largura, TRONO.arena.altura, TRONO.trono);
    expect(mapa).toHaveLength(TRONO.arena.altura);
    expect(mapa.every((l) => l.length === TRONO.arena.largura)).toBe(true);
    expect(mapa[TRONO.trono.y][TRONO.trono.x]).toBe('P');
    expect(mapa[Math.floor(TRONO.arena.altura / 2)][0]).toBe('V');
  });
});
