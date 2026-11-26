import Phaser from 'phaser';
import { FONTE, HUD } from '../config';
import { MenuEstado } from './MenuEstado';

export const CORES_UI = {
  texto: '#f4f1de',
  /** Texto sobre fundos claros (pilares do overlay). */
  textoEscuro: '#1a1423',
  destaque: '#f4c430',
  apagado: '#8d86a8',
  painel: 0x14111f,
  borda: 0xf4c430,
  veu: 0x000000,
} as const;

// Opaco: com transparência a sala aparecia por trás dos overlays e confundia a leitura.
const ALFA_PAINEL = 1;
const ALFA_VEU = 0.6;
const ESPESSURA_BORDA = 2;

export function criarTexto(
  cena: Phaser.Scene,
  x: number,
  y: number,
  texto: string,
  tamanho: number = HUD.fonte.media,
  cor: string = CORES_UI.texto,
): Phaser.GameObjects.Text {
  return cena.add.text(x, y, texto, { fontFamily: FONTE, fontSize: `${tamanho}px`, color: cor });
}

/** Retângulo com fundo escuro e borda dourada. */
export function criarPainel(
  cena: Phaser.Scene,
  x: number,
  y: number,
  largura: number,
  altura: number,
): Phaser.GameObjects.Graphics {
  return cena.add
    .graphics()
    .fillStyle(CORES_UI.painel, ALFA_PAINEL)
    .fillRect(x, y, largura, altura)
    .lineStyle(ESPESSURA_BORDA, CORES_UI.borda)
    .strokeRect(x, y, largura, altura);
}

/** Escurece a tela inteira por trás de um overlay. */
export function criarVeu(cena: Phaser.Scene): Phaser.GameObjects.Rectangle {
  const { width, height } = cena.scale;
  return cena.add.rectangle(0, 0, width, height, CORES_UI.veu, ALFA_VEU).setOrigin(0);
}

export interface OpcaoMenu {
  readonly rotulo: string;
  readonly acao: () => void;
}

/**
 * Menu vertical centralizado em `x`, navegável por ↑/↓ (ou W/S) e confirmado com Enter, E ou Espaço.
 * Os listeners são removidos automaticamente quando a cena é encerrada.
 */
export function criarMenu(cena: Phaser.Scene, x: number, y: number, opcoes: readonly OpcaoMenu[]): void {
  const estado = new MenuEstado(opcoes.length);
  const espacamento = HUD.fonte.grande * 2;
  const textos = opcoes.map((op, i) =>
    criarTexto(cena, x, y + i * espacamento, op.rotulo, HUD.fonte.grande).setOrigin(0.5),
  );

  const destacar = () =>
    textos.forEach((t, i) => {
      const ativo = i === estado.indice;
      t.setColor(ativo ? CORES_UI.destaque : CORES_UI.texto);
      t.setText(ativo ? `> ${opcoes[i].rotulo} <` : opcoes[i].rotulo);
    });
  destacar();

  const teclado = cena.input.keyboard!;
  const mover = (delta: number) => () => {
    estado.mover(delta);
    destacar();
  };
  const confirmar = () => opcoes[estado.indice].acao();

  for (const tecla of ['UP', 'W']) teclado.on(`keydown-${tecla}`, mover(-1));
  for (const tecla of ['DOWN', 'S']) teclado.on(`keydown-${tecla}`, mover(1));
  for (const tecla of ['ENTER', 'E', 'SPACE']) teclado.on(`keydown-${tecla}`, confirmar);
}

/** Texto clicável com borda (ex.: [Seguir a Bússola]); destaca ao passar o mouse. */
export function criarBotao(
  cena: Phaser.Scene,
  x: number,
  y: number,
  rotulo: string,
  acao: () => void,
): Phaser.GameObjects.Text {
  const botao = criarTexto(cena, x, y, rotulo, HUD.fonte.media, CORES_UI.destaque)
    .setOrigin(0.5)
    .setPadding(10, 6, 10, 6)
    .setBackgroundColor('#2a2438')
    .setInteractive({ useHandCursor: true });
  botao.on('pointerover', () => botao.setColor(CORES_UI.texto));
  botao.on('pointerout', () => botao.setColor(CORES_UI.destaque));
  botao.on('pointerdown', acao);
  return botao;
}
