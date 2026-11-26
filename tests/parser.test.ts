import { describe, expect, it } from 'vitest';
import { carregarSala, ErroMapa, pontoDeEntrada } from '../src/rooms/parser';
import type { DefinicaoSala } from '../src/rooms/tipos';

const base: DefinicaoSala = {
  id: 'teste',
  nome: 'Teste',
  mapa: ['#####', '#P.C#', 'D...#', '#####'],
  legenda: { '#': 'parede', '.': 'chao', P: 'spawn', C: 'bau', D: 'porta' },
  destinos: { D: 'outra' },
};

function com(parcial: Partial<DefinicaoSala>): DefinicaoSala {
  return { ...base, ...parcial };
}

describe('carregarSala', () => {
  it('converte a grade em tiles, spawn e entidades', () => {
    const sala = carregarSala(base);
    expect(sala.largura).toBe(5);
    expect(sala.altura).toBe(4);
    expect(sala.spawn).toEqual({ col: 1, lin: 1 });
    expect(sala.tiles[0]).toEqual(['parede', 'parede', 'parede', 'parede', 'parede']);
    // Células de spawn e entidade viram chão.
    expect(sala.tiles[1]).toEqual(['parede', 'chao', 'chao', 'chao', 'parede']);
    expect(sala.tiles[2][0]).toBe('chao');
    expect(sala.entidades).toEqual([
      { tipo: 'bau', simbolo: 'C', col: 3, lin: 1, destino: undefined, fala: undefined },
      { tipo: 'porta', simbolo: 'D', col: 0, lin: 2, destino: 'outra', fala: undefined },
    ]);
  });

  it('associa falas a NPCs e placas', () => {
    const sala = carregarSala(
      com({
        mapa: ['#####', '#PSt#', '#####'],
        legenda: { '#': 'parede', P: 'spawn', S: 'npc', t: 'placa' },
        falas: { S: 'sabio_intro', t: 'placa_movimento' },
      }),
    );
    expect(sala.entidades.map((e) => e.fala)).toEqual(['sabio_intro', 'placa_movimento']);
  });

  it('rejeita mapa vazio', () => {
    expect(() => carregarSala(com({ mapa: [] }))).toThrow(ErroMapa);
    expect(() => carregarSala(com({ mapa: [''] }))).toThrow(/vazio/);
  });

  it('rejeita mapa não retangular', () => {
    expect(() => carregarSala(com({ mapa: ['#####', '#P.#', '#####'] }))).toThrow(/linha 1 tem 4 colunas/);
  });

  it('rejeita caractere sem legenda', () => {
    expect(() => carregarSala(com({ mapa: ['###', '#Px', '###'] }))).toThrow(/'x' sem legenda em \(2, 1\)/);
  });

  it('exige exatamente um spawn', () => {
    expect(() => carregarSala(com({ mapa: ['###', '#.#', '###'] }))).toThrow(/encontrado 0/);
    expect(() => carregarSala(com({ mapa: ['####', '#PP#', '####'] }))).toThrow(/encontrado 2/);
  });

  it('exige destino em portas', () => {
    expect(() => carregarSala(com({ destinos: {} }))).toThrow(/porta 'D' .* sem destino/);
  });

  it('exige fala em NPCs, placas e no Mercador', () => {
    const semFala = (tipo: 'npc' | 'placa' | 'mercador') =>
      com({ mapa: ['###', '#PX', '###'], legenda: { '#': 'parede', P: 'spawn', X: tipo } });
    expect(() => carregarSala(semFala('npc'))).toThrow(/npc 'X' .* sem fala/);
    expect(() => carregarSala(semFala('placa'))).toThrow(/placa 'X' .* sem fala/);
    expect(() => carregarSala(semFala('mercador'))).toThrow(/mercador 'X' .* sem fala/);
  });
});

describe('pontoDeEntrada', () => {
  const sala = carregarSala(base);

  it('usa o spawn sem origem', () => {
    expect(pontoDeEntrada(sala)).toEqual(sala.spawn);
  });

  it('usa o spawn quando nenhuma porta leva à origem', () => {
    expect(pontoDeEntrada(sala, 'inexistente')).toEqual(sala.spawn);
  });

  it('aparece na primeira célula livre ao lado da porta de volta', () => {
    // Porta D em (0, 2): abaixo e acima são parede, à esquerda fica fora do mapa → direita.
    expect(pontoDeEntrada(sala, 'outra')).toEqual({ col: 1, lin: 2 });
  });

  it('prefere a célula abaixo da porta quando livre', () => {
    const s = carregarSala(com({ mapa: ['##D##', '#P..#', '#...#', '#####'] }));
    expect(pontoDeEntrada(s, 'outra')).toEqual({ col: 2, lin: 1 });
  });

  it('não aparece em cima de outra entidade', () => {
    const s = carregarSala(com({ mapa: ['##D##', '#.C.#', '#P..#', '#####'] }));
    // Abaixo da porta há um baú; acima está fora; laterais são parede → volta ao spawn.
    expect(pontoDeEntrada(s, 'outra')).toEqual(s.spawn);
  });
});
