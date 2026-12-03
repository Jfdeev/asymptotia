import { TRONO } from '../config';
import { TEXTOS } from '../data/dialogos';
import { heldKarp, type Ponto, posicoesDaFase, vizinhoMaisProximo } from '../logic/tsp';
import type { DefinicaoSala, FaseTsp } from './tipos';

/**
 * Arena do Trono: salão aberto, porta de volta à vila (V) na parede oeste e o
 * herói começando sobre o trono (P). Cristais e trono são desenhados pelo controlador.
 */
export function arenaMapa(largura: number, altura: number, trono: Ponto): string[] {
  const meio = Math.floor(altura / 2);
  return Array.from({ length: altura }, (_, y) => {
    if (y === 0 || y === altura - 1) return '#'.repeat(largura);
    const interior = Array.from({ length: largura - 2 }, (_, i) => (i + 1 === trono.x && y === trono.y ? 'P' : '.'));
    return `${y === meio ? 'V' : '#'}${interior.join('')}#`;
  });
}

type ConfigFase = (typeof TRONO.fases)[number];

/** Pontos (0 = trono) e orçamento de mana de uma fase, conforme a tabela 7.5. */
export function montarFase(f: ConfigFase): FaseTsp {
  const pontos = posicoesDaFase(f.seed, f.k, TRONO.area, TRONO.trono, TRONO.espacoMinimo);
  const base = f.orcamento === 'otimo' ? heldKarp(pontos) : vizinhoMaisProximo(pontos);
  return { pontos, orcamento: base.comprimento * f.fator, ataque: f.ataque };
}

/** A sala do chefe: três fases na mesma arena. */
export const trono: DefinicaoSala = {
  id: TRONO.id,
  nome: TEXTOS.salas[TRONO.id],
  mapa: arenaMapa(TRONO.arena.largura, TRONO.arena.altura, TRONO.trono),
  legenda: { '#': 'parede', '.': 'chao', P: 'spawn', V: 'porta' },
  destinos: { V: 'vila' },
  falaEntrada: 'rei_intro',
  dica: 'trono_dica',
  zoom: TRONO.zoom,
  puzzle: { tipo: 'tsp', fases: TRONO.fases.map(montarFase) },
};
