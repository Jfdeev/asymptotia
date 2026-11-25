import Phaser from 'phaser';
import { GRIMORIO, HUD } from '../config';
import { TEXTOS } from '../data/dialogos';
import { ORDEM_BESTIARIO } from '../systems/progresso';
import { progressoAtual } from '../systems/ProgressoAtual';
import type { DadosRelatorio } from '../systems/relatorios';
import { desenharGrafico } from '../ui/Chart';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

export type DadosGrimorio = DadosOverlay &
  (
    | { readonly modo: 'relatorio'; readonly relatorio: DadosRelatorio; readonly aoFechar?: () => void }
    | { readonly modo: 'indice' }
  );

const LAYOUT = {
  margem: 24,
  /** Início do conteúdo abaixo do cabeçalho. */
  conteudoY: 112,
  larguraColunaTexto: 400,
  espacoLinha: 1.6,
} as const;

/** Grimório: Relatório ao concluir uma sala e Índice (tecla G). */
export class GrimorioScene extends Phaser.Scene {
  private dados!: DadosGrimorio;

  constructor() {
    super(CENAS.grimorio);
  }

  init(dados: DadosGrimorio): void {
    this.dados = dados;
  }

  create(): void {
    const { width, height } = this.scale;
    const x0 = (width - GRIMORIO.largura) / 2;
    const y0 = (height - GRIMORIO.altura) / 2;
    criarVeu(this);
    criarPainel(this, x0, y0, GRIMORIO.largura, GRIMORIO.altura);

    const subtitulo = this.dados.modo === 'relatorio' ? TEXTOS.grimorio.relatorio : TEXTOS.grimorio.indice;
    criarTexto(this, x0 + LAYOUT.margem, y0 + LAYOUT.margem, `${TEXTOS.grimorio.titulo} — ${subtitulo}`, HUD.fonte.grande, CORES_UI.destaque);
    criarTexto(this, x0 + GRIMORIO.largura - LAYOUT.margem, y0 + GRIMORIO.altura - LAYOUT.margem, TEXTOS.grimorio.fechar, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(1, 1);

    if (this.dados.modo === 'relatorio') {
      this.desenharRelatorio(x0, y0, this.dados.relatorio);
    } else {
      this.desenharIndice(x0, y0);
    }

    for (const tecla of ['G', 'ESC', 'ENTER', 'E', 'SPACE']) {
      this.input.keyboard!.on(`keydown-${tecla}`, () => this.fechar());
    }
  }

  private desenharRelatorio(x0: number, y0: number, r: DadosRelatorio): void {
    const x = x0 + LAYOUT.margem;
    const { fonte } = HUD;
    criarTexto(this, x, y0 + LAYOUT.margem + fonte.grande * 1.5, r.titulo, fonte.media);
    criarTexto(this, x, y0 + LAYOUT.margem + fonte.grande * 1.5 + fonte.media * 1.4, r.conceito, fonte.pequena, CORES_UI.apagado);

    let y = y0 + LAYOUT.conteudoY;
    r.linhas.forEach((linha, i) => {
      const cor = i === 0 ? CORES_UI.destaque : CORES_UI.texto;
      criarTexto(this, x, y, linha.rotulo, fonte.pequena, cor);
      const numero = typeof linha.valor === 'number' ? linha.valor.toLocaleString('pt-BR') : linha.valor;
      const valor = linha.classe ? `${numero}  ${linha.classe}` : numero;
      criarTexto(this, x + LAYOUT.larguraColunaTexto, y, valor, fonte.pequena, cor).setOrigin(1, 0);
      y += fonte.pequena * LAYOUT.espacoLinha;
    });

    criarTexto(this, x, y + fonte.pequena, r.explicacao, fonte.pequena).setWordWrapWidth(LAYOUT.larguraColunaTexto);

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
      criarTexto(this, x, y, TEXTOS.grimorio.nenhumaSala, fonte.pequena, CORES_UI.apagado);
    }
    for (const id of p.salasConcluidas) {
      criarTexto(this, x, y, TEXTOS.salas[id] ?? id, fonte.pequena);
      const marca = p.melhores[id];
      if (marca !== undefined) {
        criarTexto(this, x + LAYOUT.larguraColunaTexto, y, TEXTOS.grimorio.melhorMarca(marca), fonte.pequena, CORES_UI.destaque).setOrigin(1, 0);
      }
      y += passo;
    }

    const xb = x0 + GRIMORIO.largura - LAYOUT.margem - GRIMORIO.grafico.largura;
    let yb = y0 + LAYOUT.conteudoY - passo * 1.5;
    criarTexto(this, xb, yb, TEXTOS.grimorio.bestiario, fonte.media, CORES_UI.destaque);
    yb += passo * 1.5;
    for (const classe of ORDEM_BESTIARIO) {
      const liberada = p.bestiario.includes(classe);
      criarTexto(this, xb, yb, liberada ? TEXTOS.bestiario[classe] : TEXTOS.grimorio.bloqueado, fonte.media, liberada ? CORES_UI.texto : CORES_UI.apagado);
      yb += passo * 1.3;
    }
  }

  private fechar(): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    if (this.dados.modo === 'relatorio') this.dados.aoFechar?.();
  }
}
