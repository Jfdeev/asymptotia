import { describe, expect, it } from 'vitest';
import { APRESENTACAO, TRONO } from '../src/config';
import { mulberry32 } from '../src/logic/aleatorio';
import { BuscaAdversaria, BuscaCaos } from '../src/logic/busca';
import { avaliarMochila, avaliarTroco } from '../src/logic/guloso';
import { avaliarMontagem, contarVoltas } from '../src/logic/lacos';
import { Oficina } from '../src/logic/oficina';
import { desfechoAoConfirmar, Fileira } from '../src/logic/ordenacao';
import { Percurso } from '../src/logic/tsp';
import type { DefinicaoSala } from '../src/rooms/tipos';
import { destinosDemo, itensAte, progressoParaDemo } from '../src/systems/apresentacao';
import { atrasoDoPasso, type Plano, planosDaSala, passosDoPlano, proximaAbertura } from '../src/systems/planos';
import { progressoInicial } from '../src/systems/progresso';
import { todasAsSalas } from '../src/systems/RoomManager';

const salasComPuzzle = todasAsSalas().filter((s) => s.puzzle);

/** Executa um plano pelas MESMAS regras da sala e diz se ela é vencida. */
function executar(def: DefinicaoSala, plano: Plano, fase = 0): boolean {
  const p = def.puzzle!;
  switch (plano.tipo) {
    case 'busca': {
      if (p.tipo !== 'busca') throw new Error('tipo');
      const n = def.mapa.join('').split('C').length - 1;
      const adv = p.ordenado ? new BuscaAdversaria(n, mulberry32(p.seed)) : null;
      const busca = adv ?? new BuscaCaos(n);
      const abertos = new Set<number>();
      const tocha = def.recurso!.maximo;
      while (!busca.achou && abertos.size < tocha) {
        const i = proximaAbertura(plano.politica, adv?.intervalo ?? { lo: 1, hi: n }, abertos, n);
        abertos.add(i);
        busca.abrir(i);
      }
      return busca.achou;
    }
    case 'ordenacao': {
      if (p.tipo !== 'ordenacao') throw new Error('tipo');
      const f = new Fileira(p.pesos);
      let energia = def.recurso!.maximo;
      for (const o of plano.ops) {
        if (o.op === 'comparar' || o.op === 'compararFrentes') {
          if (energia === 0) return false;
          energia--;
        }
        if (o.op === 'comparar') f.comparar(o.i, o.j);
        else if (o.op === 'trocar') f.trocar(o.i);
        else if (o.op === 'dividir') f.dividir(o.i);
        else if (o.op === 'iniciarFusao') f.iniciarFusao(o.k);
        else if (o.op === 'compararFrentes') f.compararFrentes();
        else f.escolher(o.lado);
      }
      return desfechoAoConfirmar(f, p.exigeProva, energia === 0).tipo === 'concluir';
    }
    case 'lacos': {
      if (p.tipo !== 'lacos') throw new Error('tipo');
      const o = new Oficina(p.colunas, p.niveis, p.estoque, p.travada);
      for (const v of plano.usos) expect(o.usar(v)).toBe(true);
      return avaliarMontagem(o.mecanismo(), p.exigencia).tipo === 'ok';
    }
    case 'previsao':
      if (p.tipo !== 'previsao') throw new Error('tipo');
      return plano.palpite === contarVoltas(p.oculto, p.n);
    case 'troco':
      if (p.tipo !== 'troco') throw new Error('tipo');
      return avaliarTroco(plano.moedas, p.moedas, p.valor).tipo === 'ok';
    case 'mochila':
      if (p.tipo !== 'mochila') throw new Error('tipo');
      return avaliarMochila(p.itens, plano.quantidades, p.capacidade, p.fracionaria, p.exigido).tipo === 'ok';
    case 'tsp': {
      if (p.tipo !== 'tsp') throw new Error('tipo');
      const { pontos, orcamento } = p.fases[fase];
      const percurso = new Percurso(pontos, orcamento);
      for (const i of plano.ordem) if (percurso.coletar(i) === 'estourou') return false;
      return percurso.voltarAoTrono().tipo === 'venceu';
    }
  }
}

