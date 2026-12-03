import { TEXTOS_OBJETIVO } from '../data/dialogos';
import { formatar } from '../logic/complexidade';
import type { DefinicaoSala } from '../rooms/tipos';
import { formatarValor } from './relatorios';

/** Quantos símbolos `c` o mapa da sala tem (baús, altares...). */
function contar(def: DefinicaoSala, c: string): number {
  return def.mapa.join('').split(c).length - 1;
}

/**
 * O que é preciso para passar da sala, numa linha para a HUD. Gerado dos dados do puzzle,
 * para os números nunca ficarem diferentes dos da sala. Null para salas sem objetivo.
 */
export function objetivoDaSala(def: DefinicaoSala): string | null {
  if (def.id === 'vila') return TEXTOS_OBJETIVO.vila;
  const p = def.puzzle;
  if (!p) return null;
  const o = TEXTOS_OBJETIVO;
  switch (p.tipo) {
    case 'busca': {
      const n = contar(def, 'C');
      return p.ordenado ? o.busca(n, def.recurso?.maximo ?? n) : o.caos(n);
    }
    case 'ordenacao': {
      const n = p.pesos.length;
      if (p.exigeProva) return o.prova(n);
      return contar(def, 'F') > 0 ? o.ordenarComEspada(n) : o.ordenar(n);
    }
    case 'lacos': {
      const { classe, maxEngrenagens, colunasMinimas } = p.exigencia;
      return o.lacos(formatar(classe), maxEngrenagens, colunasMinimas);
    }
    case 'previsao':
      return o.previsao(p.n);
    case 'troco':
      return o.troco(p.valor);
    case 'mochila':
      return o.mochila(p.capacidade, formatarValor(p.exigido), p.fracionaria);
    case 'tsp':
      return o.tsp();
  }
}
