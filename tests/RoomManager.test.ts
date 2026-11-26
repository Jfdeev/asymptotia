import { describe, expect, it } from 'vitest';
import { INTERACAO, MASMORRA_1, MASMORRA_2, MASMORRA_3, MASMORRA_4, TILE, TRONO } from '../src/config';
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

    it('todo objeto tem uma célula livre onde é o alvo mais próximo, sem empate', () => {
      // Regra do prompt: pilares só disputam entre si (tecla J); o resto disputa o E, portas incluídas.
      const centro = (c: { col: number; lin: number }) => ({
        x: c.col * TILE.tamanho + TILE.tamanho / 2,
        y: c.lin * TILE.tamanho + TILE.tamanho / 2,
      });
      const livres = sala.tiles.flatMap((linha, lin) =>
        linha.flatMap((t, col) =>
          t === 'chao' && !sala.entidades.some((e) => e.col === col && e.lin === lin) ? [{ col, lin }] : [],
        ),
      );
      for (const alvo of sala.entidades) {
        const rivais = sala.entidades.filter((e) => (e.tipo === 'pilar') === (alvo.tipo === 'pilar'));
        const alcancavel = livres.some((cel) => {
          const h = centro(cel);
          const dist = (e: { col: number; lin: number }) => Math.hypot(centro(e).x - h.x, centro(e).y - h.y);
          const d = dist(alvo);
          return d <= INTERACAO.raio && rivais.every((o) => o === alvo || dist(o) > d);
        });
        expect(alcancavel, `${alvo.tipo} '${alvo.simbolo}' em (${alvo.col}, ${alvo.lin})`).toBe(true);
      }
    });

    it('a porta de saída do puzzle existe no mapa', () => {
      // O chefe (tsp) não tem porta de saída: vencer leva ao final.
      if (!def.puzzle || def.puzzle.tipo === 'tsp') return;
      const { saida } = def.puzzle;
      expect(sala.entidades.some((e) => e.tipo === 'porta' && e.simbolo === saida)).toBe(true);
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
      expect(def.puzzle).toMatchObject({ tipo: 'busca', ordenado: esperado.ordenado });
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

  it('valores da tabela 7.2', () => {
    expect(MASMORRA_2.salas.map((s) => [s.n, s.energia, s.entrada])).toEqual([
      [4, 10, 'aleatoria'],
      [8, 28, 'aleatoria'],
      [16, 56, 'inversoes'],
      [8, 7, 'ordenada'],
    ]);
    expect(MASMORRA_2.salas[2]).toMatchObject({ minimoInversoes: 80 });
    expect(MASMORRA_2.salas.filter((s) => s.exigeProva).map((s) => s.id)).toEqual(['m2_s4']);
  });

  it.each(MASMORRA_2.salas.map((s) => [s.id, s] as const))(
    'sala %s segue a tabela 7.2 (n pilares, energia, prova)',
    (id, esperado) => {
      const def = obterSala(id);
      const entidades = carregarSala(def).entidades;
      expect(entidades.filter((e) => e.tipo === 'pilar')).toHaveLength(esperado.n);
      expect(entidades.filter((e) => e.tipo === 'balanca')).toHaveLength(1);
      expect(def.recurso).toEqual({ tipo: 'energia', maximo: esperado.energia });
      expect(def.puzzle).toMatchObject({ tipo: 'ordenacao', exigeProva: esperado.exigeProva });
    },
  );

  it('o Altar da Fusão só aparece depois da Espada (2.3 e 2.4)', () => {
    const comFusao = MASMORRA_2.salas
      .map((s) => s.id)
      .filter((id) => carregarSala(obterSala(id)).entidades.some((e) => e.tipo === 'fusao'));
    expect(comFusao).toEqual(['m2_s3', 'm2_s4']);
  });

  it('as salas da masmorra 2 estão encadeadas e só a 2.2 dá a Espada', () => {
    const ids = ['vila', 'm2_s1', 'm2_s2', 'm2_s3', 'm2_s4', 'vila'];
    for (let i = 1; i < ids.length - 1; i++) {
      expect(obterSala(ids[i]).destinos).toEqual({ V: ids[i - 1], D: ids[i + 1] });
    }
    expect(todasAsSalas().filter((s) => s.concedeItem === 'espada').map((s) => s.id)).toEqual(['m2_s2']);
  });

  it('a porta da vila para a masmorra 2 fica selada até vencer a 1.4, e cada porta tem selo de conclusão', () => {
    const vila = obterSala('vila');
    const porta2 = carregarSala(vila).entidades.find((e) => e.tipo === 'porta' && e.destino === 'm2_s1');
    expect(porta2).toBeDefined();
    expect(vila.trancas).toEqual({ [porta2!.simbolo]: 'm1_s4', '3': 'm2_s4', '4': 'm3_s6', '5': 'm4_s5' });
    expect(vila.selos).toEqual({ '1': 'm1_s4', '2': 'm2_s4', '3': 'm3_s6', '4': 'm4_s5', '5': 'trono' });
    for (const salaId of [...Object.values(vila.trancas!), ...Object.values(vila.selos!)]) {
      expect(existeSala(salaId)).toBe(true);
    }
  });

  it('as salas da masmorra 3 estão encadeadas, a 3.6 dá a Engrenagem Mestra e a 3.6 tem 3 tentativas', () => {
    const ids = ['vila', ...MASMORRA_3.salas.map((s) => s.id), 'vila'];
    for (let i = 1; i < ids.length - 1; i++) {
      expect(obterSala(ids[i]).destinos).toEqual({ V: ids[i - 1], D: ids[i + 1] });
    }
    expect(todasAsSalas().filter((s) => s.concedeItem === 'engrenagemMestra').map((s) => s.id)).toEqual(['m3_s6']);
    expect(obterSala('m3_s6').recurso).toEqual({ tipo: 'tentativas', maximo: 3 });
    expect(MASMORRA_3.salas.slice(0, 5).every((s) => obterSala(s.id).recurso === undefined)).toBe(true);
  });

  it('as portas a leste da vila levam às masmorras em ordem, separadas por 2+ linhas', () => {
    const portas = carregarSala(obterSala('vila'))
      .entidades.filter((e) => e.tipo === 'porta' && e.col > 0)
      .sort((a, b) => a.lin - b.lin);
    expect(portas.map((p) => p.destino)).toEqual(['m1_s1', 'm2_s1', 'm3_s1', 'm4_s1']);
    for (let i = 1; i < portas.length; i++) expect(portas[i].lin - portas[i - 1].lin).toBeGreaterThanOrEqual(3);
  });

  it('as salas da masmorra 4 estão encadeadas; o Mercador da 4.1 dá a Bússola uma vez', () => {
    const ids = ['vila', ...MASMORRA_4.salas.map((s) => s.id), 'vila'];
    for (let i = 1; i < ids.length - 1; i++) {
      expect(obterSala(ids[i]).destinos).toEqual({ V: ids[i - 1], D: ids[i + 1] });
    }
    const s1 = obterSala('m4_s1');
    const mercador = carregarSala(s1).entidades.find((e) => e.tipo === 'mercador')!;
    expect(s1.concedeAoFalar?.[mercador.simbolo]).toEqual({ item: 'bussola', falaDepois: 'mercador_de_novo' });
    expect(FALAS[s1.concedeAoFalar![mercador.simbolo].falaDepois]).toBeDefined();
    expect(MASMORRA_4.salas.every((s) => obterSala(s.id).recurso === undefined)).toBe(true);
  });

  it('a porta do Trono fica na parede oeste da vila, selada até vencer o Mercado', () => {
    const vila = obterSala('vila');
    const porta = carregarSala(vila).entidades.find((e) => e.tipo === 'porta' && e.destino === TRONO.id)!;
    expect(porta.col).toBe(0);
    expect(vila.trancas?.[porta.simbolo]).toBe('m4_s5');
    expect(obterSala(TRONO.id).destinos).toEqual({ V: 'vila' });
  });
});