/** Salas (e fases do Trono) com o plano a testar. */
const casos = salasComPuzzle.flatMap((def) =>
  def.puzzle!.tipo === 'tsp' ? TRONO.fases.map((_, fase) => ({ def, fase })) : [{ def, fase: 0 }],
);

describe('Modo Apresentação: a solução revelada passa e a ingênua falha (seção 13)', () => {
  it.each(casos.map((c) => [`${c.def.id}${c.def.puzzle!.tipo === 'tsp' ? ` fase ${c.fase + 1}` : ''}`, c] as const))(
    '%s',
    (_nome, { def, fase }) => {
      const planos = planosDaSala(def, fase)!;
      expect(executar(def, planos.otimo, fase)).toBe(true);
      if (planos.ingenuo) expect(executar(def, planos.ingenuo, fase)).toBe(false);
    },
  );

  it('a ingênua existe exatamente onde ela deve falhar', () => {
    const comIngenua = casos
      .filter(({ def, fase }) => planosDaSala(def, fase)!.ingenuo !== null)
      .map(({ def, fase }) => (def.puzzle!.tipo === 'tsp' ? `${def.id}:${fase + 1}` : def.id));
    expect(comIngenua).toEqual(['m1_s2', 'm1_s3', 'm2_s3', 'm2_s4', 'm4_s2', 'm4_s4', 'm4_s5', 'trono:1', 'trono:2']);
  });

  it('cada demonstração cabe em menos de 30 s', () => {
    for (const { def, fase } of casos) {
      const planos = planosDaSala(def, fase)!;
      for (const plano of [planos.otimo, planos.ingenuo].filter((x): x is Plano => x !== null)) {
        const passos = passosDoPlano(plano, def);
        const jogadas = passos * atrasoDoPasso(passos);
        expect(jogadas, def.id).toBeLessThanOrEqual(APRESENTACAO.orcamentoMs);
        expect(jogadas + APRESENTACAO.sobrecargaMs, def.id).toBeLessThan(APRESENTACAO.limiteMs);
      }
    }
  });

  it('atraso do passo: entre o mínimo e o máximo, cabendo no orçamento', () => {
    expect(atrasoDoPasso(1)).toBe(APRESENTACAO.passoMaxMs);
    expect(atrasoDoPasso(100)).toBe(Math.floor(APRESENTACAO.orcamentoMs / 100));
    expect(atrasoDoPasso(10_000)).toBe(APRESENTACAO.passoMinMs);
  });

  it('política da busca: meio do intervalo, ou o primeiro baú fechado', () => {
    expect(proximaAbertura('binaria', { lo: 1, hi: 16 }, new Set(), 16)).toBe(8);
    expect(proximaAbertura('linear', { lo: 1, hi: 16 }, new Set([1, 2]), 16)).toBe(3);
  });
});

describe('pular para uma sala', () => {
  const salas = todasAsSalas().filter((s) => s.id !== 'vila');

  it('o menu lista todas as salas e cada fase do Trono', () => {
    const destinos = destinosDemo(salas);
    expect(destinos.filter((d) => d.salaId === TRONO.id).map((d) => d.fase)).toEqual([0, 1, 2]);
    expect(destinos).toHaveLength(salas.length + TRONO.fases.length - 1);
  });

  it('concede os itens das salas anteriores: Lanterna na 1.3, Espada na 2.3, Bússola no Trono', () => {
    expect(itensAte(salas, 'm1_s2')).toEqual([]);
    expect(itensAte(salas, 'm1_s3')).toEqual(['lanterna']);
    expect(itensAte(salas, 'm1_s4')).toEqual(['lanterna']);
    expect(itensAte(salas, 'm2_s3')).toEqual(['lanterna', 'espada']);
    expect(itensAte(salas, TRONO.id)).toEqual(['lanterna', 'espada', 'engrenagemMestra', 'bussola']);
    expect(() => itensAte(salas, 'nao_existe')).toThrow(RangeError);
  });

  it('o progresso da demo ganha os itens sem marcar salas como concluídas', () => {
    const p = progressoParaDemo(progressoInicial('vila'), salas, 'm2_s3');
    expect(p.itens).toEqual(['grimorio', 'lanterna', 'espada']);
    expect(p.salasConcluidas).toEqual([]);
  });
});
