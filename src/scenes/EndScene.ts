import Phaser from 'phaser';
import { HUD, TRONO_VISUAL } from '../config';
import { TEXTOS } from '../data/dialogos';
import { progressoAtual } from '../systems/ProgressoAtual';
import { estatisticasFinais, formatarDistancia } from '../systems/relatorios';
import { CORES_UI, criarTexto } from '../ui/widgets';
import { CENAS } from './chaves';

const V = TRONO_VISUAL.fim;

/** Final: o Rei é "reduzido", as cinco lições (quatro masmorras e o chefe), as marcas do jogador e os créditos. */
export class EndScene extends Phaser.Scene {
  constructor() {
    super(CENAS.fim);
  }

  create(): void {
    const { width, height } = this.scale;
    const t = TEXTOS.fim;
    const x = width / 2;
    let y = V.tituloY;
    // Avança pelo maior entre o passo pedido e a altura real do texto (que pode quebrar em várias linhas).
    const linha = (texto: string, tamanho: number, cor: string = CORES_UI.texto, passo: number = V.linha) => {
      const t = criarTexto(this, x, y, texto, tamanho, cor)
        .setOrigin(0.5, 0)
        .setWordWrapWidth(width - 2 * HUD.margem * 4)
        .setAlign('center');
      y += Math.max(passo, t.height + V.folga);
    };

    linha(t.titulo, HUD.fonte.titulo, CORES_UI.destaque, V.linha * 2.4);
    linha(t.subtitulo, HUD.fonte.media, CORES_UI.texto, V.linha * 1.4);
    linha(t.licoes, HUD.fonte.grande, CORES_UI.destaque, V.linha * 1.4);
    for (const l of [t.licao1, t.licao2, t.licao3, t.licao4, t.licao5]) linha(l, HUD.fonte.pequena);

    y += V.linha * 0.6;
    linha(t.estatisticas, HUD.fonte.grande, CORES_UI.destaque, V.linha * 1.4);
    const e = estatisticasFinais(progressoAtual.valor);
    const num = (v: number | null) => (v === null ? t.semMarca : v.toLocaleString('pt-BR'));
    linha(t.aberturas(num(e.aberturas)), HUD.fonte.pequena);
    linha(t.comparacoes(num(e.comparacoes)), HUD.fonte.pequena);
    linha(t.voltas(num(e.voltas)), HUD.fonte.pequena);
    linha(t.distancia(e.distancia === null ? t.semMarca : formatarDistancia(e.distancia)), HUD.fonte.pequena);

    y += V.linha * 0.6;
    linha(t.creditos, HUD.fonte.media, CORES_UI.apagado);
    criarTexto(this, x, height - HUD.margem, t.voltar, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);
    this.input.keyboard!.once('keydown-ENTER', () => this.scene.start(CENAS.titulo));
  }
}
