import Phaser from 'phaser';
import { HUD } from '../config';
import { TEXTOS } from '../data/dialogos';
import { SALA_INICIAL } from '../systems/RoomManager';
import { CENAS, type DadosOverlay, type DadosSala } from './chaves';
import { CORES_UI, criarMenu, criarPainel, criarTexto, criarVeu } from '../ui/widgets';

const PAINEL = { largura: 400, altura: 320 } as const;

export interface DadosPausa extends DadosOverlay {
  readonly salaId: string;
}

/** Menu de pausa (Esc) sobre a sala. */
export class PauseScene extends Phaser.Scene {
  constructor() {
    super(CENAS.pausa);
  }

  create(dados: DadosPausa): void {
    const { width, height } = this.scale;
    const { fonte, margem } = HUD;
    const y = (height - PAINEL.altura) / 2;
    criarVeu(this);
    criarPainel(this, (width - PAINEL.largura) / 2, y, PAINEL.largura, PAINEL.altura);
    criarTexto(this, width / 2, y + margem * 1.5, TEXTOS.pausa.titulo, fonte.grande, CORES_UI.destaque).setOrigin(0.5, 0);

    const irPara = (sala: DadosSala) => this.scene.start(CENAS.sala, sala);
    const continuar = () => {
      this.scene.stop();
      this.scene.resume(dados.retorno);
    };

    criarMenu(this, width / 2, y + margem * 6, [
      { rotulo: TEXTOS.pausa.continuar, acao: continuar },
      { rotulo: TEXTOS.pausa.reiniciar, acao: () => irPara({ salaId: dados.salaId }) },
      { rotulo: TEXTOS.pausa.voltarVila, acao: () => irPara({ salaId: SALA_INICIAL }) },
      {
        rotulo: TEXTOS.pausa.controles,
        acao: () => {
          this.scene.pause();
          this.scene.launch(CENAS.controles, { retorno: CENAS.pausa } satisfies DadosOverlay);
        },
      },
    ]);
    this.input.keyboard!.on('keydown-ESC', continuar);
  }
}
