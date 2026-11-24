import Phaser from 'phaser';
import { HUD, PILARES_VISUAL } from '../config';
import { letraDoPilar, TEXTOS } from '../data/dialogos';
import { type Fileira, type Pilar, provaImpossivel } from '../logic/ordenacao';
import type { ResourceMeter } from '../systems/ResourceMeter';
import { layoutFileira } from '../ui/layoutPilares';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

export type ModoAltar = 'balanca' | 'fusao';

/** Como o overlay terminou; a sala decide o que fazer (concluir, falhar, avisar). */
export type DesfechoAltar = 'sair' | 'confirmar' | 'semEnergia';

export interface DadosPilares extends DadosOverlay {
  readonly modo: ModoAltar;
  readonly fileira: Fileira;
  readonly energia: ResourceMeter;
  readonly exigeProva: boolean;
  /** A energia mudou (atualizar a HUD). */
  readonly aoGastar: () => void;
  /** Chamado depois que o overlay fecha e a sala é retomada. */
  readonly aoFechar: (desfecho: DesfechoAltar) => void;
}

const V = PILARES_VISUAL.overlay;
const T = TEXTOS.balanca;

/**
 * Overlay dos altares do Templo dos Pilares.
 * - Balança: cursor sobre a fileira; marcar dois pilares os compara (1 de energia); T troca vizinhos (grátis).
 * - Fusão: escolhe a fronteira entre dois segmentos e faz o `merge` à mão, comparando as frentes.
 * Toda regra está em Fileira (src/logic/ordenacao.ts); aqui só se desenha e se repassa o teclado.
 */
export class PuzzleOverlayPilares extends Phaser.Scene {
  private dados!: DadosPilares;
  private cursor = 0;
  private marcado: number | null = null;
  private mensagem = '';
  private historico: string[] = [];
  private camada!: Phaser.GameObjects.Container;

  constructor() {
    super(CENAS.pilares);
  }

  init(dados: DadosPilares): void {
    this.dados = dados;
    this.cursor = 0;
    this.marcado = null;
    this.mensagem = '';
    this.historico = [];
  }

  create(): void {
    const { width, height } = this.scale;
    criarVeu(this);
    criarPainel(this, V.margem / 2, V.margem / 2, width - V.margem, height - V.margem);
    this.camada = this.add.container();
    if (this.dados.modo === 'fusao' && this.dados.fileira.segmentos.length < 2) {
      this.mensagem = T.semSegmentos;
    }

    const teclado = this.input.keyboard!;
    const ligar = (teclas: readonly string[], acao: () => void) => {
      for (const t of teclas) teclado.on(`keydown-${t}`, acao);
    };
    ligar(['LEFT', 'A'], () => this.aoDirecao(-1));
    ligar(['RIGHT', 'D'], () => this.aoDirecao(1));
    ligar(['E', 'SPACE'], () => this.aoAcao());
    ligar(['C'], () => this.aoComparar());
    ligar(['T'], () => this.aoTrocar());
    ligar(['ESC'], () => this.aoSair());
    this.desenhar();
  }

  // ------------------------------------------------------------------ teclado

  private get emFusao(): boolean {
    return this.dados.fileira.fusaoAtual !== null;
  }

  private aoDirecao(delta: number): void {
    const f = this.dados.fileira;
    if (this.emFusao) {
      f.escolher(delta < 0 ? 'esquerda' : 'direita');
      this.mensagem = '';
      // A fusão terminou: há um segmento a menos, o cursor pode ter ficado além da última fronteira.
      if (!this.emFusao) this.cursor = Math.min(this.cursor, Math.max(0, f.segmentos.length - 2));
    } else {
      const maximo = this.dados.modo === 'balanca' ? f.n - 1 : Math.max(0, f.segmentos.length - 2);
      this.cursor = Phaser.Math.Clamp(this.cursor + delta, 0, maximo);
    }
    this.desenhar();
  }

