import { describe, expect, it } from 'vitest';
import { INTERACAO, MASMORRA_3, TILE } from '../src/config';
import {
  CONSTANTE,
  formatar,
  iguais,
  LINEAR,
  LOGARITMICA,
  N_LOG_N,
  produto,
  QUADRATICA,
  soma,
} from '../src/logic/complexidade';
import {
  avaliarMontagem,
  avaliarPalpite,
  classeDaColuna,
  classeDe,
  colunasUsadas,
  contarVoltas,
  direcaoDoErro,
  engrenagensUsadas,
  type Mecanismo,
  pseudocodigo,
  pseudocodigoDaColuna,
  type TipoEngrenagem,
  voltasDa,
  voltasDaColuna,
} from '../src/logic/lacos';
import { Oficina } from '../src/logic/oficina';
import { oficinaMapa, posicoesNaGrade, relogioMapa } from '../src/rooms/masmorra3';
import { carregarSala } from '../src/rooms/parser';
import type { PuzzleLacos, PuzzlePrevisao } from '../src/rooms/tipos';
import { paginaDoBestiario } from '../src/systems/progresso';
import { obterSala } from '../src/systems/RoomManager';

describe('complexidade: regras da soma e do produto', () => {
  it('produto soma os expoentes (laços aninhados)', () => {
    expect(produto(LINEAR, LOGARITMICA)).toEqual(N_LOG_N);
    expect(produto(LINEAR, LINEAR)).toEqual(QUADRATICA);
    expect(produto(LINEAR, CONSTANTE)).toEqual(LINEAR);
  });

  it('soma fica com o termo dominante (laços em sequência)', () => {
    expect(soma(N_LOG_N, QUADRATICA)).toEqual(QUADRATICA);
    expect(soma({ a: 0, b: 2 }, LINEAR)).toEqual(LINEAR);
    expect(soma(LOGARITMICA, CONSTANTE)).toEqual(LOGARITMICA);
    expect(soma(QUADRATICA, LINEAR)).toEqual(QUADRATICA);
  });

  it('exemplo da spec: coluna A = [Linear, Dobradora], coluna B = [Linear] ⇒ Θ(n log n)', () => {
    expect(soma(produto(LINEAR, LOGARITMICA), LINEAR)).toEqual(N_LOG_N);
  });

  it.each([
    [CONSTANTE, 'Θ(1)'],
    [LOGARITMICA, 'Θ(log n)'],
    [LINEAR, 'Θ(n)'],
    [N_LOG_N, 'Θ(n log n)'],
    [QUADRATICA, 'Θ(n²)'],
    [{ a: 0, b: 2 }, 'Θ(log² n)'],
    [{ a: 3, b: 0 }, 'Θ(n³)'],
    [{ a: 2, b: 1 }, 'Θ(n² log n)'],
    [{ a: 12, b: 0 }, 'Θ(n¹²)'],
  ])('formatar(%j) = %s', (c, texto) => {
    expect(formatar(c)).toBe(texto);
  });

  it('página do Bestiário só para as classes que têm página', () => {
    expect(paginaDoBestiario(CONSTANTE)).toBe('constante');
    expect(paginaDoBestiario(LOGARITMICA)).toBe('logaritmica');
    expect(paginaDoBestiario(LINEAR)).toBe('linear');
    expect(paginaDoBestiario(N_LOG_N)).toBe('nlogn');
    expect(paginaDoBestiario(QUADRATICA)).toBe('quadratica');
    expect(paginaDoBestiario({ a: 3, b: 0 })).toBeNull();
    expect(paginaDoBestiario({ a: 0, b: 2 })).toBeNull();
  });
});

