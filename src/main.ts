import Phaser from 'phaser';
import { TELA } from './config';
import { BootScene } from './scenes/BootScene';
import { ApresentacaoScene } from './scenes/ApresentacaoScene';
import { ControlsScene } from './scenes/ControlsScene';
import { DialogScene } from './scenes/DialogScene';
import { EndScene } from './scenes/EndScene';
import { GrimorioScene } from './scenes/GrimorioScene';
import { PauseScene } from './scenes/PauseScene';
import { PuzzleOverlayAlavanca } from './scenes/PuzzleOverlayAlavanca';
import { PuzzleOverlayBalcao } from './scenes/PuzzleOverlayBalcao';
import { PuzzleOverlayForcaBruta } from './scenes/PuzzleOverlayForcaBruta';
import { PuzzleOverlayMochila } from './scenes/PuzzleOverlayMochila';
import { PuzzleOverlayMostrador } from './scenes/PuzzleOverlayMostrador';
import { PuzzleOverlayPilares } from './scenes/PuzzleOverlayPilares';
import { RoomScene } from './scenes/RoomScene';
import { TitleScene } from './scenes/TitleScene';
import { UIScene } from './scenes/UIScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'jogo',
  width: TELA.largura,
  height: TELA.altura,
  backgroundColor: TELA.corFundo,
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { gravity: { x: 0, y: 0 }, debug: false },
  },
  // Ordem importa: cenas posteriores são desenhadas por cima.
  scene: [
    BootScene,
    TitleScene,
    RoomScene,
    UIScene,
    PuzzleOverlayPilares,
    PuzzleOverlayAlavanca,
    PuzzleOverlayMostrador,
    PuzzleOverlayBalcao,
    PuzzleOverlayMochila,
    PuzzleOverlayForcaBruta,
    GrimorioScene,
    DialogScene,
    PauseScene,
    ControlsScene,
    ApresentacaoScene,
    EndScene,
  ],
});
