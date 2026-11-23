import { describe, expect, it } from 'vitest';
import { MASMORRA_1 } from '../src/config';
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
        sala.tiles[lin][col] === 'parede' ||
        sala.entidades.some((e) => e.col === col && e.lin === lin && e.tipo === 'porta');
      for (let col = 0; col < sala.largura; col++) {
        expect(borda(col, 0) && borda(col, sala.altura - 1)).toBe(true);
      }
      for (let lin = 0; lin < sala.altura; lin++) {
        expect(borda(0, lin) && borda(sala.largura - 1, lin)).toBe(true);
      }
    });

    it('todas as portas levam a salas existentes, e o herói entra numa célula livre', () => {
      for (const porta of sala.entidades.filter((e) => e.tipo === 'porta')) {
        expect(existeSala(porta.destino!)).toBe(true);
        const destino = carregarSala(obterSala(porta.destino!));
        const entrada = pontoDeEntrada(destino, def.id);
        expect(destino.tiles[entrada.lin][entrada.col]).toBe('chao');
      }
    });

    it('todas as falas referenciadas existem', () => {
      const chaves = [
        ...sala.entidades.flatMap((e) => (e.fala ? [e.fala] : [])),
        ...(def.falaEntrada ? [def.falaEntrada] : []),
        ...(def.dica ? [def.dica] : []),
      ];
      for (const chave of chaves) expect(FALAS[chave]).toBeDefined();
    });

    it('a porta de saída do puzzle existe no mapa', () => {
      if (!def.puzzle) return;
      expect(sala.entidades.some((e) => e.tipo === 'porta' && e.simbolo === def.puzzle!.saida)).toBe(true);
    });
  });

  it('a vila tem o Sábio e a porta para a Masmorra 1', () => {
    const vila = carregarSala(obterSala('vila'));
    expect(vila.entidades.some((e) => e.tipo === 'npc' && e.fala === 'sabio_intro')).toBe(true);
    expect(vila.entidades.some((e) => e.tipo === 'porta' && e.destino === 'm1_s1')).toBe(true);
  });

  it.each(MASMORRA_1.salas.map((s) => [s.id, s] as const))(
    'sala %s segue a tabela da spec (n baús, tocha, ordem)',
    (id, esperado) => {
      const def = obterSala(id);
      const baus = carregarSala(def).entidades.filter((e) => e.tipo === 'bau');
      expect(baus).toHaveLength(esperado.n);
      expect(def.recurso).toEqual({ tipo: 'tocha', maximo: esperado.tocha });
      expect(def.puzzle?.ordenado).toBe(esperado.ordenado);
    },
  );

  it('valores da tabela 7.1', () => {
    expect(MASMORRA_1.salas.map((s) => [s.n, s.tocha, s.ordenado])).toEqual([
      [8, 8, true],
      [16, 5, true],
      [64, 7, true],
      [16, 16, false],
    ]);
  });

  it('as salas da masmorra 1 estão encadeadas e só a 1.3 dá a Lanterna', () => {
    const ids = ['vila', 'm1_s1', 'm1_s2', 'm1_s3', 'm1_s4', 'vila'];
    for (let i = 1; i < ids.length - 1; i++) {
      const def = obterSala(ids[i]);
      expect(def.destinos).toEqual({ V: ids[i - 1], D: ids[i + 1] });
    }
    expect(todasAsSalas().filter((s) => s.concedeItem === 'lanterna').map((s) => s.id)).toEqual(['m1_s3']);
  });
});
