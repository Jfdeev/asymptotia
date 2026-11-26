import Phaser from 'phaser';
import { HUD, MASMORRA_4, MERCADO_VISUAL, PILARES_VISUAL } from '../config';
import { letraDoPilar, TEXTOS } from '../data/dialogos';
import { type Item, passoGulosoMochila, pesoTotal, valorTotal } from '../logic/guloso';
import { formatarValor } from '../systems/relatorios';
import { CORES_UI, criarBotao, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';
import type { DesfechoMercado } from './PuzzleOverlayBalcao';

export interface DadosMochila extends DadosOverlay {
  readonly itens: readonly Item[];
  readonly capacidade: number;
  readonly fracionaria: boolean;
  /** Quantidades já colocadas (unidades de peso por item). */
  readonly quantidades: readonly number[];
  readonly bussola: boolean;
  /** Modo Apresentação: põe estas quantidades item a item e confirma. */
  readonly automatico?: { readonly quantidades: readonly number[]; readonly atrasoMs: number };
  readonly aoFechar: (quantidades: readonly number[], desfecho: DesfechoMercado) => void;
}

const V = MERCADO_VISUAL;
const M = MERCADO_VISUAL.mochila;
const T = TEXTOS.mercado;

/**
 * Mochila: 0/1 (E põe ou tira o item inteiro) ou fracionária (→/E despeja, ← devolve, em passos).
 * Nunca deixa passar da capacidade. A Bússola segue a ordem valor/peso, passo a passo.
 */
export class PuzzleOverlayMochila extends Phaser.Scene {
  private dados!: DadosMochila;
  private q: number[] = [];
  private cursor = 0;
  private animando = false;
  private camada!: Phaser.GameObjects.Container;

  constructor() {
    super(CENAS.mochila);
  }

  init(dados: DadosMochila): void {
    this.dados = dados;
    this.q = [...dados.quantidades];
    this.cursor = 0;
    this.animando = false;
  }

  create(): void {
    const { width, height } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    criarVeu(this);
    criarPainel(this, margem / 2, margem / 2, width - margem, height - margem);
    criarTexto(this, margem, margem, T.tituloMochila, HUD.fonte.grande, CORES_UI.destaque);
    const ajuda = this.dados.fracionaria ? T.ajudaMochilaFracionaria : T.ajudaMochila01;
    criarTexto(this, width / 2, height - margem, ajuda, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);
    if (this.dados.bussola) criarBotao(this, width / 2, V.botaoY + M.linhaItem, T.bussola, () => this.seguirBussola());
    this.camada = this.add.container();

    const teclado = this.input.keyboard!;
    const ligar = (teclas: readonly string[], acao: () => void) => {
      for (const t of teclas) teclado.on(`keydown-${t}`, () => !this.animando && acao());
    };
    ligar(['UP', 'W'], () => this.mover(-1));
    ligar(['DOWN', 'S'], () => this.mover(1));
    ligar(['E', 'SPACE'], () => this.usar(this.cursor));
    if (this.dados.fracionaria) {
      ligar(['RIGHT', 'D'], () => this.ajustar(this.cursor, MASMORRA_4.passoFracionario));
      ligar(['LEFT', 'A'], () => this.ajustar(this.cursor, -MASMORRA_4.passoFracionario));
    }
    ligar(['C'], () => this.fechar('confirmar'));
    ligar(['B'], () => this.seguirBussola());
    ligar(['ESC'], () => this.fechar('sair'));
    this.desenhar();
    if (this.dados.automatico) this.reproduzir(this.dados.automatico.quantidades, this.dados.automatico.atrasoMs);
  }

  /** Modo Apresentação: um item por passo, com a entrada bloqueada, e confirma no fim. */
  private reproduzir(quantidades: readonly number[], atrasoMs: number): void {
    this.animando = true;
    this.q = this.dados.itens.map(() => 0);
    const itens = quantidades.map((q, i) => ({ q, i })).filter((x) => x.q > 0);
    let k = 0;
    const passo = () => {
      if (k >= itens.length) {
        this.time.delayedCall(atrasoMs, () => this.fechar('confirmar'));
        return;
      }
      const { q, i } = itens[k++];
      this.cursor = i;
      this.q[i] = q;
      this.desenhar();
      this.time.delayedCall(atrasoMs, passo);
    };
    passo();
  }

  private mover(delta: number): void {
    this.cursor = Phaser.Math.Clamp(this.cursor + delta, 0, this.dados.itens.length - 1);
    this.desenhar();
  }

  /** E: na 0/1 põe ou tira o item inteiro (se couber); na fracionária, despeja mais um passo. */
  private usar(i: number): void {
    if (this.dados.fracionaria) {
      this.ajustar(i, MASMORRA_4.passoFracionario);
      return;
    }
    const { peso } = this.dados.itens[i];
    if (this.q[i] > 0) this.q[i] = 0;
    else if (pesoTotal(this.q) + peso <= this.dados.capacidade) this.q[i] = peso;
    this.desenhar();
  }

  /** Fracionária: despeja ou devolve, limitado ao item e ao espaço livre. */
  private ajustar(i: number, delta: number): void {
    const livre = this.dados.capacidade - pesoTotal(this.q);
    const novo = Phaser.Math.Clamp(this.q[i] + Math.min(delta, livre), 0, this.dados.itens[i].peso);
    this.q[i] = novo;
    this.desenhar();
  }

  private seguirBussola(): void {
    if (!this.dados.bussola || this.animando) return;
    this.animando = true;
    const passo = () => {
      const { itens, capacidade, fracionaria } = this.dados;
      const p = passoGulosoMochila(itens, this.q, capacidade, fracionaria);
      if (p === null) {
        this.animando = false;
        return;
      }
      this.cursor = p.indice;
      this.q[p.indice] = p.quantidade;
      this.desenhar();
      this.time.delayedCall(V.passoBussola, passo);
    };
    passo();
  }

  private desenhar(): void {
    this.camada.removeAll(true);
    const { width } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    const { itens, capacidade } = this.dados;
    const peso = pesoTotal(this.q);
    const status = `${T.capacidade(peso, capacidade)}     ${T.valor(formatarValor(valorTotal(itens, this.q)))}`;
    this.camada.add(criarTexto(this, margem, V.linhaStatusY, status, HUD.fonte.media));

    const g = this.add.graphics();
    this.camada.add(g);
    g.fillStyle(M.corVazio).fillRect(margem, M.barraY, M.barraLargura, M.barraAltura);
    g.fillStyle(M.corCheio).fillRect(margem, M.barraY, (M.barraLargura * peso) / capacidade, M.barraAltura);

    // Uma coluna por campo, em x fixo: o "▶" do cursor não desalinha a tabela.
    const yCabecalho = M.itensY - HUD.fonte.media * 1.6;
    T.colunasItens.forEach((titulo, c) =>
      this.camada.add(criarTexto(this, margem + M.xColunas[c], yCabecalho, titulo, HUD.fonte.pequena, CORES_UI.apagado)),
    );
    itens.forEach((item, i) => {
      const y = M.itensY + i * M.linhaItem;
      const ativo = i === this.cursor;
      const cor = ativo ? CORES_UI.destaque : CORES_UI.texto;
      const razao = (item.valor / item.peso).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
      if (ativo) this.camada.add(criarTexto(this, margem, y, '▶', HUD.fonte.media, cor));
      [letraDoPilar(i), String(item.peso), String(item.valor), razao].forEach((campo, c) =>
        this.camada.add(criarTexto(this, margem + M.xColunas[c], y, campo, HUD.fonte.media, cor)),
      );
      g.fillStyle(M.corVazio).fillRect(M.xBarraItem, y, M.larguraBarraItem, HUD.fonte.media);
      g.fillStyle(M.corCheio).fillRect(M.xBarraItem, y, (M.larguraBarraItem * this.q[i]) / item.peso, HUD.fonte.media);
      this.camada.add(
        criarTexto(this, M.xBarraItem + M.larguraBarraItem + 12, y, `${this.q[i]}/${item.peso}`, HUD.fonte.media),
      );
      const zona = this.add
        .zone(margem, y, width - 2 * margem, HUD.fonte.media)
        .setOrigin(0)
        .setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => {
        if (this.animando) return;
        this.cursor = i;
        this.usar(i);
      });
      this.camada.add(zona);
    });
  }

  private fechar(desfecho: DesfechoMercado): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar(this.q, desfecho);
  }
}
