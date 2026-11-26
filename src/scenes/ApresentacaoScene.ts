import Phaser from 'phaser';
import { APRESENTACAO, HUD } from '../config';
import { TEXTOS } from '../data/dialogos';
import type { DestinoDemo } from '../systems/apresentacao';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

export type EscolhaApresentacao =
  | { readonly tipo: 'revelar' }
  | { readonly tipo: 'ingenua' }
  | { readonly tipo: 'ir'; readonly destino: DestinoDemo }
  | { readonly tipo: 'sair' };

export interface DadosApresentacao extends DadosOverlay {
  /** A sala atual tem puzzle para revelar? E uma estratégia ingênua que falha? */
  readonly podeRevelar: boolean;
  readonly podeIngenua: boolean;
  readonly destinos: readonly { readonly destino: DestinoDemo; readonly rotulo: string }[];
  /** Chamado depois que o menu fecha (null = fechou sem escolher). */
  readonly aoFechar: (escolha: EscolhaApresentacao | null) => void;
}

interface Opcao {
  readonly rotulo: string;
  readonly escolha: EscolhaApresentacao;
}

const T = TEXTOS.apresentacao;

/** Menu do F2: revelar a solução, mostrar a ingênua falhando, pular para qualquer sala, sair do modo. */
export class ApresentacaoScene extends Phaser.Scene {
  private dados!: DadosApresentacao;
  private opcoes: Opcao[] = [];
  private cursor = 0;
  private camada!: Phaser.GameObjects.Container;

  constructor() {
    super(CENAS.apresentacao);
  }

  init(dados: DadosApresentacao): void {
    this.dados = dados;
    this.cursor = 0;
    this.opcoes = [
      ...(dados.podeRevelar ? [{ rotulo: T.revelar, escolha: { tipo: 'revelar' } as const }] : []),
      ...(dados.podeIngenua ? [{ rotulo: T.ingenua, escolha: { tipo: 'ingenua' } as const }] : []),
      ...dados.destinos.map((d) => ({ rotulo: `${T.irPara} ${d.rotulo}`, escolha: { tipo: 'ir', destino: d.destino } as const })),
      { rotulo: T.sair, escolha: { tipo: 'sair' } as const },
    ];
  }

  create(): void {
    const { width, height } = this.scale;
    const margem = HUD.margem * 2;
    criarVeu(this);
    criarPainel(this, margem, margem, width - 2 * margem, height - 2 * margem);
    criarTexto(this, margem * 2, margem * 1.6, T.titulo, HUD.fonte.grande, CORES_UI.destaque);
    // Dentro do painel, acima da borda de baixo.
    criarTexto(this, width / 2, height - margem * 1.6, T.ajuda, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);
    this.camada = this.add.container();

    const teclado = this.input.keyboard!;
    const porPagina = APRESENTACAO.itensPorPagina;
    const mover = (delta: number) => () => {
      this.cursor = Phaser.Math.Clamp(this.cursor + delta, 0, this.opcoes.length - 1);
      this.desenhar();
    };
    teclado.on('keydown-UP', mover(-1));
    teclado.on('keydown-DOWN', mover(1));
    teclado.on('keydown-LEFT', mover(-porPagina));
    teclado.on('keydown-RIGHT', mover(porPagina));
    teclado.on('keydown-ENTER', () => this.fechar(this.opcoes[this.cursor].escolha));
    teclado.on('keydown-ESC', () => this.fechar(null));
    teclado.on('keydown-F2', () => this.fechar(null));
    this.desenhar();
  }

  /** Uma página de opções por vez, com a escolhida em destaque. */
  private desenhar(): void {
    this.camada.removeAll(true);
    const porPagina = APRESENTACAO.itensPorPagina;
    const pagina = Math.floor(this.cursor / porPagina);
    const total = Math.ceil(this.opcoes.length / porPagina);
    const x = HUD.margem * 4;
    const y0 = HUD.margem * 6;
    this.opcoes.slice(pagina * porPagina, (pagina + 1) * porPagina).forEach((o, i) => {
      const ativo = pagina * porPagina + i === this.cursor;
      const texto = criarTexto(this, x, y0 + i * HUD.fonte.media * 1.6, `${ativo ? '▶ ' : '  '}${o.rotulo}`, HUD.fonte.media, ativo ? CORES_UI.destaque : CORES_UI.texto);
      this.camada.add(texto);
    });
    if (total > 1) {
      this.camada.add(
        criarTexto(this, this.scale.width - x, HUD.margem * 3.2, T.pagina(pagina + 1, total), HUD.fonte.pequena, CORES_UI.apagado).setOrigin(1, 0),
      );
    }
  }

  private fechar(escolha: EscolhaApresentacao | null): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar(escolha);
  }
}