describe('laços: voltas e classes', () => {
  it('voltas por engrenagem (tabela 7.3)', () => {
    expect([8, 64, 1024].map((n) => voltasDa('linear', n))).toEqual([8, 64, 1024]);
    expect([1, 2, 8, 9, 16, 64, 1024].map((n) => voltasDa('dobradora', n))).toEqual([0, 1, 3, 4, 4, 6, 10]);
    expect(voltasDa('constante', 1024)).toBe(MASMORRA_3.voltasConstante);
  });

  it('coluna vazia não gira (0, não o produto vazio 1) e não tem classe', () => {
    expect(voltasDaColuna([], 64)).toBe(0);
    expect(classeDaColuna([])).toBeNull();
  });

  it('aninhamento multiplica, colunas somam', () => {
    const mec: Mecanismo = [['linear', 'dobradora'], ['linear']];
    expect(contarVoltas(mec, 8)).toBe(8 * 3 + 8);
    expect(contarVoltas(mec, 1024)).toBe(1024 * 10 + 1024);
    expect(classeDe(mec)).toEqual(N_LOG_N);
    expect(engrenagensUsadas(mec)).toBe(3);
    expect(colunasUsadas(mec)).toBe(2);
  });

  it('mecanismo vazio não tem classe', () => {
    expect(classeDe([[], []])).toBeNull();
    expect(contarVoltas([[], []], 64)).toBe(0);
  });
});

describe('pseudocódigo', () => {
  it('Relógio Selado: for i in 1..n: j=1; while j<n: j*=2', () => {
    expect(pseudocodigoDaColuna(['linear', 'dobradora'])).toEqual([
      'for i in 1..n:',
      '  j = 1',
      '  while j < n:',
      '    girar()',
      '    j *= 2',
    ]);
  });

  it('constante não gasta variável; cada coluna vira uma seção', () => {
    expect(pseudocodigo([['constante', 'linear'], [], ['dobradora']])).toEqual([
      '# coluna A',
      `repeat ${MASMORRA_3.voltasConstante}:`,
      '  for i in 1..n:',
      '    girar()',
      '# coluna C',
      'i = 1',
      'while i < n:',
      '  girar()',
      '  i *= 2',
    ]);
  });

  it('o pseudocódigo bate com a contagem: simular o texto dá as mesmas voltas', () => {
    const mecs: Mecanismo[] = [
      [['linear', 'dobradora'], ['linear']],
      [['constante', 'dobradora', 'linear']],
      [['dobradora'], ['constante']],
    ];
    for (const mec of mecs) {
      for (const n of [1, 5, 8, 64]) expect(simular(pseudocodigo(mec), n)).toBe(contarVoltas(mec, n));
    }
  });
});

/** Interpreta o pseudocódigo gerado (só as formas que o gerador produz) e conta girar(). */
function simular(linhas: readonly string[], n: number): number {
  type No = { cabecalho: string; filhos: No[]; atribuicao?: string };
  const recuo = (l: string) => l.length - l.trimStart().length;
  const montar = (inicio: number, nivel: number): [No[], number] => {
    const nos: No[] = [];
    let i = inicio;
    while (i < linhas.length && recuo(linhas[i]) >= nivel) {
      const texto = linhas[i].trim();
      if (texto.startsWith('#')) {
        i++;
        continue;
      }
      if (texto.endsWith(':')) {
        const [filhos, prox] = montar(i + 1, nivel + 2);
        nos.push({ cabecalho: texto, filhos });
        i = prox;
      } else {
        nos.push({ cabecalho: texto, filhos: [] });
        i++;
      }
    }
    return [nos, i];
  };
  const executar = (nos: No[], vars: Record<string, number>): number => {
    let voltas = 0;
    for (const no of nos) {
      const t = no.cabecalho;
      let m: RegExpMatchArray | null;
      if (t === 'girar()') voltas++;
      else if ((m = t.match(/^for (\w) in 1\.\.n:$/))) {
        for (let v = 1; v <= n; v++) voltas += executar(no.filhos, { ...vars, [m[1]]: v });
      } else if ((m = t.match(/^repeat (\d+):$/))) {
        for (let r = 0; r < Number(m[1]); r++) voltas += executar(no.filhos, vars);
      } else if ((m = t.match(/^(\w) = 1$/))) vars[m[1]] = 1;
      else if ((m = t.match(/^(\w) \*= 2$/))) vars[m[1]] *= 2;
      else if ((m = t.match(/^while (\w) < n:$/))) {
        const v = m[1];
        while (vars[v] < n) voltas += executar(no.filhos, vars);
      } else throw new Error(`linha desconhecida: ${t}`);
    }
    return voltas;
  };
  return executar(montar(0, 0)[0], {});
}

