import { type Fala, TEXTOS_GULOSO } from '../data/dialogos';
import { avaliarMochila, avaliarTroco } from '../logic/guloso';
import type { PuzzleMochila, PuzzleTroco } from '../rooms/tipos';
import {
  type DadosRelatorio,
  falaFalhaMochila,
  falaFalhaTroco,
  relatorioMochila,
  relatorioTroco,
} from '../systems/relatorios';
import type { DadosBalcao, DesfechoMercado } from './PuzzleOverlayBalcao';
import type { DadosMochila } from './PuzzleOverlayMochila';

export interface EventosMercado {
  aoConcluir(relatorio: DadosRelatorio): void;
  /** Resposta válida mas não ótima: falha, mostrando o ótimo e o guloso. */
  aoFalhar(fala: Fala): void;
  /** Resposta incompleta (soma errada): só um aviso, a sala continua. */
  aoAvisar(fala: Fala): void;
}

/**
 * Liga o balcão ou a mochila da sala às regras de src/logic/guloso.ts.
 * Guarda o que o jogador montou, para o estado voltar se ele sair e entrar de novo no overlay.
 */
export class ControladorMercado {
  private dadas: readonly number[] = [];
  private quantidades: readonly number[];

  constructor(
    private readonly puzzle: PuzzleTroco | PuzzleMochila,
    private readonly nomeSala: string,
    private readonly temBussola: () => boolean,
    private readonly eventos: EventosMercado,
  ) {
    this.quantidades = puzzle.tipo === 'mochila' ? puzzle.itens.map(() => 0) : [];
  }

  dadosDoBalcao(retorno: string, automatico?: DadosBalcao['automatico']): DadosBalcao | null {
    const p = this.puzzle;
    if (p.tipo !== 'troco') return null;
    return {
      retorno,
      moedas: p.moedas,
      valor: p.valor,
      dadas: this.dadas,
      bussola: this.temBussola(),
      automatico,
      aoFechar: (dadas, desfecho) => {
        this.dadas = dadas;
        if (desfecho === 'confirmar') this.confirmarTroco(p);
      },
    };
  }

  dadosDaMochila(retorno: string, automatico?: DadosMochila['automatico']): DadosMochila | null {
    const p = this.puzzle;
    if (p.tipo !== 'mochila') return null;
    return {
      retorno,
      itens: p.itens,
      capacidade: p.capacidade,
      fracionaria: p.fracionaria,
      quantidades: this.quantidades,
      bussola: this.temBussola(),
      automatico,
      aoFechar: (quantidades, desfecho: DesfechoMercado) => {
        this.quantidades = quantidades;
        if (desfecho === 'confirmar') this.confirmarMochila(p);
      },
    };
  }

  private confirmarTroco(p: PuzzleTroco): void {
    const av = avaliarTroco(this.dadas, p.moedas, p.valor);
    switch (av.tipo) {
      case 'ok':
        this.eventos.aoConcluir(relatorioTroco(this.nomeSala, this.dadas, p.moedas, p.valor));
        return;
      case 'somaErrada':
        this.eventos.aoAvisar(TEXTOS_GULOSO.avisoSoma(av.soma, p.valor));
        return;
      case 'naoOtimo':
        this.eventos.aoFalhar(falaFalhaTroco(this.dadas, p.moedas, p.valor));
    }
  }

  private confirmarMochila(p: PuzzleMochila): void {
    const { itens, capacidade, fracionaria, exigido } = p;
    const av = avaliarMochila(itens, this.quantidades, capacidade, fracionaria, exigido);
    switch (av.tipo) {
      case 'ok':
        this.eventos.aoConcluir(relatorioMochila(this.nomeSala, itens, this.quantidades, capacidade, fracionaria));
        return;
      case 'excesso':
        // O overlay não deixa passar da capacidade; se acontecer, é só um aviso.
        this.eventos.aoAvisar(TEXTOS_GULOSO.avisoExcesso(av.peso, capacidade));
        return;
      case 'insuficiente':
        this.eventos.aoFalhar(falaFalhaMochila(itens, this.quantidades, capacidade, fracionaria, exigido));
    }
  }
}