  private aoAcao(): void {
    const f = this.dados.fileira;
    if (this.dados.modo === 'fusao') {
      if (!this.emFusao && f.segmentos.length >= 2) {
        f.iniciarFusao(this.cursor);
        this.mensagem = '';
      }
    } else if (this.marcado === null || this.marcado === this.cursor) {
      this.marcado = this.marcado === null ? this.cursor : null;
      this.mensagem = this.marcado === null ? '' : T.marcado(letraDoPilar(f.ordem[this.cursor].id));
    } else {
      const [i, j] = [this.marcado, this.cursor];
      this.marcado = null;
      if (!this.gastarEnergia()) return;
      const pesado = f.comparar(i, j);
      const leve = pesado === i ? j : i;
      this.mensagem = this.anotar(f.ordem[pesado], f.ordem[leve]);
      if (this.semSaidaNaProva()) return;
    }
    this.desenhar();
  }

  /** Na Fusão, compara as frentes dos dois segmentos. Na Balança, confirma a ordenação. */
  private aoComparar(): void {
    const f = this.dados.fileira;
    if (this.dados.modo === 'balanca') {
      this.encerrar('confirmar');
      return;
    }
    const fusao = f.fusaoAtual;
    if (!fusao) return;
    const [a, b] = [fusao.esquerda[0], fusao.direita[0]];
    if (!this.gastarEnergia()) return;
    const lado = f.compararFrentes();
    const [leve, pesado] = lado === 'esquerda' ? [a, b] : [b, a];
    this.anotar(pesado, leve);
    this.mensagem = T.frenteMaisLeve(letraDoPilar(leve.id));
    if (this.semSaidaNaProva()) return;
    this.desenhar();
  }

  private aoTrocar(): void {
    const f = this.dados.fileira;
    if (this.dados.modo !== 'balanca' || this.cursor + 1 >= f.n) return;
    if (f.segmentoDe(this.cursor) !== f.segmentoDe(this.cursor + 1)) {
      this.mensagem = T.trocaProibida;
    } else {
      f.trocar(this.cursor);
      this.marcado = null;
      this.mensagem = '';
    }
    this.desenhar();
  }

  /** Não dá para sair no meio de uma fusão: o segmento ficaria pela metade. */
  private aoSair(): void {
    if (!this.emFusao) this.encerrar('sair');
  }

  /** Gasta 1 de energia; sem energia, o overlay fecha e a sala falha. */
  private gastarEnergia(): boolean {
    if (!this.dados.energia.consumir()) {
      this.encerrar('semEnergia');
      return false;
    }
    this.dados.aoGastar();
    return true;
  }

  /** Sala Serena: sem energia e sem a prova completa, não há mais como confirmar. */
  private semSaidaNaProva(): boolean {
    const { exigeProva, energia, fileira } = this.dados;
    if (provaImpossivel(fileira, exigeProva, energia.vazio)) {
      this.encerrar('semEnergia');
      return true;
    }
    return false;
  }

  /** Guarda a comparação no histórico e a devolve como texto ("C > A"). */
  private anotar(pesado: Pilar, leve: Pilar): string {
    const texto = T.comparacao(letraDoPilar(pesado.id), letraDoPilar(leve.id));
    this.historico.push(texto);
    return texto;
  }

