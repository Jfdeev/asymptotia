import { describe, expect, it } from 'vitest';
import { TEXTOS } from '../src/data/dialogos';
import { LINEAR, LOGARITMICA, QUADRATICA } from '../src/logic/complexidade';
import { objetivoDaSala } from '../src/systems/objetivos';
import { painelDoMecanismo } from '../src/systems/relatorios';
import { obterSala, todasAsSalas } from '../src/systems/RoomManager';

describe('objetivo de cada sala (HUD)', () => {
  it('a vila e toda sala com puzzle têm objetivo', () => {
    for (const sala of todasAsSalas().filter((s) => s.puzzle || s.id === 'vila')) {
      expect(objetivoDaSala(sala), sala.id).toMatch(/^Objetivo: /);
    }
  });

  it.each([
    ['m1_s2', ['16 baús', 'no máximo 5']],
    ['m1_s4', ['fora de ordem']],
    ['m2_s1', ['4 pilares', 'Balança']],
    ['m2_s3', ['8 pilares', 'Espada (J)', 'Altar da Fusão']],
    ['m2_s4', ['prove', '6 pilares']],
    ['m3_s1', ['Θ(n)', 'alavanca']],
    ['m3_s4', ['Θ(log n)', 'no máximo 2 engrenagens']],
    ['m3_s5', ['Θ(n²)', '2 colunas']],
    ['m3_s6', ['n = 16']],
    ['m4_s1', ['87', 'MENOR']],
    ['m4_s3', ['50', '240', 'parte de uma poção']],
    ['m4_s5', ['15', '43', 'não se partem']],
    ['trono', ['cristais', 'mana']],
  ])('%s cita os números e a regra da própria sala', (id, trechos) => {
    const texto = objetivoDaSala(obterSala(id))!;
    for (const t of trechos) expect(texto).toContain(t);
  });
});

describe('painel da oficina: classe da montagem × a da porta', () => {
  const exige = { classe: LINEAR };

  it('mostra a classe montada, a exigida, o que falta e o código', () => {
    const p = painelDoMecanismo([['linear', 'linear'], []], exige);
    expect(p.titulo).toBe(TEXTOS.lacos.painel);
    expect(p.linhas.slice(0, 3)).toEqual([
      TEXTOS.lacos.suaMontagem('Θ(n²)'),
      TEXTOS.lacos.portaPede('Θ(n)'),
      TEXTOS.lacos.estado.classeErrada,
    ]);
    expect(p.linhas).toContain('for i in 1..n:');
  });

  it('vazio e ok', () => {
    expect(painelDoMecanismo([[], []], exige).linhas.slice(0, 3)).toEqual([
      TEXTOS.lacos.suaMontagem('—'),
      TEXTOS.lacos.portaPede('Θ(n)'),
      TEXTOS.lacos.estado.vazio,
    ]);
    expect(painelDoMecanismo([[], []], exige).linhas).toContain(TEXTOS.lacos.painelVazio);
    expect(painelDoMecanismo([['linear'], []], exige).linhas[2]).toBe(TEXTOS.lacos.estado.ok);
  });

  it('restrições: engrenagens demais e colunas a menos', () => {
    expect(painelDoMecanismo([['dobradora', 'constante', 'constante']], { classe: LOGARITMICA, maxEngrenagens: 2 }).linhas[2]).toBe(
      TEXTOS.lacos.estado.excessoEngrenagens(2),
    );
    expect(painelDoMecanismo([['linear', 'linear'], []], { classe: QUADRATICA, colunasMinimas: 2 }).linhas[2]).toBe(
      TEXTOS.lacos.estado.colunasInsuficientes(2),
    );
  });
});
