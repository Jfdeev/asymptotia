import { describe, expect, it } from 'vitest';
import { TECNICAS } from '../src/data/dialogos';
import { moverPara, progressoInicial, registrarConclusao } from '../src/systems/progresso';
import { todasAsSalas } from '../src/systems/RoomManager';
import { ORDEM_TECNICAS, TECNICAS_POR_SALA, tecnicasDaSala, tecnicasLiberadas } from '../src/systems/tecnicas';

describe('técnicas do Grimório', () => {
  it('toda sala com puzzle ensina ao menos uma técnica, e só salas que existem têm técnicas', () => {
    const ids = new Set(todasAsSalas().map((s) => s.id));
    for (const sala of todasAsSalas().filter((s) => s.puzzle)) {
      expect(tecnicasDaSala(sala.id).length, sala.id).toBeGreaterThan(0);
    }
    for (const id of Object.keys(TECNICAS_POR_SALA)) expect(ids.has(id), id).toBe(true);
  });

  it('toda técnica tem título, quando usar e passos, e é ensinada em alguma sala', () => {
    const usadas = new Set(Object.values(TECNICAS_POR_SALA).flat());
    for (const id of ORDEM_TECNICAS) {
      const t = TECNICAS[id];
      expect(t.titulo.length).toBeGreaterThan(0);
      expect(t.quando.length).toBeGreaterThan(0);
      expect(t.passos.length).toBeGreaterThanOrEqual(2);
      expect(usadas.has(id), id).toBe(true);
    }
  });

  it('as salas-chave ensinam a técnica da lição: binária na 1.2, Merge Sort na 2.3, ótimo na 4.2 e 4.4', () => {
    expect(tecnicasDaSala('m1_s2')[0]).toBe('busca_binaria');
    expect(tecnicasDaSala('m2_s3')[0]).toBe('merge_sort');
    expect(tecnicasDaSala('m2_s4')[0]).toBe('passada_unica');
    expect(tecnicasDaSala('m4_s2')[0]).toBe('troco_pd');
    expect(tecnicasDaSala('m4_s4')[0]).toBe('mochila_01');
    expect(tecnicasDaSala('vila')).toEqual([]);
  });

  it('liberadas: as da sala atual e as das salas vencidas, na ordem do Grimório, sem repetir', () => {
    expect(tecnicasLiberadas(progressoInicial('vila'))).toEqual([]);
    const naSala12 = moverPara(progressoInicial('vila'), 'm1_s2');
    expect(tecnicasLiberadas(naSala12)).toEqual(['busca_linear', 'busca_binaria']);
    const depois = moverPara(registrarConclusao(naSala12, 'm1_s2', 5, []), 'm2_s3');
    expect(tecnicasLiberadas(depois)).toEqual(['busca_linear', 'busca_binaria', 'insertion_sort', 'merge_sort']);
  });
});
