import Phaser from 'phaser';
import { HUD } from '../config';
import { TEXTOS } from '../data/dialogos';
import { CENAS, type DadosHud, REGISTRO_APRESENTACAO, REGISTRO_HEROI_TELA, REGISTRO_HUD } from './chaves';
import { formatarRecurso } from '../ui/escalas';
import { alfaSobreOHeroi, type PontoNaTela } from '../ui/sobreposicao';
import { CORES_UI, criarTexto } from '../ui/widgets';

const COR_BARRA = { fundo: 0x2a2438, cheio: 0xf4a261, borda: 0xf4f1de } as const;

/** HUD paralela à sala: nome da sala, medidor do recurso, itens e dicas de tecla. */
export class UIScene extends Phaser.Scene {
  private nomeSala!: Phaser.GameObjects.Text;
  private rotuloRecurso!: Phaser.GameObjects.Text;
  private objetivo!: Phaser.GameObjects.Text;
  private barra!: Phaser.GameObjects.Graphics;
  private itens!: Phaser.GameObjects.Text;
  private fundoPainel!: Phaser.GameObjects.Graphics;
  private textoPainel!: Phaser.GameObjects.Text;

  constructor() {
    super(CENAS.ui);
  }

  create(): void {
    const { margem, fonte } = HUD;
    this.nomeSala = criarTexto(this, margem, margem, '', fonte.media, CORES_UI.destaque);
    this.rotuloRecurso = criarTexto(this, margem, margem + fonte.media * 2, '', fonte.pequena);
    this.objetivo = criarTexto(this, margem, 0, '', fonte.pequena, CORES_UI.destaque)
      .setWordWrapWidth(HUD.objetivo.largura)
      .setBackgroundColor(HUD.objetivo.fundo)
      .setPadding(HUD.objetivo.padding);
    this.barra = this.add.graphics();
    this.itens = criarTexto(this, this.scale.width - margem, margem, '', fonte.pequena, CORES_UI.destaque).setOrigin(1, 0);
    const { largura, topo, padding } = HUD.painel;
    this.fundoPainel = this.add.graphics();
    this.textoPainel = criarTexto(this, this.scale.width - margem - largura + padding, topo + padding, '', fonte.pequena)
      .setWordWrapWidth(largura - 2 * padding);
    criarTexto(this, margem, this.scale.height - margem, TEXTOS.hud.dicas, fonte.pequena, CORES_UI.apagado).setOrigin(0, 1);
    const indicador = criarTexto(this, this.scale.width / 2, margem, TEXTOS.apresentacao.indicador, fonte.pequena, CORES_UI.destaque)
      .setOrigin(0.5, 0)
      .setAlpha(HUD.alfaIndicador)
      .setVisible(this.registry.get(REGISTRO_APRESENTACAO) === true);

    const aoMudar = (_pai: unknown, chave: string, valor: unknown) => {
      if (chave === REGISTRO_HUD) this.desenhar(valor as DadosHud);
      if (chave === REGISTRO_APRESENTACAO) indicador.setVisible(valor === true);
    };
    this.registry.events.on(Phaser.Data.Events.SET_DATA, aoMudar);
    this.registry.events.on(Phaser.Data.Events.CHANGE_DATA, aoMudar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.registry.events.off(Phaser.Data.Events.SET_DATA, aoMudar);
      this.registry.events.off(Phaser.Data.Events.CHANGE_DATA, aoMudar);
    });

    const atual = this.registry.get(REGISTRO_HUD) as DadosHud | undefined;
    if (atual) this.desenhar(atual);
  }

  /** O objetivo some quase por inteiro quando o herói passa por trás dele. */
  override update(): void {
    if (!this.objetivo.visible) return;
    const heroi = this.registry.get(REGISTRO_HEROI_TELA) as PontoNaTela | undefined;
    const { margemHeroi, alfaSobHeroi } = HUD.objetivo;
    this.objetivo.setAlpha(alfaSobreOHeroi(this.objetivo.getBounds(), heroi, margemHeroi, alfaSobHeroi));
  }

  private desenhar(dados: DadosHud): void {
    this.nomeSala.setText(dados.nomeSala);
    this.itens.setText(dados.itens.join('\n'));
    this.desenharPainel(dados.painel);
    this.barra.clear();
    const { recurso } = dados;
    this.rotuloRecurso.setVisible(recurso !== undefined);
    // O objetivo fica logo abaixo do recurso (ou do nome da sala, se ela não tem recurso).
    const yObjetivo = recurso ? this.rotuloRecurso.y + this.rotuloRecurso.height + HUD.barra.altura + HUD.margem : this.rotuloRecurso.y;
    this.objetivo.setText(dados.objetivo ?? '').setY(yObjetivo).setVisible(dados.objetivo !== undefined);
    if (!recurso) return;

    this.rotuloRecurso.setText(`${recurso.rotulo}: ${formatarRecurso(recurso.atual)}/${formatarRecurso(recurso.maximo)}`);
    const { largura, altura } = HUD.barra;
    const x = HUD.margem;
    const y = this.rotuloRecurso.y + this.rotuloRecurso.height + HUD.margem / 4;
    this.barra
      .fillStyle(COR_BARRA.fundo)
      .fillRect(x, y, largura, altura)
      .fillStyle(COR_BARRA.cheio)
      .fillRect(x, y, (largura * recurso.atual) / recurso.maximo, altura)
      .lineStyle(1, COR_BARRA.borda)
      .strokeRect(x, y, largura, altura);
  }

  /** Painel de pseudocódigo: atualizado a cada engrenagem colocada ou retirada. */
  private desenharPainel(painel: DadosHud['painel']): void {
    this.fundoPainel.clear();
    this.textoPainel.setVisible(painel !== undefined);
    if (!painel) return;
    const { largura, topo, padding, alfa } = HUD.painel;
    this.textoPainel.setText([painel.titulo, '', ...painel.linhas].join('\n'));
    const x = this.scale.width - HUD.margem - largura;
    const altura = this.textoPainel.height + 2 * padding;
    const y = painel.canto === 'inferior' ? this.scale.height - HUD.painel.baseInferior - altura : topo;
    this.textoPainel.setY(y + padding);
    this.fundoPainel
      .fillStyle(CORES_UI.painel, alfa)
      .fillRect(x, y, largura, altura)
      .lineStyle(1, CORES_UI.borda)
      .strokeRect(x, y, largura, altura);
  }
}