describe('avaliarMontagem (porta do mecanismo)', () => {
  const exige = { classe: LINEAR };
  it('vazio, classe errada e ok', () => {
    expect(avaliarMontagem([[], []], exige)).toEqual({ tipo: 'vazio' });
    expect(avaliarMontagem([['linear', 'linear']], exige)).toEqual({ tipo: 'classeErrada', classe: QUADRATICA });
    expect(avaliarMontagem([['linear'], ['constante']], exige)).toEqual({ tipo: 'ok', classe: LINEAR });
  });

  it('excesso de engrenagens (3.4) e colunas insuficientes (3.5)', () => {
    expect(avaliarMontagem([['dobradora', 'constante', 'constante']], { classe: LOGARITMICA, maxEngrenagens: 2 })).toEqual({
      tipo: 'excessoEngrenagens',
      usadas: 3,
      maximo: 2,
    });
    expect(avaliarMontagem([['linear', 'linear']], { classe: QUADRATICA, colunasMinimas: 2 })).toEqual({
      tipo: 'colunasInsuficientes',
      usadas: 1,
      minimo: 2,
    });
  });

  it('direção do erro', () => {
    expect(direcaoDoErro(QUADRATICA, LINEAR)).toBe('rapido');
    expect(direcaoDoErro(LOGARITMICA, LINEAR)).toBe('devagar');
  });
});

describe('avaliarPalpite (Relógio Selado)', () => {
  it('acertar não gasta tentativa, inclusive na última', () => {
    expect(avaliarPalpite(64, 64, 0, 3)).toEqual({ tipo: 'acertou' });
    expect(avaliarPalpite(64, 64, 2, 3)).toEqual({ tipo: 'acertou' });
  });

  it('erros dão dicas progressivas com a direção, e o terceiro erro esgota', () => {
    expect(avaliarPalpite(16, 64, 0, 3)).toEqual({ tipo: 'errou', erros: 1, direcao: 'maior' });
    expect(avaliarPalpite(256, 64, 1, 3)).toEqual({ tipo: 'errou', erros: 2, direcao: 'menor' });
    expect(avaliarPalpite(60, 64, 2, 3)).toEqual({ tipo: 'esgotou' });
  });
});

describe('Oficina (pegar, colocar, trocar)', () => {
  it('pega do pedestal, coloca no encaixe e troca quando os dois estão cheios', () => {
    const o = new Oficina(2, 3, ['linear', 'dobradora']);
    const p0 = { tipo: 'pedestal', indice: 0 } as const;
    const p1 = { tipo: 'pedestal', indice: 1 } as const;
    const a0 = { tipo: 'encaixe', coluna: 0, nivel: 0 } as const;
    expect(o.usar(a0)).toBe(false); // mão e vaga vazias
    expect(o.usar(p0)).toBe(true);
    expect(o.mao).toBe('linear');
    expect(o.usar(a0)).toBe(true);
    expect(o.mao).toBeNull();
    expect(o.conteudo(a0)).toBe('linear');
    o.usar(p1); // pega dobradora
    expect(o.usar(a0)).toBe(true); // troca
    expect(o.mao).toBe('linear');
    expect(o.conteudo(a0)).toBe('dobradora');
  });

  it('o mecanismo ignora buracos e lista de cima para baixo', () => {
    const o = new Oficina(2, 3, ['linear', 'dobradora']);
    o.usar({ tipo: 'pedestal', indice: 0 });
    o.usar({ tipo: 'encaixe', coluna: 0, nivel: 2 });
    o.usar({ tipo: 'pedestal', indice: 1 });
    o.usar({ tipo: 'encaixe', coluna: 0, nivel: 0 });
    expect(o.mecanismo()).toEqual([['dobradora', 'linear'], []]);
  });

  it('coluna travada (3.5) já vem montada e não muda', () => {
    const o = new Oficina(2, 3, ['linear'], ['linear']);
    const a0 = { tipo: 'encaixe', coluna: 0, nivel: 0 } as const;
    const a1 = { tipo: 'encaixe', coluna: 0, nivel: 1 } as const;
    expect(o.mecanismo()).toEqual([['linear'], []]);
    expect(o.travada(a0) && o.travada(a1)).toBe(true);
    expect(o.usar(a0)).toBe(false);
    o.usar({ tipo: 'pedestal', indice: 0 });
    expect(o.usar(a1)).toBe(false);
    expect(o.mao).toBe('linear');
  });

  it('valida a grade e as vagas', () => {
    expect(() => new Oficina(0, 3, [])).toThrow(RangeError);
    expect(() => new Oficina(2, 1, [], ['linear', 'linear'])).toThrow(RangeError);
    expect(() => new Oficina(1, 1, []).usar({ tipo: 'pedestal', indice: 0 })).toThrow(RangeError);
  });
});

