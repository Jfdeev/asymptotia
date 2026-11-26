import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { BUSCA_VISUAL, CAMADAS, TILE } from '../config';
import { type Fala, TEXTOS } from '../data/dialogos';
import { embaralhar, mulberry32 } from '../logic/aleatorio';
import { type Busca, BuscaAdversaria, BuscaCaos, meioDoIntervalo } from '../logic/busca';
import type { PuzzleBusca } from '../rooms/tipos';
import { proximaAbertura } from '../systems/planos';
import { falaFalhaBusca } from '../systems/relatorios';
import type { ResourceMeter } from '../systems/ResourceMeter';
import { CORES_UI, criarTexto } from '../ui/widgets';

/** Baú da sala visto pelo controlador: imagem + estado de aberto. */
export interface BauDaSala {
  readonly imagem: Phaser.Physics.Arcade.Image;
  aberto: boolean;
}

export interface EventosBusca {
  aoAchar(aberturas: number): void;
  aoFalhar(fala: Fala): void;
  aoGastarRecurso(): void;
}

/**
 * Liga os baús da sala à lógica da busca (src/logic/busca.ts).
 * Só desenha números, runas, chave e a luz da Lanterna; quem decide é a lógica.
 */
export class ControladorBusca {
  private readonly busca: Busca;
  private readonly adversaria: BuscaAdversaria | null;
  /** Luz da Lanterna; null sem Lanterna ou na Sala do Caos. */
  private readonly luz: Phaser.GameObjects.Arc | null;

  constructor(
    private readonly cena: Phaser.Scene,
    puzzle: PuzzleBusca,
    private readonly baus: readonly BauDaSala[],
    private readonly tocha: ResourceMeter,
    lanterna: boolean,
    private readonly eventos: EventosBusca,
  ) {
    const n = baus.length;
    const rng = mulberry32(puzzle.seed);
    this.adversaria = puzzle.ordenado ? new BuscaAdversaria(n, rng) : null;
    this.busca = this.adversaria ?? new BuscaCaos(n);

    // Na Sala do Caos os números aparecem embaralhados: a posição não diz nada.
    const posicoes = Array.from({ length: n }, (_, k) => k + 1);
    const numeros = puzzle.ordenado ? posicoes : embaralhar(posicoes, rng);
    baus.forEach((bau, k) => this.rotular(bau, String(numeros[k]), BUSCA_VISUAL.fonteNumero, CORES_UI.texto));

    this.luz = lanterna && this.adversaria ? this.criarLuz() : null;
    this.acenderTochas();
    this.atualizarLanterna();
  }

  /** Abre um baú (o jogador já está ao lado dele). */
  abrir(bau: BauDaSala): void {
    if (bau.aberto || this.busca.achou || !this.tocha.consumir()) return;
    bau.aberto = true;
    bau.imagem.setTexture(TEXTURAS.bauAberto);
    this.eventos.aoGastarRecurso();

    const resultado = this.busca.abrir(this.baus.indexOf(bau) + 1);
    if (resultado.tipo === 'achou') {
      this.limparLanterna();
      this.cena.add
        .image(bau.imagem.x, bau.imagem.y, TEXTURAS.chave)
        .setDepth(CAMADAS.prompt);
      this.eventos.aoAchar(this.busca.aberturas.length);
      return;
    }

    const runa = resultado.runa === null ? TEXTOS.runas.nada : TEXTOS.runas[resultado.runa];
    this.rotular(bau, runa, BUSCA_VISUAL.fonteRuna, CORES_UI.destaque, 0);
    this.atualizarLanterna();

    if (this.tocha.vazio) {
      this.limparLanterna();
      this.eventos.aoFalhar(
        falaFalhaBusca(
          this.busca.n,
          this.tocha.maximo,
          this.busca.aberturas,
          this.busca.candidatos,
          this.adversaria?.desperdicadas ?? 0,
        ),
      );
    }
  }

  /**
   * Modo Apresentação: abre baús seguindo a política (binária ou linear), um por passo,
   * pelas mesmas regras do jogador. Para quando acha a chave ou a tocha acaba.
   */
  executarPolitica(politica: 'binaria' | 'linear', atrasoMs: number, aoTerminar: () => void): void {
    const n = this.baus.length;
    const passo = () => {
      if (this.busca.achou || this.tocha.vazio) {
        aoTerminar();
        return;
      }
      const i = proximaAbertura(politica, this.adversaria?.intervalo ?? { lo: 1, hi: n }, new Set(this.busca.aberturas), n);
      this.abrir(this.baus[i - 1]);
      this.cena.time.delayedCall(atrasoMs, passo);
    };
    passo();
  }

  /** Lanterna Binária: ilumina o baú do meio do intervalo. Não funciona sem ordem. */
  private atualizarLanterna(): void {
    if (!this.luz || !this.adversaria) return;
    const { lo, hi } = this.adversaria.intervalo;
    const { imagem } = this.baus[meioDoIntervalo(lo, hi) - 1];
    this.luz.setPosition(imagem.x, imagem.y).setVisible(true);
  }

  private limparLanterna(): void {
    this.luz?.setVisible(false);
  }

  /** Duas tochas na parede, nas pontas da fileira, tremulando (só decoração). */
  private acenderTochas(): void {
    const { altura, escalaMin, alfaMin, duracaoMin, duracaoMax } = BUSCA_VISUAL.tochas;
    const pontas = [this.baus[0], this.baus[this.baus.length - 1]];
    pontas.forEach((bau, i) => {
      const x = bau.imagem.x + (i === 0 ? -TILE.tamanho : TILE.tamanho);
      const tocha = this.cena.add.image(x, bau.imagem.y - altura, TEXTURAS.tocha).setDepth(CAMADAS.objetos);
      this.cena.tweens.add({
        targets: tocha,
        scaleY: escalaMin,
        alpha: alfaMin,
        duration: Phaser.Math.Between(duracaoMin, duracaoMax),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });
  }

  private criarLuz(): Phaser.GameObjects.Arc {
    const { cor, raio, alfaMin, alfaMax, pulso } = BUSCA_VISUAL.lanterna;
    const luz = this.cena.add
      .circle(0, 0, raio, cor, alfaMax)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(CAMADAS.objetos)
      .setVisible(false);
    this.cena.tweens.add({ targets: luz, fillAlpha: alfaMin, duration: pulso, yoyo: true, repeat: -1 });
    return luz;
  }

  private rotular(bau: BauDaSala, texto: string, fonte: number, cor: string, altura: number = BUSCA_VISUAL.alturaNumero): void {
    criarTexto(this.cena, bau.imagem.x, bau.imagem.y - altura, texto, fonte, cor)
      .setResolution(TILE.escala)
      .setOrigin(0.5)
      .setDepth(CAMADAS.prompt);
  }
}
