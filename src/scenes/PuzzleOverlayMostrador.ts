import Phaser from 'phaser';
import { HUD, OFICINA_VISUAL, PILARES_VISUAL } from '../config';
import { TEXTOS } from '../data/dialogos';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

export interface DadosMostrador extends DadosOverlay {
  /** Pseudocódigo do mecanismo oculto (a única pista). */
  readonly codigo: readonly string[];
  readonly n: number;
  readonly inicial: number;
  /** Chamado depois que o overlay fecha: o palpite confirmado, ou null se o jogador saiu. */
  readonly aoFechar: (palpite: number | null) => void;
}

const V = OFICINA_VISUAL.mostrador;

/** Mostrador do Relógio Selado: o jogador gira até o número de voltas que prevê. */
export class PuzzleOverlayMostrador extends Phaser.Scene {
  private dados!: DadosMostrador;
  private valor = 0;
  private texto!: Phaser.GameObjects.Text;

  constructor() {
    super(CENAS.mostrador);
  }

  init(dados: DadosMostrador): void {
    this.dados = dados;
    this.valor = dados.inicial;
  }

  create(): void {
    const { width, height } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    const T = TEXTOS.lacos;
    criarVeu(this);
    criarPainel(this, margem / 2, margem / 2, width - margem, height - margem);
    criarTexto(this, margem, margem, T.tituloMostrador, HUD.fonte.grande, CORES_UI.destaque);
    criarTexto(this, margem, V.topoCodigo, this.dados.codigo.join('\n'), HUD.fonte.media);
    criarTexto(this, width / 2, V.yValor - V.fonteValor, T.previsao(this.dados.n), HUD.fonte.media).setOrigin(0.5, 1);
    this.texto = criarTexto(this, width / 2, V.yValor, '', V.fonteValor, CORES_UI.destaque).setOrigin(0.5);
    criarTexto(this, width / 2, height - margem, T.ajudaMostrador, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);
    this.atualizar();

    const teclado = this.input.keyboard!;
    const girar = (delta: number) => () => {
      this.valor = Math.max(0, this.valor + delta);
      this.atualizar();
    };
    for (const t of ['LEFT', 'A']) teclado.on(`keydown-${t}`, girar(-V.passoPequeno));
    for (const t of ['RIGHT', 'D']) teclado.on(`keydown-${t}`, girar(V.passoPequeno));
    for (const t of ['DOWN', 'S']) teclado.on(`keydown-${t}`, girar(-V.passoGrande));
    for (const t of ['UP', 'W']) teclado.on(`keydown-${t}`, girar(V.passoGrande));
    for (const t of ['E', 'SPACE', 'ENTER']) teclado.on(`keydown-${t}`, () => this.fechar(this.valor));
    teclado.on('keydown-ESC', () => this.fechar(null));
  }

  private atualizar(): void {
    this.texto.setText(String(this.valor));
  }

  private fechar(palpite: number | null): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar(palpite);
  }
}
