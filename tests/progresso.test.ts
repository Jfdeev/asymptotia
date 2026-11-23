import { describe, expect, it } from 'vitest';
import {
  concederItem,
  concluiu,
  moverPara,
  possui,
  progressoInicial,
  registrarConclusao,
} from '../src/systems/progresso';

describe('progresso', () => {
  const inicial = progressoInicial('vila');

  it('começa na sala inicial só com o Grimório', () => {
    expect(inicial).toEqual({ salaAtual: 'vila', salasConcluidas: [], itens: ['grimorio'], melhores: {}, bestiario: [] });
  });

  it('moverPara troca a sala atual sem mutar o original', () => {
    expect(moverPara(inicial, 'm1_s1').salaAtual).toBe('m1_s1');
    expect(inicial.salaAtual).toBe('vila');
  });

  it('registrarConclusao marca a sala, guarda a menor marca e libera classes na ordem do bestiário', () => {
    const p1 = registrarConclusao(inicial, 'm1_s1', 6, ['linear', 'logaritmica']);
    expect(concluiu(p1, 'm1_s1')).toBe(true);
    expect(p1.melhores).toEqual({ m1_s1: 6 });
    expect(p1.bestiario).toEqual(['logaritmica', 'linear']);

    const pior = registrarConclusao(p1, 'm1_s1', 8, ['linear']);
    expect(pior.melhores.m1_s1).toBe(6);
    expect(pior.salasConcluidas).toEqual(['m1_s1']);

    const melhor = registrarConclusao(p1, 'm1_s1', 4, []);
    expect(melhor.melhores.m1_s1).toBe(4);
    expect(melhor.bestiario).toEqual(['logaritmica', 'linear']);
    expect(inicial.salasConcluidas).toEqual([]);
  });

  it('concederItem não duplica itens', () => {
    const p = concederItem(concederItem(inicial, 'lanterna'), 'lanterna');
    expect(p.itens).toEqual(['grimorio', 'lanterna']);
    expect(possui(p, 'lanterna')).toBe(true);
    expect(possui(inicial, 'lanterna')).toBe(false);
  });
});
