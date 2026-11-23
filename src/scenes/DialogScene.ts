import Phaser from 'phaser';
import { DIALOGO, HUD } from '../config';
import { type ChaveFala, FALAS, TEXTOS } from '../data/dialogos';
import { CENAS, type DadosOverlay } from './chaves';
import { CORES_UI, criarPainel, criarTexto } from '../ui/widgets';

export interface DadosDialogo extends DadosOverlay {
  readonly fala: ChaveFala;
}

/**
 * Caixa de diálogo sobreposta. Revela o texto letra a letra; E/Espaço/Enter completa a linha
 * ou avança. Ao terminar, devolve o controle à cena de retorno.
 */
export class DialogScene extends Phaser.Scene {
  private dados!: DadosDialogo;
  private linha = 0;
  private inicioLinha = 0;
  private texto!: Phaser.GameObjects.Text;
  private dica!: Phaser.GameObjects.Text;

  constructor() {
    super(CENAS.dialogo);
  }

  init(dados: DadosDialogo): void {
    this.dados = dados;
    this.linha = 0;
  }

  create(): void {
    const { width, height } = this.scale;
    const { margem, altura, padding } = DIALOGO;
    const topo = height - margem - altura;
    const largura = width - 2 * margem;
    criarPainel(this, margem, topo, largura, altura);

    const fala = FALAS[this.dados.fala];
    let yTexto = topo + padding;
    if (fala.falante) {
      criarTexto(this, margem + padding, yTexto, fala.falante, HUD.fonte.media, CORES_UI.destaque);
      yTexto += HUD.fonte.media + padding / 2;
    }
    this.texto = criarTexto(this, margem + padding, yTexto, '', HUD.fonte.media).setWordWrapWidth(
      largura - 2 * padding,
    );
    this.dica = criarTexto(this, width - margem - padding, topo + altura - padding, TEXTOS.dialogo.continuar, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(1, 1);

    this.inicioLinha = this.time.now;
    for (const tecla of ['E', 'SPACE', 'ENTER']) {
      this.input.keyboard!.on(`keydown-${tecla}`, () => this.avancar());
    }
  }

  override update(): void {
    const completa = this.linhaAtual();
    const visiveis = Math.min(
      completa.length,
      Math.floor(((this.time.now - this.inicioLinha) * DIALOGO.caracteresPorSegundo) / 1000),
    );
    this.texto.setText(completa.slice(0, visiveis));
    this.dica.setVisible(visiveis === completa.length);
  }

  private linhaAtual(): string {
    return FALAS[this.dados.fala].linhas[this.linha];
  }

  private avancar(): void {
    const linhas = FALAS[this.dados.fala].linhas;
    const digitando = this.texto.text.length < this.linhaAtual().length;
    if (digitando) {
      // Primeiro toque completa a linha; o segundo avança.
      this.inicioLinha = -Infinity;
      return;
    }
    if (this.linha < linhas.length - 1) {
      this.linha++;
      this.inicioLinha = this.time.now;
      return;
    }
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
  }
}
