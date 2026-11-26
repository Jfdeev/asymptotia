import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { CAMADAS, TILE, TRONO, TRONO_VISUAL } from '../config';
import { type Fala, TEXTOS } from '../data/dialogos';
import { Percurso, type Ponto } from '../logic/tsp';
import type { PuzzleTsp } from '../rooms/tipos';
import { falaAbsorve, formatarDistancia } from '../systems/relatorios';
import type { DadosHud } from './chaves';

export interface EventosTrono {
  /** Mana ou cristais mudaram (atualizar a HUD). */
  aoMudar(): void;
  /** A rota passou do orçamento: o Rei absorve a mana; depois da fala, a fase reinicia. */
  aoAbsorver(fala: Fala): void;
  /** Fase vencida (índice); a sala decide o que vem antes da próxima. */
  aoVencerFase(fase: number, comprimento: number, pontos: readonly Ponto[]): void;
}

/** Centro, em pixels de mundo, de um ponto em tiles. */
function emPixels(p: Ponto): { x: number; y: number } {
  return { x: p.x * TILE.tamanho + TILE.tamanho / 2, y: p.y * TILE.tamanho + TILE.tamanho / 2 };
}

/**
 * Arena do chefe: desenha o trono e os cristais da fase, detecta os toques (por distância, sem colisão)
 * e repassa a ordem ao Percurso (src/logic/tsp.ts), que mede a rota contra a mana.
 * Com a Bússola, uma seta sobre o herói aponta o vizinho mais próximo do ÚLTIMO ponto da rota.
 */
export class ControladorTrono {
  private fase = 0;
  private percurso!: Percurso;
  private cristais: Phaser.GameObjects.Image[] = [];
  private readonly seta: Phaser.GameObjects.Graphics;
  /** Depois de um evento (estouro ou vitória), ignora toques até a fase recomeçar. */
  private bloqueado = false;

  constructor(
    private readonly cena: Phaser.Scene,
    private readonly puzzle: PuzzleTsp,
    private readonly heroi: Phaser.Physics.Arcade.Image,
    private readonly temBussola: () => boolean,
    private readonly eventos: EventosTrono,
    faseInicial = 0,
  ) {
    const t = emPixels(TRONO.trono);
    cena.add.image(t.x, t.y, TEXTURAS.trono).setDepth(CAMADAS.chao + 0.5);
    const rei = emPixels(TRONO_VISUAL.rei);
    cena.add.image(rei.x, rei.y, TEXTURAS.rei).setDepth(CAMADAS.objetos);
    this.seta = cena.add.graphics().setDepth(CAMADAS.prompt);
    this.iniciarFase(faseInicial);
  }

  get numeroDaFase(): number {
    return this.fase;
  }

  get totalDeFases(): number {
    return this.puzzle.fases.length;
  }

  /** Começa (ou recomeça) a fase: cristais novos, mana cheia e o herói sobre o trono. */
  iniciarFase(fase: number): void {
    this.fase = fase;
    const { pontos, orcamento } = this.puzzle.fases[fase];
    this.percurso = new Percurso(pontos, orcamento);
    for (const c of this.cristais) c.destroy();
    this.cristais = pontos.slice(1).map((p) => {
      const { x, y } = emPixels(p);
      return this.cena.add.image(x, y, TEXTURAS.cristal).setDepth(CAMADAS.objetos);
    });
    const t = emPixels(TRONO.trono);
    this.heroi.body!.reset(t.x, t.y);
    this.bloqueado = false;
    this.eventos.aoMudar();
  }

  /**
   * Modo Apresentação: leva o herói a cada cristal da ordem (um salto por passo, sem roçar
   * outros cristais pelo caminho) e de volta ao trono; os toques contam como os do jogador.
   */
  executarOrdem(ordem: readonly number[], atrasoMs: number, aoTerminar: () => void): void {
    const { pontos } = this.puzzle.fases[this.fase];
    const sequencia = [...ordem, 0];
    let k = 0;
    const passo = () => {
      if (k >= sequencia.length || this.bloqueado) {
        aoTerminar();
        return;
      }
      const { x, y } = emPixels(pontos[sequencia[k++]]);
      this.heroi.body!.reset(x, y);
      this.cena.time.delayedCall(atrasoMs, passo);
    };
    passo();
  }

  /** A cada quadro: toques em cristais e no trono, e a seta da Bússola. */
  atualizar(): void {
    this.desenharSeta();
    if (this.bloqueado) return;
    const p = this.percurso;
    const { pontos } = this.puzzle.fases[this.fase];
    const toca = (alvo: Ponto) => {
      const { x, y } = emPixels(alvo);
      return Phaser.Math.Distance.Between(this.heroi.x, this.heroi.y, x, y) <= TRONO.raioToque;
    };

    for (let i = 1; i < pontos.length; i++) {
      if (p.coletado(i) || !toca(pontos[i])) continue;
      const resultado = p.coletar(i);
      this.cristais[i - 1].setAlpha(TRONO_VISUAL.alfaColetado);
      this.eventos.aoMudar();
      if (resultado === 'estourou') this.absorver();
      return;
    }

    if (p.completo && toca(pontos[0])) {
      const volta = p.voltarAoTrono();
      this.eventos.aoMudar();
      if (volta.tipo === 'estourou') this.absorver();
      else if (volta.tipo === 'venceu') {
        this.bloqueado = true;
        this.eventos.aoVencerFase(this.fase, volta.comprimento, pontos);
      }
    }
  }

  recursoHud(): NonNullable<DadosHud['recurso']> {
    return { rotulo: TEXTOS.recursos.mana, atual: this.percurso.restante, maximo: this.percurso.orcamento };
  }

  painel(): NonNullable<DadosHud['painel']> {
    const p = this.percurso;
    const k = p.pontos.length - 1;
    return {
      titulo: TEXTOS.trono.fase(this.fase + 1, this.totalDeFases),
      canto: 'inferior',
      linhas: [TEXTOS.trono.cristais(p.rota.length, k), TEXTOS.trono.rota(formatarDistancia(p.gasto))],
    };
  }

  private absorver(): void {
    this.bloqueado = true;
    const { pontos } = this.puzzle.fases[this.fase];
    this.eventos.aoAbsorver(falaAbsorve(this.percurso.gasto, this.percurso.orcamento, pontos));
  }

  /** Seta curta sobre o herói, apontando o alvo da Bússola (cristal ou, no fim, o trono). */
  private desenharSeta(): void {
    this.seta.clear();
    if (!this.temBussola() || this.bloqueado) return;
    const alvo = emPixels(this.puzzle.fases[this.fase].pontos[this.percurso.alvoDaBussola()]);
    const angulo = Phaser.Math.Angle.Between(this.heroi.x, this.heroi.y, alvo.x, alvo.y);
    const { distancia, tamanho, cor } = TRONO_VISUAL.seta;
    const cx = this.heroi.x + Math.cos(angulo) * distancia;
    const cy = this.heroi.y + Math.sin(angulo) * distancia;
    const ponta = (a: number, r: number) => ({ x: cx + Math.cos(angulo + a) * r, y: cy + Math.sin(angulo + a) * r });
    const [a, b, c] = [ponta(0, tamanho), ponta(2.5, tamanho * 0.7), ponta(-2.5, tamanho * 0.7)];
    this.seta.fillStyle(cor).fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
  }
}
