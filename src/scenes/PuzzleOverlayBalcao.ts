import Phaser from 'phaser';
import { HUD, MERCADO_VISUAL, PILARES_VISUAL } from '../config';
import { TEXTOS, TEXTOS_GULOSO } from '../data/dialogos';
import { passoGulosoTroco } from '../logic/guloso';
import { CORES_UI, criarBotao, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

/** Como o overlay terminou; a sala decide (concluir, falhar ou avisar). */
export type DesfechoMercado = 'sair' | 'confirmar';

export interface DadosBalcao extends DadosOverlay {
  readonly moedas: readonly number[];
  readonly valor: number;
  /** Moedas já dadas (o estado volta se o jogador sair e voltar). */
  readonly dadas: readonly number[];
  readonly bussola: boolean;
  /** Modo Apresentação: dá estas moedas uma a uma e confirma. */
  readonly automatico?: { readonly moedas: readonly number[]; readonly atrasoMs: number };
  readonly aoFechar: (dadas: readonly number[], desfecho: DesfechoMercado) => void;
}

const V = MERCADO_VISUAL;
const T = TEXTOS.mercado;

/**
 * Balcão do troco: o jogador clica nas moedas (ou ←/→ e E) para montar o troco.
 * Com a Bússola, [Seguir a Bússola] dá a maior moeda que cabe, passo a passo, até completar.
 */
export class PuzzleOverlayBalcao extends Phaser.Scene {
  private dados!: DadosBalcao;
  private dadas: number[] = [];
  private cursor = 0;
  private animando = false;
  private camada!: Phaser.GameObjects.Container;

  constructor() {
    super(CENAS.balcao);
  }

  init(dados: DadosBalcao): void {
    this.dados = dados;
    this.dadas = [...dados.dadas];
    this.cursor = 0;
    this.animando = false;
  }

  create(): void {
    const { width, height } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    criarVeu(this);
    criarPainel(this, margem / 2, margem / 2, width - margem, height - margem);
    criarTexto(this, margem, margem, T.tituloBalcao, HUD.fonte.grande, CORES_UI.destaque);
    criarTexto(this, width / 2, height - margem, T.ajudaBalcao, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);
    if (this.dados.bussola) criarBotao(this, width / 2, V.botaoY, T.bussola, () => this.seguirBussola());
    this.camada = this.add.container();

    const teclado = this.input.keyboard!;
    const ligar = (teclas: readonly string[], acao: () => void) => {
      for (const t of teclas) teclado.on(`keydown-${t}`, () => !this.animando && acao());
    };
    ligar(['LEFT', 'A'], () => this.mover(-1));
    ligar(['RIGHT', 'D'], () => this.mover(1));
    ligar(['E', 'SPACE'], () => this.dar(this.dados.moedas[this.cursor]));
    ligar(['X', 'BACKSPACE'], () => this.devolver());
    ligar(['C'], () => this.fechar('confirmar'));
    ligar(['B'], () => this.seguirBussola());
    ligar(['ESC'], () => this.fechar('sair'));
    this.desenhar();
    if (this.dados.automatico) this.reproduzir(this.dados.automatico.moedas, this.dados.automatico.atrasoMs);
  }

  /** Modo Apresentação: uma moeda por passo, com a entrada bloqueada, e confirma no fim. */
  private reproduzir(moedas: readonly number[], atrasoMs: number): void {
    this.animando = true;
    this.dadas = [];
    let k = 0;
    const passo = () => {
      if (k >= moedas.length) {
        this.time.delayedCall(atrasoMs, () => this.fechar('confirmar'));
        return;
      }
      const moeda = moedas[k++];
      this.cursor = this.dados.moedas.indexOf(moeda);
      this.dar(moeda);
      this.time.delayedCall(atrasoMs, passo);
    };
    passo();
  }

  private get soma(): number {
    return this.dadas.reduce((a, b) => a + b, 0);
  }

  private mover(delta: number): void {
    this.cursor = Phaser.Math.Clamp(this.cursor + delta, 0, this.dados.moedas.length - 1);
    this.desenhar();
  }

  private dar(moeda: number): void {
    this.dadas.push(moeda);
    this.desenhar();
  }

  private devolver(): void {
    this.dadas.pop();
    this.desenhar();
  }

  /** A Bússola continua de onde o jogador parou; sem passo possível (troco já passou do valor), não faz nada. */
  private seguirBussola(): void {
    if (!this.dados.bussola || this.animando) return;
    this.animando = true;
    const passo = () => {
      const moeda = passoGulosoTroco(this.dados.moedas, this.dados.valor - this.soma);
      if (moeda === null) {
        this.animando = false;
        return;
      }
      this.cursor = this.dados.moedas.indexOf(moeda);
      this.dar(moeda);
      this.time.delayedCall(V.passoBussola, passo);
    };
    passo();
  }

  private desenhar(): void {
    this.camada.removeAll(true);
    const { width } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    const { moedas, valor } = this.dados;
    const status = `${T.troco(valor)}     ${T.dado(this.soma)}     ${T.faltam(valor - this.soma)}`;
    this.camada.add(criarTexto(this, margem, V.linhaStatusY, status, HUD.fonte.media));

    const g = this.add.graphics();
    this.camada.add(g);
    const x0 = width / 2 - ((moedas.length - 1) * V.moedas.espaco) / 2;
    moedas.forEach((moeda, i) => {
      const x = x0 + i * V.moedas.espaco;
      const { y, raio } = V.moedas;
      g.fillStyle(V.moedas.cor).fillCircle(x, y, raio);
      g.lineStyle(i === this.cursor ? 4 : 2, i === this.cursor ? V.moedas.corCursor : V.moedas.corBorda).strokeCircle(x, y, raio);
      this.camada.add(criarTexto(this, x, y, String(moeda), HUD.fonte.grande, CORES_UI.textoEscuro).setOrigin(0.5));
      const zona = this.add.zone(x, y, raio * 2, raio * 2).setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => {
        if (this.animando) return;
        this.cursor = i;
        this.dar(moeda);
      });
      this.camada.add(zona);
    });

    const lista = `${T.moedasDadas} ${this.dadas.length === 0 ? T.nenhuma : TEXTOS_GULOSO.moedas(this.dadas)}`;
    this.camada.add(criarTexto(this, margem, V.dadasY, lista, HUD.fonte.media).setWordWrapWidth(width - 2 * margem));
  }

  private fechar(desfecho: DesfechoMercado): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar(this.dadas, desfecho);
  }
}