describe('mapas da Masmorra 3', () => {
  it('oficina 2×3 com 3 pedestais', () => {
    expect(oficinaMapa(2, 3, 3)).toEqual([
      '############',
      '#..........#',
      '#..m..m....#',
      '#..m..m....#',
      '#..m..m..A.#',
      'V..P.......D',
      '#..........#',
      '#..p.p.p...#',
      '#..........#',
      '############',
    ]);
    expect(oficinaMapa(2, 3, 5).every((l) => l.length === 14)).toBe(true);
    expect(() => oficinaMapa(0, 3, 3)).toThrow(RangeError);
  });

  it('posições na grade: colunas da esquerda para a direita, níveis de cima para baixo', () => {
    const celulas = [
      { col: 6, lin: 3 },
      { col: 3, lin: 2 },
      { col: 3, lin: 3 },
      { col: 6, lin: 2 },
    ];
    expect(posicoesNaGrade(celulas)).toEqual([
      { coluna: 1, nivel: 1 },
      { coluna: 0, nivel: 0 },
      { coluna: 0, nivel: 1 },
      { coluna: 1, nivel: 0 },
    ]);
  });

  it.each(MASMORRA_3.salas.map((s) => [s.id] as const))(
    'sala %s: toda vaga, alavanca e mostrador têm uma célula livre onde são o alvo mais próximo, sem empate',
    (id) => {
      const sala = carregarSala(obterSala(id));
      // Todas as entidades competem pelo prompt, inclusive portas.
      const alvos = sala.entidades;
      const centro = (c: { col: number; lin: number }) => ({
        x: c.col * TILE.tamanho + TILE.tamanho / 2,
        y: c.lin * TILE.tamanho + TILE.tamanho / 2,
      });
      const livres = sala.tiles.flatMap((linha, lin) =>
        linha.flatMap((t, col) =>
          t === 'chao' && !sala.entidades.some((e) => e.col === col && e.lin === lin) ? [{ col, lin }] : [],
        ),
      );
      for (const alvo of alvos.filter((e) => ['encaixe', 'pedestal', 'alavanca', 'mostrador'].includes(e.tipo))) {
        const alcancavel = livres.some((cel) => {
          const h = centro(cel);
          const dist = (e: { col: number; lin: number }) => Math.hypot(centro(e).x - h.x, centro(e).y - h.y);
          const d = dist(alvo);
          return d <= INTERACAO.raio && alvos.every((o) => o === alvo || dist(o) > d);
        });
        expect(alcancavel, `${alvo.tipo} em (${alvo.col}, ${alvo.lin})`).toBe(true);
      }
    },
  );

  it('relógio tem o mostrador e as duas portas', () => {
    const mapa = relogioMapa();
    expect(mapa.join('')).toContain('M');
    expect(mapa.every((l) => l.length === mapa[0].length)).toBe(true);
  });
});

