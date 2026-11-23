import { describe, expect, it } from 'vitest';
import { FALAS } from '../src/data/dialogos';
import { carregarSala, pontoDeEntrada } from '../src/rooms/parser';
import { existeSala, obterSala, SALA_INICIAL, todasAsSalas } from '../src/systems/RoomManager';

describe('RoomManager', () => {
  it('a sala inicial é a vila', () => {
    expect(SALA_INICIAL).toBe('vila');
    expect(obterSala(SALA_INICIAL).id).toBe('vila');
  });

  it('lança erro para sala desconhecida', () => {
    expect(() => obterSala('nao_existe')).toThrow(/nao_existe/);
    expect(existeSala('nao_existe')).toBe(false);
    expect(existeSala('vila')).toBe(true);
  });

  describe.each(todasAsSalas().map((s) => [s.id, s] as const))('sala %s', (_id, def) => {
    const sala = carregarSala(def);

    it('carrega sem erros e é cercada por paredes ou portas', () => {
      const borda = (col: number, lin: number) =>
        sala.tiles[lin][col] === 'parede' || sala.entidades.some((e) => e.col === col && e.lin === lin && e.tipo === 'porta');
      for (let col = 0; col < sala.largura; col++) {
        expect(borda(col, 0) && borda(col, sala.altura - 1)).toBe(true);
      }
      for (let lin = 0; lin < sala.altura; lin++) {
        expect(borda(0, lin) && borda(sala.largura - 1, lin)).toBe(true);
      }
    });

    it('todas as portas levam a salas existentes que têm porta de volta', () => {
      for (const porta of sala.entidades.filter((e) => e.tipo === 'porta')) {
        expect(existeSala(porta.destino!)).toBe(true);
        const destino = carregarSala(obterSala(porta.destino!));
        const entrada = pontoDeEntrada(destino, def.id);
        expect(entrada).not.toEqual(destino.spawn);
      }
    });

    it('todas as falas existem', () => {
      for (const e of sala.entidades.filter((x) => x.fala !== undefined)) {
        expect(FALAS[e.fala!]).toBeDefined();
      }
    });
  });

  it('a vila tem o Sábio e a sala de teste tem recurso', () => {
    const vila = carregarSala(obterSala('vila'));
    expect(vila.entidades.some((e) => e.tipo === 'npc' && e.fala === 'sabio_intro')).toBe(true);
    expect(obterSala('sala_teste').recurso).toEqual({ tipo: 'tocha', maximo: 3 });
  });
});
