import { describe, expect, it } from 'vitest';
import { limitar, limitesDaCamera } from '../src/systems/camera';

describe('limitesDaCamera', () => {
  it('usa o próprio mapa quando ele é maior que a vista', () => {
    expect(limitesDaCamera(512, 224, 320, 180)).toEqual({ x: 0, y: 0, largura: 512, altura: 224 });
  });

  it('expande e centraliza quando o mapa é menor que a vista', () => {
    // Sala de 256×128 numa vista de 320×180: sobram 64 e 52, divididos por igual.
    expect(limitesDaCamera(256, 128, 320, 180)).toEqual({ x: -32, y: -26, largura: 320, altura: 180 });
  });

  it('trata cada eixo de forma independente', () => {
    expect(limitesDaCamera(512, 128, 320, 180)).toEqual({ x: 0, y: -26, largura: 512, altura: 180 });
  });
});

describe('limitar', () => {
  it('mantém valores dentro do intervalo', () => {
    expect(limitar(5, 0, 10)).toBe(5);
  });

  it('prende nas pontas', () => {
    expect(limitar(-3, 0, 10)).toBe(0);
    expect(limitar(42, 0, 10)).toBe(10);
  });

  it('usa o ponto médio quando o intervalo é vazio', () => {
    expect(limitar(0, 30, 10)).toBe(20);
  });
});
