import { describe, expect, it } from 'vitest';
import { HEROI, TRONO } from '../src/config';
import { TEXTOS_OBJETIVO } from '../src/data/dialogos';
import { type Ataque, direcaoSegura, direcoesEmLeque, Golpe, Saraivada } from '../src/logic/projeteis';
import { montarFase } from '../src/rooms/trono';

const perto = (a: number, b: number) => expect(a).toBeCloseTo(b, 9);
const ataque = (o: Partial<Ataque> = {}): Ataque => ({ intervaloMs: 1000, tiros: 1, abertura: 0, velocidade: 100, ...o });
const arena = { minX: 0, maxX: 1000, minY: 0, maxY: 1000 };
const origem = { x: 500, y: 0 };
const longe = { x: 500, y: 900 };

describe('direções do disparo', () => {
  it('tiro único aponta direto para o alvo', () => {
    const [d] = direcoesEmLeque({ x: 0, y: 0 }, { x: 3, y: 4 }, 1, 0);
    perto(d.x, 0.6);
    perto(d.y, 0.8);
  });

  it('leque: espalhado igualmente pela abertura, centrado no alvo e unitário', () => {
    const ds = direcoesEmLeque({ x: 0, y: 0 }, { x: 0, y: 10 }, 3, 0.6);
    const angulos = ds.map((d) => Math.atan2(d.y, d.x));
    perto(angulos[0], Math.PI / 2 - 0.3);
    perto(angulos[1], Math.PI / 2);
    perto(angulos[2], Math.PI / 2 + 0.3);
    for (const d of ds) perto(Math.hypot(d.x, d.y), 1);
  });
});

describe('Saraivada', () => {
  it('só dispara depois do intervalo e recomeça a contagem', () => {
    const s = new Saraivada(ataque(), origem, arena);
    s.avancar(999, longe, 5);
    expect(s.projeteis).toHaveLength(0);
    s.avancar(1, longe, 5);
    expect(s.projeteis).toHaveLength(1);
    s.avancar(999, longe, 5);
    expect(s.projeteis).toHaveLength(1);
  });

  it('um quadro longo dispara uma vez só (sem rajada acumulada)', () => {
    const s = new Saraivada(ataque({ tiros: 3, abertura: 0.5 }), origem, arena);
    s.avancar(10_000, longe, 5);
    expect(s.projeteis).toHaveLength(3);
  });

  it('move na velocidade do ataque, na direção mirada', () => {
    const s = new Saraivada(ataque(), origem, arena);
    s.avancar(1000, longe, 5);
    s.avancar(500, longe, 5);
    const [p] = s.projeteis;
    perto(p.x, 500);
    perto(p.y, 50);
  });

  it('some ao sair da arena', () => {
    const s = new Saraivada(ataque({ intervaloMs: 100_000 }), origem, { ...arena, maxY: 40 });
    s.avancar(100_000, longe, 5);
    s.avancar(300, longe, 5);
    expect(s.projeteis).toHaveLength(1);
    s.avancar(200, longe, 5);
    expect(s.projeteis).toHaveLength(0);
  });

  it('acerto: devolve o projétil, que sai de cena; errar devolve null', () => {
    const s = new Saraivada(ataque({ intervaloMs: 100_000 }), origem, arena);
    const alvo = { x: 500, y: 100 };
    s.avancar(100_000, alvo, 5);
    expect(s.avancar(900, alvo, 5)).toBeNull();
    const acerto = s.avancar(100, alvo, 5);
    perto(acerto!.dx, 0);
    perto(acerto!.dy, 1);
    expect(s.projeteis).toHaveLength(0);
  });

  it('limpar: some com tudo e zera a contagem', () => {
    const s = new Saraivada(ataque(), origem, arena);
    s.avancar(1500, longe, 5);
    s.limpar();
    expect(s.projeteis).toHaveLength(0);
    s.avancar(999, longe, 5);
    expect(s.projeteis).toHaveLength(0);
  });
});

