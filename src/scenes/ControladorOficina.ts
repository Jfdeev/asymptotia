import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { CAMADAS, MASMORRA_3, OFICINA_VISUAL } from '../config';
import { type Fala, FALAS, TEXTOS } from '../data/dialogos';
import { avaliarMontagem, type Mecanismo, pseudocodigo, type TipoEngrenagem } from '../logic/lacos';
import { Oficina, type Vaga } from '../logic/oficina';
import { posicoesNaGrade } from '../rooms/masmorra3';
import type { Celula, PuzzleLacos } from '../rooms/tipos';
import { falaMontagemRecusada } from '../systems/relatorios';
import type { DadosHud } from './chaves';
import type { DadosAlavanca } from './PuzzleOverlayAlavanca';

/** Textura de cada tipo de engrenagem (o tipo do laço é a cor). */
export const TEXTURA_DA_ENGRENAGEM: Readonly<Record<TipoEngrenagem, string>> = {
  linear: TEXTURAS.engrenagemLinear,
  dobradora: TEXTURAS.engrenagemDobradora,
  constante: TEXTURAS.engrenagemConstante,
};

/** Objeto do mapa que guarda engrenagem: encaixe do mecanismo ou pedestal. */
export interface ObjetoVaga {
  readonly tipo: 'encaixe' | 'pedestal';
  readonly celula: Celula;
  readonly imagem: Phaser.GameObjects.Image;
}

export interface EventosOficina {
  /** A montagem mudou (atualizar o painel de pseudocódigo). */
  aoMudar(): void;
  aoAprovar(mecanismo: Mecanismo): void;
  /** A alavanca não destravou a porta, ou o encaixe está travado: explica por quê (a sala continua). */
  aoRecusar(fala: Fala): void;
}

/**
 * Liga os encaixes e pedestais da sala à oficina pura (src/logic/oficina.ts):
 * desenha as engrenagens, a que o herói carrega sobre a cabeça e monta os dados da alavanca.
 */
export class ControladorOficina {
  private readonly oficina: Oficina;
  private readonly vagas = new Map<Phaser.GameObjects.Image, Vaga>();
  private readonly desenhos = new Map<Phaser.GameObjects.Image, Phaser.GameObjects.Image>();
  private readonly carregada: Phaser.GameObjects.Image;

  constructor(
    private readonly cena: Phaser.Scene,
    private readonly puzzle: PuzzleLacos,
    objetos: readonly ObjetoVaga[],
    private readonly heroi: Phaser.GameObjects.Image,
    private readonly eventos: EventosOficina,
  ) {
    const encaixes = objetos.filter((o) => o.tipo === 'encaixe');
    const pedestais = objetos.filter((o) => o.tipo === 'pedestal').sort((a, b) => a.celula.col - b.celula.col);
    if (encaixes.length !== puzzle.colunas * puzzle.niveis || pedestais.length !== puzzle.estoque.length) {
      throw new Error('o mapa não bate com a grade e o estoque do puzzle');
    }
    this.oficina = new Oficina(puzzle.colunas, puzzle.niveis, puzzle.estoque, puzzle.travada);
    posicoesNaGrade(encaixes.map((e) => e.celula)).forEach((pos, i) =>
      this.vagas.set(encaixes[i].imagem, { tipo: 'encaixe', ...pos }),
    );
    pedestais.forEach((p, indice) => this.vagas.set(p.imagem, { tipo: 'pedestal', indice }));
    for (const [imagem, vaga] of this.vagas) {
      if (this.oficina.travada(vaga)) imagem.setTexture(TEXTURAS.encaixeTravado);
    }
    this.carregada = cena.add.image(0, 0, TEXTURAS.engrenagemLinear).setDepth(CAMADAS.prompt).setVisible(false);
    this.redesenhar();
  }

  /** E num encaixe ou pedestal: pegar, colocar ou trocar. Encaixe travado só explica por quê. */
  usar(imagem: Phaser.GameObjects.Image): void {
    const vaga = this.vagas.get(imagem);
    if (!vaga) return;
    if (this.oficina.travada(vaga)) {
      this.eventos.aoRecusar(FALAS.encaixe_travado);
      return;
    }
    if (this.oficina.usar(vaga)) {
      this.redesenhar();
      this.eventos.aoMudar();
    }
  }

  /** Modo Apresentação: os mesmos E do jogador (pegar no pedestal, colocar no encaixe), um por passo. */
  executarUsos(usos: readonly Vaga[], atrasoMs: number, aoTerminar: () => void): void {
    const imagemDa = (v: Vaga) =>
      [...this.vagas].find(([, w]) => JSON.stringify(w) === JSON.stringify(v))?.[0];
    let k = 0;
    const passo = () => {
      if (k >= usos.length) {
        aoTerminar();
        return;
      }
      const imagem = imagemDa(usos[k++]);
      if (imagem) this.usar(imagem);
      this.cena.time.delayedCall(atrasoMs, passo);
    };
    passo();
  }

  /** A engrenagem carregada acompanha o herói, sobre a cabeça. */
  acompanharHeroi(): void {
    this.carregada.setPosition(this.heroi.x, this.heroi.y - OFICINA_VISUAL.alturaCarregada);
  }

  painel(): NonNullable<DadosHud['painel']> {
    const linhas = pseudocodigo(this.oficina.mecanismo());
    return { titulo: TEXTOS.lacos.painel, linhas: linhas.length > 0 ? linhas : [TEXTOS.lacos.painelVazio] };
  }

  /** Alavanca de teste: avalia a montagem e entrega ao overlay o que animar e o que fazer depois. */
  dadosDaAlavanca(retorno: string): DadosAlavanca {
    const mecanismo = this.oficina.mecanismo();
    const { exigencia } = this.puzzle;
    const avaliacao = avaliarMontagem(mecanismo, exigencia);
    return {
      retorno,
      mecanismo,
      exigida: exigencia.classe,
      aprovada: avaliacao.tipo === 'ok',
      ns: MASMORRA_3.nsDeTeste,
      aoFechar: () =>
        avaliacao.tipo === 'ok'
          ? this.eventos.aoAprovar(mecanismo)
          : this.eventos.aoRecusar(falaMontagemRecusada(avaliacao, mecanismo, exigencia.classe)),
    };
  }

  private redesenhar(): void {
    for (const [imagem, vaga] of this.vagas) {
      const tipo = this.oficina.conteudo(vaga);
      let desenho = this.desenhos.get(imagem);
      if (tipo === null) {
        desenho?.setVisible(false);
        continue;
      }
      if (!desenho) {
        desenho = this.cena.add.image(imagem.x, imagem.y, TEXTURA_DA_ENGRENAGEM[tipo]).setDepth(CAMADAS.objetos);
        // Engrenagens encaixadas giram devagar; as dos pedestais ficam paradas.
        if (vaga.tipo === 'encaixe') {
          this.cena.tweens.add({ targets: desenho, angle: 360, duration: OFICINA_VISUAL.giroEncaixeMs, repeat: -1 });
        }
        this.desenhos.set(imagem, desenho);
      }
      desenho.setTexture(TEXTURA_DA_ENGRENAGEM[tipo]).setVisible(true);
    }
    const mao = this.oficina.mao;
    this.carregada.setVisible(mao !== null);
    if (mao) this.carregada.setTexture(TEXTURA_DA_ENGRENAGEM[mao]);
    this.acompanharHeroi();
  }
}
