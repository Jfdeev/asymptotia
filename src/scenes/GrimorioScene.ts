import Phaser from 'phaser';
import { GRIMORIO, HUD } from '../config';
import { TECNICAS, type TecnicaId, TEXTOS } from '../data/dialogos';
import { ORDEM_BESTIARIO } from '../systems/progresso';
import { progressoAtual } from '../systems/ProgressoAtual';
import type { DadosRelatorio } from '../systems/relatorios';
import { tecnicasLiberadas } from '../systems/tecnicas';
import { desenharGrafico } from '../ui/Chart';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

export type DadosGrimorio = DadosOverlay &
  (
    | { readonly modo: 'relatorio'; readonly relatorio: DadosRelatorio; readonly aoFechar?: () => void }
    | { readonly modo: 'indice' }
    /** Abre direto nas técnicas; `foco` é a técnica selecionada (a da sala, pela tecla H). */
    | { readonly modo: 'tecnicas'; readonly foco?: TecnicaId }
  );

type Pagina = 'indice' | 'tecnicas';

const LAYOUT = {
  margem: 24,
  /** Início do conteúdo abaixo do cabeçalho. */
  conteudoY: 112,
  larguraColunaTexto: 400,
  espacoLinha: 1.6,
  /** Técnicas: lista à esquerda, passo a passo à direita. */
  larguraLista: 250,
  espacoPassos: 8,
} as const;

/** Grimório: Relatório ao concluir uma sala; Índice e Técnicas (G, ou H direto na técnica da sala). */
export class GrimorioScene extends Phaser.Scene {
  private dados!: DadosGrimorio;
  private pagina: Pagina = 'indice';
  private tecnicas: TecnicaId[] = [];
  private cursor = 0;
  private camada!: Phaser.GameObjects.Container;

  constructor() {
    super(CENAS.grimorio);
  }

  init(dados: DadosGrimorio): void {
    this.dados = dados;
    this.pagina = dados.modo === 'tecnicas' ? 'tecnicas' : 'indice';
    this.tecnicas = tecnicasLiberadas(progressoAtual.valor);
    const foco = dados.modo === 'tecnicas' && dados.foco ? this.tecnicas.indexOf(dados.foco) : -1;
    this.cursor = Math.max(0, foco);
  }

  create(): void {
    const { width, height } = this.scale;
    const x0 = (width - GRIMORIO.largura) / 2;
    const y0 = (height - GRIMORIO.altura) / 2;
    criarVeu(this);
    criarPainel(this, x0, y0, GRIMORIO.largura, GRIMORIO.altura);
    this.camada = this.add.container();

    const teclado = this.input.keyboard!;
    if (this.dados.modo === 'relatorio') {
      for (const tecla of ['G', 'H', 'ESC', 'ENTER', 'E', 'SPACE']) teclado.on(`keydown-${tecla}`, () => this.fechar());
    } else {
      for (const tecla of ['G', 'H', 'ESC']) teclado.on(`keydown-${tecla}`, () => this.fechar());
      const virar = () => {
        this.pagina = this.pagina === 'indice' ? 'tecnicas' : 'indice';
        this.desenhar(x0, y0);
      };
      teclado.on('keydown-LEFT', virar);
      teclado.on('keydown-RIGHT', virar);
      const mover = (delta: number) => () => {
        if (this.pagina !== 'tecnicas' || this.tecnicas.length === 0) return;
        this.cursor = Phaser.Math.Clamp(this.cursor + delta, 0, this.tecnicas.length - 1);
        this.desenhar(x0, y0);
      };
      teclado.on('keydown-UP', mover(-1));
      teclado.on('keydown-DOWN', mover(1));
    }
    this.desenhar(x0, y0);
  }

