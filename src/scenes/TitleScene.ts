import Phaser from 'phaser';
import { HUD } from '../config';
import { TEXTOS } from '../data/dialogos';
import { progressoAtual } from '../systems/ProgressoAtual';
import { existeSala, SALA_INICIAL } from '../systems/RoomManager';
import { saveSystem } from '../systems/SaveSystem';
import { CENAS, type DadosOverlay, type DadosSala } from './chaves';
import { CORES_UI, criarMenu, criarTexto, type OpcaoMenu } from '../ui/widgets';

/** Proporções verticais do layout do título. */
const LAYOUT = { titulo: 0.25, subtitulo: 0.36, menu: 0.55 } as const;

export class TitleScene extends Phaser.Scene {
  constructor() {
    super(CENAS.titulo);
  }

  create(): void {
    const { width, height } = this.scale;
    const { fonte, margem } = HUD;
    criarTexto(this, width / 2, height * LAYOUT.titulo, TEXTOS.titulo.nome, fonte.titulo, CORES_UI.destaque).setOrigin(0.5);
    criarTexto(this, width / 2, height * LAYOUT.subtitulo, TEXTOS.titulo.subtitulo, fonte.grande).setOrigin(0.5);
    criarTexto(this, width / 2, height - margem, TEXTOS.titulo.instrucaoMenu, fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);

    const save = saveSystem.carregar();
    const opcoes: OpcaoMenu[] = [];
    if (save && existeSala(save.salaAtual)) {
      opcoes.push({
        rotulo: TEXTOS.titulo.continuar,
        acao: () => {
          progressoAtual.continuar();
          this.iniciar({ salaId: save.salaAtual });
        },
      });
    }
    opcoes.push(
      {
        rotulo: TEXTOS.titulo.novoJogo,
        acao: () => {
          progressoAtual.novoJogo();
          this.iniciar({ salaId: SALA_INICIAL });
        },
      },
      {
        rotulo: TEXTOS.titulo.controles,
        acao: () => {
          this.scene.pause();
          this.scene.launch(CENAS.controles, { retorno: CENAS.titulo } satisfies DadosOverlay);
        },
      },
    );
    criarMenu(this, width / 2, height * LAYOUT.menu, opcoes);
  }

  private iniciar(dados: DadosSala): void {
    this.scene.start(CENAS.sala, dados);
  }
}
