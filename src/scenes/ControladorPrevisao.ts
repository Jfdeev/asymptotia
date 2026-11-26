import { type Fala, TEXTOS, TEXTOS_LACOS } from '../data/dialogos';
import { avaliarPalpite, contarVoltas, pseudocodigo } from '../logic/lacos';
import type { PuzzlePrevisao } from '../rooms/tipos';
import type { ResourceMeter } from '../systems/ResourceMeter';
import type { DadosHud } from './chaves';
import type { DadosMostrador } from './PuzzleOverlayMostrador';

export interface EventosPrevisao {
  aoAcertar(tentativasUsadas: number): void;
  /** Palpite errado com tentativas sobrando: dica progressiva (a sala continua). */
  aoErrar(fala: Fala): void;
  aoEsgotar(fala: Fala): void;
  aoGastarRecurso(): void;
}

/**
 * Relógio Selado (3.6): o mecanismo fica oculto, só o pseudocódigo aparece no painel.
 * O jogador prevê as voltas no mostrador; só um palpite errado gasta tentativa.
 */
export class ControladorPrevisao {
  private erros = 0;
  private ultimoPalpite = 0;

  constructor(
    private readonly puzzle: PuzzlePrevisao,
    private readonly tentativas: ResourceMeter,
    private readonly eventos: EventosPrevisao,
  ) {}

  painel(): NonNullable<DadosHud['painel']> {
    return { titulo: TEXTOS.lacos.painel, linhas: pseudocodigo(this.puzzle.oculto) };
  }

  dadosDoMostrador(retorno: string): DadosMostrador {
    return {
      retorno,
      codigo: pseudocodigo(this.puzzle.oculto),
      n: this.puzzle.n,
      inicial: this.ultimoPalpite,
      aoFechar: (palpite) => {
        if (palpite !== null) this.tratar(palpite);
      },
    };
  }

  /** Modo Apresentação: confirma o palpite no mostrador, como o jogador faria. */
  revelar(palpite: number): void {
    this.tratar(palpite);
  }

  private tratar(palpite: number): void {
    this.ultimoPalpite = palpite;
    const { oculto, n } = this.puzzle;
    const resposta = contarVoltas(oculto, n);
    const r = avaliarPalpite(palpite, resposta, this.erros, this.tentativas.maximo);
    if (r.tipo === 'acertou') {
      this.eventos.aoAcertar(this.erros + 1);
      return;
    }
    this.tentativas.consumir();
    this.eventos.aoGastarRecurso();
    if (r.tipo === 'esgotou') {
      this.eventos.aoEsgotar(TEXTOS_LACOS.falhaPrevisao(n, resposta));
      return;
    }
    this.erros = r.erros;
    this.eventos.aoErrar(TEXTOS_LACOS.errouPrevisao(palpite, r.direcao, this.tentativas.atual, r.erros, n));
  }
}
