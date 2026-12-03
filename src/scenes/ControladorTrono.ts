import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { CAMADAS, TILE, TRONO, TRONO_VISUAL } from '../config';
import { type Fala, TEXTOS } from '../data/dialogos';
import { direcaoSegura, Golpe, Saraivada } from '../logic/projeteis';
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

/** Projéteis somem ao sair do chão da arena (por dentro das paredes), em px de mundo. */
const LIMITES_DOS_PROJETEIS = {
  minX: TILE.tamanho,
  maxX: (TRONO.arena.largura - 1) * TILE.tamanho,
  minY: TILE.tamanho,
  maxY: (TRONO.arena.altura - 1) * TILE.tamanho,
};

/**
 * Arena do chefe: desenha o trono e os cristais da fase, detecta os toques (por distância, sem colisão)
 * e repassa a ordem ao Percurso (src/logic/tsp.ts), que mede a rota contra a mana.
 * Com a Bússola, uma seta sobre o herói aponta o vizinho mais próximo do ÚLTIMO ponto da rota.
 * O Rei atira projéteis mirados no herói (src/logic/projeteis.ts): um acerto empurra e atordoa,
 * sem gastar mana; atordoado, o herói não toca cristais.
 */
export class ControladorTrono {
  private fase = 0;
  private percurso!: Percurso;
  private cristais: Phaser.GameObjects.Image[] = [];
  private readonly seta: Phaser.GameObjects.Graphics;
  private saraivada!: Saraivada;
  private readonly golpe = new Golpe(TRONO.golpe);
  private readonly imagensProjeteis: Phaser.GameObjects.Image[] = [];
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
    const { pontos, orcamento, ataque } = this.puzzle.fases[fase];
    this.percurso = new Percurso(pontos, orcamento);
    this.saraivada = new Saraivada(ataque, emPixels(TRONO_VISUAL.rei), LIMITES_DOS_PROJETEIS);
    this.golpe.reiniciar();
    this.heroi.setAlpha(1);
    this.desenharProjeteis();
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

  /**
   * A cada quadro: projéteis (se `combate`; o Modo Apresentação desliga), toques em cristais
   * e no trono, e a seta da Bússola.
   */
  atualizar(deltaMs: number, combate: boolean): void {
    this.desenharSeta();
    this.atualizarProjeteis(deltaMs, combate && !this.bloqueado);
    if (this.bloqueado || this.golpe.atordoado(this.cena.time.now)) return;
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

  /** Velocidade imposta pelo acerto (empurrão, depois parado); null quando o jogador controla. */
  velocidadeForcada(): Ponto | null {
    return this.golpe.velocidade(this.cena.time.now);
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

  private atualizarProjeteis(deltaMs: number, combate: boolean): void {
    const agora = this.cena.time.now;
    if (!combate) {
      this.saraivada.limpar();
    } else {
      const heroi = { x: this.heroi.x, y: this.heroi.y };
      const acerto = this.saraivada.avancar(deltaMs, heroi, TRONO.golpe.raioAcerto);
      if (acerto && !this.golpe.invulneravel(agora)) {
        const { pontos } = this.puzzle.fases[this.fase];
        const naoTocados = pontos.slice(1).filter((_, i) => !this.percurso.coletado(i + 1)).map(emPixels);
        const { empurraoVelocidade, empurraoMs } = TRONO.golpe;
        const alcance = (empurraoVelocidade * empurraoMs) / 1000;
        const direcao = direcaoSegura(heroi, { x: acerto.dx, y: acerto.dy }, alcance, naoTocados, TRONO.raioToque);
        this.golpe.atingir(agora, direcao);
      }
    }
    const { alfa, periodoMs } = TRONO_VISUAL.piscar;
    const pisca = this.golpe.invulneravel(agora) && Math.floor(agora / periodoMs) % 2 === 0;
    this.heroi.setAlpha(pisca ? alfa : 1);
    this.desenharProjeteis();
  }

  /** Uma imagem por projétil em voo; as que sobram ficam escondidas para reuso. */
  private desenharProjeteis(): void {
    const voando = this.saraivada.projeteis;
    while (this.imagensProjeteis.length < voando.length) {
      this.imagensProjeteis.push(this.cena.add.image(0, 0, TEXTURAS.projetil).setDepth(CAMADAS.prompt));
    }
    this.imagensProjeteis.forEach((img, i) => {
      const p = voando[i];
      img.setVisible(p !== undefined);
      if (p) img.setPosition(p.x, p.y);
    });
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