  private desenhar(x0: number, y0: number): void {
    this.camada.removeAll(true);
    const { modo } = this.dados;
    const subtitulo =
      modo === 'relatorio' ? TEXTOS.grimorio.relatorio : this.pagina === 'indice' ? TEXTOS.grimorio.indice : TEXTOS.grimorio.tecnicas;
    this.texto(x0 + LAYOUT.margem, y0 + LAYOUT.margem, `${TEXTOS.grimorio.titulo} — ${subtitulo}`, HUD.fonte.grande, CORES_UI.destaque);
    const ajuda = modo === 'relatorio' ? TEXTOS.grimorio.fechar : TEXTOS.grimorio.ajudaPaginas;
    this.texto(x0 + GRIMORIO.largura - LAYOUT.margem, y0 + GRIMORIO.altura - LAYOUT.margem, ajuda, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(1, 1);

    if (modo === 'relatorio') this.desenharRelatorio(x0, y0, this.dados.relatorio);
    else if (this.pagina === 'indice') this.desenharIndice(x0, y0);
    else this.desenharTecnicas(x0, y0);
  }

  private desenharRelatorio(x0: number, y0: number, r: DadosRelatorio): void {
    const x = x0 + LAYOUT.margem;
    const { fonte } = HUD;
    this.texto(x, y0 + LAYOUT.margem + fonte.grande * 1.5, r.titulo, fonte.media);
    this.texto(x, y0 + LAYOUT.margem + fonte.grande * 1.5 + fonte.media * 1.4, r.conceito, fonte.pequena, CORES_UI.apagado);

    let y = y0 + LAYOUT.conteudoY;
    r.linhas.forEach((linha, i) => {
      const cor = i === 0 ? CORES_UI.destaque : CORES_UI.texto;
      this.texto(x, y, linha.rotulo, fonte.pequena, cor);
      const numero = typeof linha.valor === 'number' ? linha.valor.toLocaleString('pt-BR') : linha.valor;
      const valor = linha.classe ? `${numero}  ${linha.classe}` : numero;
      this.texto(x + LAYOUT.larguraColunaTexto, y, valor, fonte.pequena, cor).setOrigin(1, 0);
      y += fonte.pequena * LAYOUT.espacoLinha;
    });

    this.texto(x, y + fonte.pequena, r.explicacao, fonte.pequena).setWordWrapWidth(LAYOUT.larguraColunaTexto);

    const gx = x0 + GRIMORIO.largura - LAYOUT.margem - GRIMORIO.grafico.largura;
    desenharGrafico(this, gx, y0 + LAYOUT.conteudoY, GRIMORIO.grafico.largura, GRIMORIO.grafico.altura, r.grafico);
  }

  private desenharIndice(x0: number, y0: number): void {
    const p = progressoAtual.valor;
    const { fonte } = HUD;
    const passo = fonte.pequena * LAYOUT.espacoLinha;

    let y = y0 + LAYOUT.conteudoY;
    const x = x0 + LAYOUT.margem;
    if (p.salasConcluidas.length === 0) {
      this.texto(x, y, TEXTOS.grimorio.nenhumaSala, fonte.pequena, CORES_UI.apagado);
    }
    for (const id of p.salasConcluidas) {
      this.texto(x, y, TEXTOS.salas[id] ?? id, fonte.pequena);
      const marca = p.melhores[id];
      if (marca !== undefined) {
        this.texto(x + LAYOUT.larguraColunaTexto, y, TEXTOS.grimorio.melhorMarca(marca), fonte.pequena, CORES_UI.destaque).setOrigin(1, 0);
      }
      y += passo;
    }

    const xb = x0 + GRIMORIO.largura - LAYOUT.margem - GRIMORIO.grafico.largura;
    let yb = y0 + LAYOUT.conteudoY - passo * 1.5;
    this.texto(xb, yb, TEXTOS.grimorio.bestiario, fonte.media, CORES_UI.destaque);
    yb += passo * 1.5;
    for (const classe of ORDEM_BESTIARIO) {
      const liberada = p.bestiario.includes(classe);
      this.texto(xb, yb, liberada ? TEXTOS.bestiario[classe] : TEXTOS.grimorio.bloqueado, fonte.media, liberada ? CORES_UI.texto : CORES_UI.apagado);
      yb += passo * 1.3;
    }
  }

  /** Lista das técnicas liberadas à esquerda; à direita, quando usar e o passo a passo da escolhida. */
  private desenharTecnicas(x0: number, y0: number): void {
    const { fonte } = HUD;
    const x = x0 + LAYOUT.margem;
    const y = y0 + LAYOUT.conteudoY - fonte.media * 2;
    if (this.tecnicas.length === 0) {
      this.texto(x, y, TEXTOS.grimorio.nenhumaTecnica, fonte.pequena, CORES_UI.apagado).setWordWrapWidth(GRIMORIO.largura - 2 * LAYOUT.margem);
      return;
    }
    // Cada título avança pela altura real: títulos longos quebram em duas linhas.
    let yl = y;
    this.tecnicas.forEach((id, i) => {
      const ativo = i === this.cursor;
      const t = this.texto(x, yl, `${ativo ? '▶ ' : '  '}${TECNICAS[id].titulo}`, fonte.pequena, ativo ? CORES_UI.destaque : CORES_UI.texto)
        .setWordWrapWidth(LAYOUT.larguraLista);
      yl += t.height + LAYOUT.espacoPassos;
    });

    const t = TECNICAS[this.tecnicas[this.cursor]];
    const xd = x + LAYOUT.larguraLista + LAYOUT.margem;
    const largura = x0 + GRIMORIO.largura - LAYOUT.margem - xd;
    let yd = y;
    const bloco = (conteudo: string, tamanho: number, cor: string = CORES_UI.texto) => {
      const txt = this.texto(xd, yd, conteudo, tamanho, cor).setWordWrapWidth(largura);
      yd += txt.height + LAYOUT.espacoPassos;
    };
    bloco(t.titulo, fonte.media, CORES_UI.destaque);
    bloco(`${TEXTOS.grimorio.quando}: ${t.quando}`, fonte.pequena, CORES_UI.apagado);
    t.passos.forEach((passo, i) => bloco(`${i + 1}. ${passo}`, fonte.pequena));
  }

  private texto(x: number, y: number, conteudo: string, tamanho: number, cor: string = CORES_UI.texto): Phaser.GameObjects.Text {
    const t = criarTexto(this, x, y, conteudo, tamanho, cor);
    this.camada.add(t);
    return t;
  }

  private fechar(): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    if (this.dados.modo === 'relatorio') this.dados.aoFechar?.();
  }
}
