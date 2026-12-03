import { describe, expect, it } from 'vitest';
import { TEXTOS } from '../src/data/dialogos';
import { alfaSobreOHeroi } from '../src/ui/sobreposicao';

describe('objetivo da HUD apaga com o herói atrás dele', () => {
  const caixa = { x: 16, y: 100, width: 380, height: 70 };

  it('sem posição do herói, ou longe, fica opaco', () => {
    expect(alfaSobreOHeroi(caixa, undefined, 40, 0.2)).toBe(1);
    expect(alfaSobreOHeroi(caixa, { x: 600, y: 300 }, 40, 0.2)).toBe(1);
  });

  it('atrás da caixa ou dentro da margem, apaga; logo fora da margem, não', () => {
    expect(alfaSobreOHeroi(caixa, { x: 200, y: 130 }, 40, 0.2)).toBe(0.2);
    expect(alfaSobreOHeroi(caixa, { x: 436, y: 130 }, 40, 0.2)).toBe(0.2);
    expect(alfaSobreOHeroi(caixa, { x: 200, y: 60 }, 40, 0.2)).toBe(0.2);
    expect(alfaSobreOHeroi(caixa, { x: 437, y: 130 }, 40, 0.2)).toBe(1);
    expect(alfaSobreOHeroi(caixa, { x: 200, y: 211 }, 40, 0.2)).toBe(1);
  });
});

describe('tela final', () => {
  it('tem a lição do chefe: crescimento fatorial e P vs NP', () => {
    expect(TEXTOS.fim.licao5).toContain('k!');
    expect(TEXTOS.fim.licao5).toContain('P vs NP');
  });
});
