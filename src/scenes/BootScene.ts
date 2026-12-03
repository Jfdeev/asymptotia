import Phaser from 'phaser';
import { type ChaveTextura, TEXTURAS } from '../assets/manifest';
import { TILE } from '../config';
import { CENAS } from './chaves';

type Desenho = (g: Phaser.GameObjects.Graphics) => void;

/** Paleta dos placeholders. Cores distintas para cada tipo de objeto ficar legível. */
const COR = {
  chao: 0x3a3550,
  chaoDetalhe: 0x332e47,
  parede: 0x6b5b95,
  paredeJunta: 0x4a3f6b,
  pele: 0xf2d0a4,
  cabelo: 0x2b2d42,
  capaHeroi: 0x2ec4b6,
  capaHeroiSombra: 0x1f8a80,
  madeira: 0x8d5524,
  madeiraEscura: 0x5c3a1a,
  ouro: 0xf4c430,
  vazio: 0x1a1423,
  porta: 0xc97b2a,
  ferro: 0x3c3c46,
  mantoSabio: 0x3d5a80,
  barba: 0xeeeeee,
  pedra: 0x9a9a9a,
  pedraSombra: 0x6e6e6e,
  engrenagem: 0x4f86c6,
  engrenagemVerde: 0x52b788,
  engrenagemCinza: 0xadb5bd,
  bronze: 0xb08d57,
  bronzeEscuro: 0x7a5c33,
  couro: 0x9c6644,
  couroEscuro: 0x6b4226,
  tunicaMercador: 0x9d4edd,
  mantoRei: 0x9b2226,
  arminho: 0xf1faee,
  cristal: 0x7df9ff,
  cristalBrilho: 0xffffff,
  altar: 0x5e548e,
  altarTopo: 0x9f86c0,
  fusao: 0xe76f51,
  projetil: 0xff4d6d,
  projetilNucleo: 0xffd6a5,
} as const;

const T = TILE.tamanho;

