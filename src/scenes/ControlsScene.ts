import Phaser from 'phaser';
import { HUD } from '../config';
import { TEXTOS } from '../data/dialogos';
import { CENAS, type DadosOverlay } from './chaves';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';

const PAINEL = { largura: 520, altura: 360 } as const;

/** Lista de controles; aberta pelo título ou pela pausa e devolve o controle a quem abriu. */
export class ControlsScene extends Phaser.Scene {
  private dados!: DadosOverlay;

  constructor() {
    super(CENAS.controles);
  }

  init(dados: DadosOverlay): void {
    this.dados = dados;
  }

  create(): void {
    const { width, height } = this.scale;
    const { fonte, margem } = HUD;
    const x = (width - PAINEL.largura) / 2;
    const y = (height - PAINEL.altura) / 2;
    criarVeu(this);
    criarPainel(this, x, y, PAINEL.largura, PAINEL.altura);
    criarTexto(this, width / 2, y + margem, TEXTOS.controles.titulo, fonte.grande, CORES_UI.destaque).setOrigin(0.5, 0);
    TEXTOS.controles.linhas.forEach((linha, i) =>
      criarTexto(this, x + margem * 2, y + margem * 4 + i * fonte.media * 1.6, linha, fonte.media),
    );
    criarTexto(this, width / 2, y + PAINEL.altura - margem, TEXTOS.controles.fechar, fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);

    for (const tecla of ['ESC', 'ENTER', 'E', 'SPACE']) {
      this.input.keyboard!.on(`keydown-${tecla}`, () => this.fechar());
    }
  }

  private fechar(): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
  }
}
