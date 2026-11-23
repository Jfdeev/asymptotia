import Phaser from 'phaser';
import { DIALOGO, HUD } from '../config';
import { type Fala, TEXTOS } from '../data/dialogos';
import { CENAS, type DadosOverlay } from './chaves';
import { CORES_UI, criarMenu, criarPainel, criarTexto, type OpcaoMenu } from '../ui/widgets';

export interface DadosDialogo extends DadosOverlay {
  readonly fala: Fala;
  /** Opções mostradas na última linha (ex.: [Tentar de novo] [Ver dica]). */
  readonly escolhas?: readonly OpcaoMenu[];
  /** Chamado depois que o diálogo fecha e a cena de retorno é retomada. */
  readonly aoFechar?: () => void;
}

/** Espaço vertical reservado para as escolhas, em linhas de fonte grande. */
const LINHAS_POR_ESCOLHA = 2;

/**
 * Caixa de diálogo sobreposta. Revela o texto letra a letra; E/Espaço/Enter completa a linha
 * ou avança. Ao terminar (ou ao escolher uma opção), devolve o controle à cena de retorno.
 */
export class DialogScene extends Phaser.Scene {
  private dados!: DadosDialogo;
  private linha = 0;
  private inicioLinha = 0;
  private escolhasVisiveis = false;
  private texto!: Phaser.GameObjects.Text;
  private dica!: Phaser.GameObjects.Text;

  constructor() {
    super(CENAS.dialogo);
  }

  init(dados: DadosDialogo): void {
    this.dados = dados;
    this.linha = 0;
    this.escolhasVisiveis = false;
  }

  create(): void {
    const { width, height } = this.scale;
    const { margem, altura, padding } = DIALOGO;
    const topo = height - margem - altura;
    const largura = width - 2 * margem;
    criarPainel(this, margem, topo, largura, altura);

    const { fala } = this.dados;
    let yTexto = topo + padding;
    if (fala.falante) {
      criarTexto(this, margem + padding, yTexto, fala.falante, HUD.fonte.media, CORES_UI.destaque);
      yTexto += HUD.fonte.media + padding / 2;
    }
    this.texto = criarTexto(this, margem + padding, yTexto, '', HUD.fonte.media).setWordWrapWidth(
      largura - 2 * padding,
    );
    this.dica = criarTexto(
      this,
      width - margem - padding,
      topo + altura - padding,
      TEXTOS.dialogo.continuar,
      HUD.fonte.pequena,
      CORES_UI.apagado,
    ).setOrigin(1, 1);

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
    const linhaPronta = visiveis === completa.length;

    if (linhaPronta && this.naUltimaLinha() && this.dados.escolhas && !this.escolhasVisiveis) {
      this.mostrarEscolhas(this.dados.escolhas);
    }
    this.dica.setVisible(linhaPronta && !this.escolhasVisiveis);
  }

  private linhaAtual(): string {
    return this.dados.fala.linhas[this.linha];
  }

  private naUltimaLinha(): boolean {
    return this.linha === this.dados.fala.linhas.length - 1;
  }

  private mostrarEscolhas(escolhas: readonly OpcaoMenu[]): void {
    this.escolhasVisiveis = true;
    const { width, height } = this.scale;
    const y = height - DIALOGO.margem - DIALOGO.altura - escolhas.length * HUD.fonte.grande * LINHAS_POR_ESCOLHA;
    criarPainel(
      this,
      width / 2 - DIALOGO.larguraEscolhas / 2,
      y - HUD.fonte.grande,
      DIALOGO.larguraEscolhas,
      escolhas.length * HUD.fonte.grande * LINHAS_POR_ESCOLHA,
    );
    criarMenu(
      this,
      width / 2,
      y,
      escolhas.map((op) => ({ rotulo: op.rotulo, acao: () => this.fechar(op.acao) })),
    );
  }

  private avancar(): void {
    // Com as escolhas na tela, quem responde às teclas é o menu.
    if (this.escolhasVisiveis) return;
    const digitando = this.texto.text.length < this.linhaAtual().length;
    if (digitando) {
      // Primeiro toque completa a linha; o segundo avança.
      this.inicioLinha = -Infinity;
      return;
    }
    if (!this.naUltimaLinha()) {
      this.linha++;
      this.inicioLinha = this.time.now;
      return;
    }
    // Com escolhas, o diálogo só fecha por uma delas.
    if (!this.dados.escolhas) this.fechar(this.dados.aoFechar);
  }

  private fechar(depois?: () => void): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    depois?.();
  }
}