/** Um desenho 16×16 por textura. Trocar por sprites reais = remover a entrada daqui. */
const DESENHOS: Record<ChaveTextura, Desenho> = {
  [TEXTURAS.chao]: (g) => {
    g.fillStyle(COR.chao).fillRect(0, 0, T, T);
    g.fillStyle(COR.chaoDetalhe).fillRect(3, 4, 2, 1).fillRect(11, 10, 2, 1).fillRect(6, 13, 1, 1);
  },
  [TEXTURAS.parede]: (g) => {
    g.fillStyle(COR.parede).fillRect(0, 0, T, T);
    g.fillStyle(COR.paredeJunta)
      .fillRect(0, 5, T, 1)
      .fillRect(0, 11, T, 1)
      .fillRect(7, 0, 1, 5)
      .fillRect(3, 6, 1, 5)
      .fillRect(11, 6, 1, 5)
      .fillRect(7, 12, 1, 4);
  },
  [TEXTURAS.heroi]: (g) => {
    g.fillStyle(COR.capaHeroiSombra).fillRect(3, 7, 10, 8);
    g.fillStyle(COR.capaHeroi).fillRect(4, 7, 8, 7);
    g.fillStyle(COR.pele).fillRect(5, 2, 6, 5);
    g.fillStyle(COR.cabelo).fillRect(4, 1, 8, 2).fillRect(4, 3, 1, 3).fillRect(6, 4, 1, 1).fillRect(9, 4, 1, 1);
    g.fillStyle(COR.cabelo).fillRect(5, 14, 2, 2).fillRect(9, 14, 2, 2);
  },
  [TEXTURAS.bau]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(1, 4, 14, 11);
    g.fillStyle(COR.madeira).fillRect(2, 5, 12, 9);
    g.fillStyle(COR.ouro).fillRect(2, 8, 12, 1).fillRect(7, 7, 2, 3);
  },
  [TEXTURAS.bauAberto]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(1, 2, 14, 13);
    g.fillStyle(COR.vazio).fillRect(2, 6, 12, 4);
    g.fillStyle(COR.madeira).fillRect(2, 3, 12, 3).fillRect(2, 10, 12, 4);
  },
  [TEXTURAS.porta]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(0, 0, T, T);
    g.fillStyle(COR.porta).fillRect(2, 2, 12, 14);
    g.fillStyle(COR.madeiraEscura).fillRect(7, 2, 1, 14);
    g.fillStyle(COR.ouro).fillRect(10, 9, 2, 2);
  },
  [TEXTURAS.portaTrancada]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(0, 0, T, T);
    g.fillStyle(COR.porta).fillRect(2, 2, 12, 14);
    g.fillStyle(COR.ferro).fillRect(2, 5, 12, 2).fillRect(2, 11, 12, 2).fillRect(5, 2, 2, 14).fillRect(10, 2, 2, 14);
    g.fillStyle(COR.ouro).fillRect(7, 8, 2, 3);
  },
  [TEXTURAS.chave]: (g) => {
    g.fillStyle(COR.ouro).fillCircle(5, 8, 3).fillRect(7, 7, 7, 2).fillRect(11, 9, 1, 2).fillRect(13, 9, 1, 3);
    g.fillStyle(COR.vazio).fillCircle(5, 8, 1);
  },
  [TEXTURAS.sabio]: (g) => {
    g.fillStyle(COR.mantoSabio).fillRect(3, 7, 10, 9).fillTriangle(8, 0, 3, 5, 13, 5);
    g.fillStyle(COR.pele).fillRect(5, 4, 6, 4);
    g.fillStyle(COR.barba).fillRect(5, 7, 6, 4);
    g.fillStyle(COR.ouro).fillRect(7, 1, 2, 2);
  },
  [TEXTURAS.placa]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(7, 9, 2, 7);
    g.fillStyle(COR.madeira).fillRect(1, 2, 14, 8);
    g.fillStyle(COR.madeiraEscura).fillRect(3, 4, 10, 1).fillRect(3, 7, 7, 1);
  },
  [TEXTURAS.pilar]: (g) => {
    g.fillStyle(COR.pedraSombra).fillRect(3, 1, 10, 15);
    g.fillStyle(COR.pedra).fillRect(4, 1, 7, 15);
    g.fillStyle(COR.pedraSombra).fillRect(2, 0, 12, 2).fillRect(2, 14, 12, 2);
  },
  [TEXTURAS.balanca]: (g) => {
    g.fillStyle(COR.altar).fillRect(3, 9, 10, 7);
    g.fillStyle(COR.altarTopo).fillRect(2, 8, 12, 2);
    g.fillStyle(COR.ouro).fillRect(7, 2, 2, 7).fillRect(2, 3, 12, 1);
    g.fillStyle(COR.ouro).fillTriangle(1, 7, 5, 7, 3, 4).fillTriangle(11, 7, 15, 7, 13, 4);
  },
  [TEXTURAS.altarFusao]: (g) => {
    g.fillStyle(COR.altar).fillRect(3, 9, 10, 7);
    g.fillStyle(COR.altarTopo).fillRect(2, 8, 12, 2);
    g.fillStyle(COR.fusao).fillTriangle(2, 2, 2, 7, 7, 5).fillTriangle(14, 2, 14, 7, 9, 5);
    g.fillStyle(COR.ouro).fillRect(7, 4, 2, 3);
  },
  [TEXTURAS.balcao]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(0, 6, 16, 10);
    g.fillStyle(COR.madeira).fillRect(0, 4, 16, 4);
    g.fillStyle(COR.ouro).fillCircle(5, 3, 2).fillCircle(10, 3, 1.5);
  },
  [TEXTURAS.mochila]: (g) => {
    g.fillStyle(COR.couroEscuro).fillRect(3, 4, 10, 11);
    g.fillStyle(COR.couro).fillRect(4, 5, 8, 9);
    g.fillStyle(COR.couroEscuro).fillRect(6, 1, 4, 4).fillRect(4, 8, 8, 2);
    g.fillStyle(COR.ouro).fillRect(7, 8, 2, 2);
  },
  [TEXTURAS.mercador]: (g) => {
    g.fillStyle(COR.tunicaMercador).fillRect(3, 7, 10, 9);
    g.fillStyle(COR.pele).fillRect(5, 3, 6, 5);
    g.fillStyle(COR.couroEscuro).fillRect(4, 1, 8, 3);
    g.fillStyle(COR.ouro).fillRect(6, 10, 4, 3);
  },
  [TEXTURAS.trono]: (g) => {
    g.fillStyle(COR.mantoRei).fillRect(3, 1, 10, 9);
    g.fillStyle(COR.ouro).fillRect(2, 0, 12, 2).fillRect(2, 9, 12, 3).fillRect(2, 12, 2, 4).fillRect(12, 12, 2, 4);
  },
  [TEXTURAS.rei]: (g) => {
    g.fillStyle(COR.mantoRei).fillRect(2, 7, 12, 9);
    g.fillStyle(COR.arminho).fillRect(2, 7, 12, 2);
    g.fillStyle(COR.pele).fillRect(5, 3, 6, 5);
    g.fillStyle(COR.ouro).fillRect(4, 0, 8, 3).fillRect(4, 0, 2, 1).fillRect(10, 0, 2, 1);
  },
  [TEXTURAS.tocha]: (g) => {
    g.fillStyle(COR.madeiraEscura).fillRect(7, 8, 2, 8);
    g.fillStyle(COR.porta).fillTriangle(8, 1, 4, 9, 12, 9);
    g.fillStyle(COR.ouro).fillTriangle(8, 4, 6, 9, 10, 9);
  },
  [TEXTURAS.engrenagemLinear]: engrenagem(COR.engrenagem),
  [TEXTURAS.engrenagemDobradora]: engrenagem(COR.engrenagemVerde),
  [TEXTURAS.engrenagemConstante]: engrenagem(COR.engrenagemCinza),
  [TEXTURAS.encaixe]: (g) => {
    g.lineStyle(1, COR.bronze).strokeRect(1.5, 1.5, 13, 13);
    g.fillStyle(COR.bronzeEscuro).fillCircle(8, 8, 2);
  },
  [TEXTURAS.encaixeTravado]: (g) => {
    g.lineStyle(1, COR.pedra).strokeRect(1.5, 1.5, 13, 13);
    g.fillStyle(COR.pedra).fillRect(1, 5, 14, 2).fillRect(1, 9, 14, 2);
  },
  [TEXTURAS.pedestal]: (g) => {
    g.fillStyle(COR.pedraSombra).fillRect(3, 10, 10, 6);
    g.fillStyle(COR.pedra).fillRect(2, 9, 12, 2);
  },
  [TEXTURAS.alavanca]: (g) => {
    g.fillStyle(COR.ferro).fillRect(3, 12, 10, 4);
    g.fillStyle(COR.bronze).fillRect(7, 3, 2, 10);
    g.fillStyle(COR.porta).fillCircle(8, 3, 2.5);
  },
  [TEXTURAS.mostrador]: (g) => {
    g.fillStyle(COR.bronzeEscuro).fillCircle(8, 8, 7);
    g.fillStyle(COR.barba).fillCircle(8, 8, 5.5);
    g.fillStyle(COR.vazio).fillRect(7.5, 3, 1, 5).fillRect(8, 7.5, 4, 1);
  },
  [TEXTURAS.cristal]: (g) => {
    g.fillStyle(COR.cristal).fillTriangle(8, 0, 2, 8, 14, 8).fillTriangle(2, 8, 14, 8, 8, 16);
    g.fillStyle(COR.cristalBrilho).fillRect(6, 4, 2, 2);
  },
  [TEXTURAS.projetil]: (g) => {
    g.fillStyle(COR.projetil).fillCircle(8, 8, 4);
    g.fillStyle(COR.projetilNucleo).fillCircle(8, 8, 2);
  },
};

/** Engrenagem de 8 dentes numa cor (o tipo do laço é a cor). */
function engrenagem(cor: number): Desenho {
  return (g) => {
    g.fillStyle(cor).fillCircle(8, 8, 5.5);
    g.fillRect(7, 1, 2, 14).fillRect(1, 7, 14, 2);
    g.fillRect(3, 3, 2, 2).fillRect(11, 3, 2, 2).fillRect(3, 11, 2, 2).fillRect(11, 11, 2, 2);
    g.fillStyle(COR.vazio).fillCircle(8, 8, 2);
  };
}

/** Gera todas as texturas placeholder e segue para o título. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(CENAS.boot);
  }

  create(): void {
    const g = this.make.graphics({}, false);
    for (const [chave, desenhar] of Object.entries(DESENHOS)) {
      g.clear();
      desenhar(g);
      g.generateTexture(chave, T, T);
    }
    g.destroy();
    this.scene.start(CENAS.titulo);
  }
}