describe('Golpe (acerto: empurra, atordoa, protege)', () => {
  const config = { atordoadoMs: 700, empurraoMs: 150, empurraoVelocidade: 100, invulneravelMs: 1400 };

  it('sem acerto o jogador controla', () => {
    const g = new Golpe(config);
    expect(g.velocidade(0)).toBeNull();
    expect(g.atordoado(0)).toBe(false);
    expect(g.invulneravel(0)).toBe(false);
  });

  it('empurrão, depois parado, depois controle de volta; invulnerável por mais tempo', () => {
    const g = new Golpe(config);
    expect(g.atingir(1000, { x: 0, y: 1 })).toBe(true);
    expect(g.velocidade(1000)).toEqual({ x: 0, y: 100 });
    expect(g.velocidade(1149)).toEqual({ x: 0, y: 100 });
    expect(g.velocidade(1150)).toEqual({ x: 0, y: 0 });
    expect(g.velocidade(1699)).toEqual({ x: 0, y: 0 });
    expect(g.velocidade(1700)).toBeNull();
    expect(g.invulneravel(2399)).toBe(true);
    expect(g.invulneravel(2400)).toBe(false);
  });

  it('novo acerto durante a invulnerabilidade é ignorado', () => {
    const g = new Golpe(config);
    g.atingir(0, { x: 1, y: 0 });
    expect(g.atingir(1000, { x: -1, y: 0 })).toBe(false);
    expect(g.atordoado(1000)).toBe(false);
    expect(g.atingir(1400, { x: -1, y: 0 })).toBe(true);
  });

  it('reiniciar esquece o acerto', () => {
    const g = new Golpe(config);
    g.atingir(0, { x: 1, y: 0 });
    g.reiniciar();
    expect(g.velocidade(10)).toBeNull();
  });
});

describe('empurrão seguro', () => {
  const heroi = { x: 100, y: 100 };
  const baixo = { x: 0, y: 1 };

  it('empurra quando não há cristal no caminho', () => {
    expect(direcaoSegura(heroi, baixo, 16, [{ x: 100, y: 200 }], 10)).toEqual(baixo);
  });

  it('não empurra para cima de um cristal não tocado (no destino ou no meio do caminho)', () => {
    expect(direcaoSegura(heroi, baixo, 16, [{ x: 100, y: 120 }], 10)).toEqual({ x: 0, y: 0 });
    expect(direcaoSegura(heroi, baixo, 40, [{ x: 100, y: 120 }], 10)).toEqual({ x: 0, y: 0 });
  });
});

describe('ataques do Trono', () => {
  it('cada fase leva o seu ataque, mais intenso que o da anterior', () => {
    const fases = TRONO.fases.map(montarFase);
    fases.forEach((f, i) => expect(f.ataque).toBe(TRONO.fases[i].ataque));
    const tirosPorSegundo = fases.map((f) => (f.ataque.tiros * 1000) / f.ataque.intervaloMs);
    for (let i = 1; i < tirosPorSegundo.length; i++) expect(tirosPorSegundo[i]).toBeGreaterThan(tirosPorSegundo[i - 1]);
  });

  it('dá para fugir: projéteis mais lentos que o herói e o empurrão menor que a distância de toque + folga', () => {
    for (const f of TRONO.fases) expect(f.ataque.velocidade).toBeLessThan(HEROI.velocidade);
    const { empurraoVelocidade, empurraoMs, atordoadoMs, invulneravelMs } = TRONO.golpe;
    expect((empurraoVelocidade * empurraoMs) / 1000).toBeLessThan(2 * TRONO.raioToque);
    expect(invulneravelMs).toBeGreaterThan(atordoadoMs);
  });

  it('o objetivo avisa que os projéteis não gastam mana', () => {
    expect(TEXTOS_OBJETIVO.tsp()).toContain('não gastam mana');
  });
});