  private encerrar(desfecho: DesfechoAltar): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar(desfecho);
  }

  // ------------------------------------------------------------------ desenho

  private desenhar(): void {
    this.camada.removeAll(true);
    const { width, height } = this.scale;
    const { modo, energia, fileira } = this.dados;
    const x0 = V.margem;
    const largura = width - 2 * V.margem;

    this.texto(x0, V.margem, modo === 'balanca' ? T.tituloBalanca : T.tituloFusao, HUD.fonte.grande, CORES_UI.destaque);
    this.texto(x0 + largura, V.margem, T.energia(energia.atual, energia.maximo), HUD.fonte.media, CORES_UI.destaque)
      .setOrigin(1, 0);

    const fusao = fileira.fusaoAtual;
    let yTexto: number;
    if (fusao) {
      yTexto = this.desenharFusao(x0, largura, fusao.esquerda, fusao.direita, fusao.resultado);
    } else {
      yTexto = this.desenharFileira(x0, largura);
    }

    this.texto(x0, yTexto, this.mensagem, HUD.fonte.media);
    this.texto(x0, yTexto + HUD.fonte.media * 2, `${T.historico}: ${this.historico.slice(-V.historicoVisivel).join('  ·  ')}`, HUD.fonte.pequena, CORES_UI.apagado)
      .setWordWrapWidth(largura);

    const ajuda = modo === 'balanca' ? T.ajudaBalanca : fusao ? T.ajudaFusao : T.ajudaEscolhaFusao;
    this.texto(width / 2, height - V.margem, ajuda, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);
  }

  /** Fileira inteira com segmentos, cursor e pilar marcado. Devolve o y livre abaixo dela. */
  private desenharFileira(x0: number, largura: number): number {
    const { fileira, modo } = this.dados;
    const segmentos = fileira.segmentos;
    const layout = layoutFileira(x0, largura, segmentos.map((s) => s.fim - s.inicio), V);
    const y = V.linhaPilaresY;
    const g = this.add.graphics();
    this.camada.add(g);

    fileira.ordem.forEach((p, i) => {
      const destaque = modo === 'balanca' && i === this.marcado;
      this.pilar(g, layout.xs[i], y, layout.largura, p, destaque);
    });

    segmentos.forEach((s, k) => {
      const escolhido = modo === 'fusao' && (k === this.cursor || k === this.cursor + 1) && segmentos.length >= 2;
      const esquerda = layout.xs[s.inicio];
      const direita = layout.xs[s.fim - 1] + layout.largura;
      g.fillStyle(escolhido ? V.corSegmentoEscolhido : V.corPlataforma).fillRect(
        esquerda,
        y + V.alturaPilar + V.alturaPlataforma,
        direita - esquerda,
        V.alturaPlataforma,
      );
    });

    const yCursor = y + V.alturaPilar + V.alturaPlataforma * 3;
    if (modo === 'balanca') {
      this.texto(layout.xs[this.cursor] + layout.largura / 2, yCursor, '▲', HUD.fonte.grande, CORES_UI.destaque).setOrigin(0.5, 0);
    } else if (segmentos.length >= 2) {
      const fronteira = segmentos[this.cursor + 1].inicio;
      const x = (layout.xs[fronteira - 1] + layout.largura + layout.xs[fronteira]) / 2;
      this.texto(x, yCursor, '▲', HUD.fonte.grande, CORES_UI.destaque).setOrigin(0.5, 0);
    }
    return yCursor + HUD.fonte.grande * 2;
  }

  /** Três fileiras: o que resta da esquerda, o que resta da direita e o resultado já fundido. */
  private desenharFusao(
    x0: number,
    largura: number,
    esquerda: readonly Pilar[],
    direita: readonly Pilar[],
    resultado: readonly Pilar[],
  ): number {
    const g = this.add.graphics();
    this.camada.add(g);
    const linhas: [string, readonly Pilar[], boolean][] = [
      [T.esquerda, esquerda, true],
      [T.direita, direita, true],
      [T.resultado, resultado, false],
    ];
    const altura = V.alturaPilar / 2;
    const xPilares = x0 + V.larguraRotuloFusao;
    const larguraPilares = largura - V.larguraRotuloFusao;
    linhas.forEach(([rotulo, pilares, frenteDestacada], k) => {
      const y = V.linhasFusaoY[k];
      this.texto(x0, y + altura / 2, rotulo, HUD.fonte.media).setOrigin(0, 0.5);
      if (pilares.length === 0) return;
      const layout = layoutFileira(xPilares, larguraPilares, [pilares.length], V);
      pilares.forEach((p, i) => this.pilar(g, layout.xs[i], y, layout.largura, p, frenteDestacada && i === 0, altura));
    });
    return V.linhasFusaoY[2] + altura + HUD.fonte.grande;
  }

  private pilar(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    largura: number,
    p: Pilar,
    destaque: boolean,
    altura: number = V.alturaPilar,
  ): void {
    g.fillStyle(destaque ? V.corPilarMarcado : V.corPilar).fillRect(x, y, largura, altura);
    this.texto(x + largura / 2, y + altura / 2, letraDoPilar(p.id), HUD.fonte.grande, CORES_UI.textoEscuro).setOrigin(0.5);
  }

  private texto(x: number, y: number, conteudo: string, tamanho: number, cor: string = CORES_UI.texto): Phaser.GameObjects.Text {
    const t = criarTexto(this, x, y, conteudo, tamanho, cor);
    this.camada.add(t);
    return t;
  }
}
