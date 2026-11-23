import { describe, expect, it } from 'vitest';
import { ResourceMeter } from '../src/systems/ResourceMeter';

describe('ResourceMeter', () => {
  it('começa cheio', () => {
    const r = new ResourceMeter(5);
    expect(r.atual).toBe(5);
    expect(r.maximo).toBe(5);
    expect(r.fracao).toBe(1);
    expect(r.vazio).toBe(false);
  });

  it('consome até esvaziar', () => {
    const r = new ResourceMeter(3);
    expect(r.consumir()).toBe(true);
    expect(r.consumir(2)).toBe(true);
    expect(r.atual).toBe(0);
    expect(r.vazio).toBe(true);
    expect(r.fracao).toBe(0);
  });

  it('não consome além do que resta', () => {
    const r = new ResourceMeter(2);
    expect(r.consumir(3)).toBe(false);
    expect(r.atual).toBe(2);
    r.consumir(2);
    expect(r.consumir()).toBe(false);
    expect(r.atual).toBe(0);
  });

  it('reinicia ao máximo', () => {
    const r = new ResourceMeter(4);
    r.consumir(3);
    r.reiniciar();
    expect(r.atual).toBe(4);
  });

  it.each([0, -1, 2.5, NaN])('rejeita máximo inválido %s', (m) => {
    expect(() => new ResourceMeter(m)).toThrow(RangeError);
  });

  it.each([0, -1, 1.5])('rejeita quantidade inválida %s', (q) => {
    expect(() => new ResourceMeter(3).consumir(q)).toThrow(RangeError);
  });
});