/** Todas as montagens que o estoque e a grade permitem (colunas preenchidas de cima para baixo). */
function montagensPossiveis(p: PuzzleLacos): Mecanismo[] {
  const estoque: Record<TipoEngrenagem, number> = { linear: 0, dobradora: 0, constante: 0 };
  for (const e of p.estoque) estoque[e]++;
  const tipos: TipoEngrenagem[] = ['linear', 'dobradora', 'constante'];
  const sequencias = (max: number, disp: Record<TipoEngrenagem, number>): TipoEngrenagem[][] => {
    const res: TipoEngrenagem[][] = [[]];
    if (max === 0) return res;
    for (const t of tipos) {
      if (disp[t] === 0) continue;
      for (const resto of sequencias(max - 1, { ...disp, [t]: disp[t] - 1 })) res.push([t, ...resto]);
    }
    return res;
  };
  const resultados: Mecanismo[] = [];
  const porColuna = (k: number, disp: Record<TipoEngrenagem, number>, atual: TipoEngrenagem[][]) => {
    if (k === p.colunas) {
      resultados.push(atual);
      return;
    }
    if (k === 0 && p.travada) {
      porColuna(1, disp, [[...p.travada]]);
      return;
    }
    for (const seq of sequencias(p.niveis, disp)) {
      const resto = { ...disp };
      for (const t of seq) resto[t]--;
      porColuna(k + 1, resto, [...atual, seq]);
    }
  };
  porColuna(0, estoque, []);
  return resultados;
}

describe('aceite do M3: as portas abrem só com montagens válidas', () => {
  const puzzle = (id: string) => obterSala(id).puzzle as PuzzleLacos;

  it('valores da tabela 7.3', () => {
    const lacos = MASMORRA_3.salas.filter((s) => s.tipo === 'montagem');
    expect(lacos.map((s) => formatar(s.exige))).toEqual(['Θ(n)', 'Θ(n²)', 'Θ(n log n)', 'Θ(log n)', 'Θ(n²)']);
    expect(lacos.map((s) => [...s.pedestais].sort().join(','))).toEqual([
      'constante,constante,linear',
      'constante,linear,linear',
      'constante,dobradora,linear,linear',
      'constante,constante,dobradora,dobradora,linear',
      'constante,linear,linear,linear',
    ]);
  });

  it.each(['m3_s1', 'm3_s2', 'm3_s3', 'm3_s4', 'm3_s5'])('%s: há solução, e toda montagem aceita cumpre a exigência', (id) => {
    const p = puzzle(id);
    const aceitas = montagensPossiveis(p).filter((m) => avaliarMontagem(m, p.exigencia).tipo === 'ok');
    expect(aceitas.length).toBeGreaterThan(0);
    for (const m of aceitas) {
      expect(iguais(classeDe(m)!, p.exigencia.classe)).toBe(true);
      if (p.exigencia.maxEngrenagens) expect(engrenagensUsadas(m)).toBeLessThanOrEqual(p.exigencia.maxEngrenagens);
      if (p.exigencia.colunasMinimas) expect(colunasUsadas(m)).toBeGreaterThanOrEqual(p.exigencia.colunasMinimas);
    }
  });

  it('lições: montagens erradas são recusadas', () => {
    const tipo = (id: string, m: Mecanismo) => avaliarMontagem(m, puzzle(id).exigencia).tipo;
    expect(tipo('m3_s2', [['linear'], ['linear']])).toBe('classeErrada'); // n + n = Θ(n), não n²
    expect(tipo('m3_s4', [['dobradora', 'dobradora']])).toBe('classeErrada'); // log² n
    expect(tipo('m3_s4', [['dobradora', 'constante'], ['constante']])).toBe('excessoEngrenagens');
    expect(tipo('m3_s5', [['linear'], ['linear', 'linear', 'linear']])).toBe('classeErrada'); // n³
    expect(tipo('m3_s5', [['linear'], ['linear']])).toBe('classeErrada'); // n + n
    expect(tipo('m3_s5', [['linear'], ['linear', 'linear']])).toBe('ok'); // n + n² = Θ(n²)
  });

  it('3.6: o mecanismo oculto dá 64 voltas para n = 16 e o painel mostra o laço da spec', () => {
    const p = obterSala('m3_s6').puzzle as PuzzlePrevisao;
    expect(p.n).toBe(16);
    expect(contarVoltas(p.oculto, p.n)).toBe(64);
    expect(pseudocodigo(p.oculto)).toContain('for i in 1..n:');
    expect(pseudocodigo(p.oculto)).toContain('  while j < n:');
  });
});
