import Phaser from 'phaser';
import { CAMADAS, PILARES_VISUAL, TILE } from '../config';
import { type Fala, FALAS, letraDoPilar } from '../data/dialogos';
import { desfechoAoConfirmar, Fileira, provaImpossivel } from '../logic/ordenacao';
import type { PuzzleOrdenacao } from '../rooms/tipos';
import type { OperacaoFileira } from '../systems/planos';
import { falaFalhaEnergia, falaFalhaOrdem } from '../systems/relatorios';
import type { ResourceMeter } from '../systems/ResourceMeter';
import { CORES_UI, criarTexto } from '../ui/widgets';
import type { DadosPilares, DesfechoAltar, ModoAltar } from './PuzzleOverlayPilares';

export interface EventosOrdenacao {
  aoConcluir(comparacoes: number): void;
  aoFalhar(fala: Fala): void;
  /** Aviso que não encerra a sala (ex.: confirmar sem prova na Sala Serena). */
  aoAvisar(fala: Fala): void;
  aoGastarRecurso(): void;
}

/**
 * Liga os pilares da sala ao modelo de comparação (src/logic/ordenacao.ts).
 * No mundo desenha as letras, as plataformas dos segmentos e, ao confirmar, os pesos.
 * As comparações acontecem no overlay dos altares; a decisão é sempre da lógica.
 */
export class ControladorOrdenacao {
  readonly fileira: Fileira;
  private readonly letras: Phaser.GameObjects.Text[];
  private readonly plataformas: Phaser.GameObjects.Graphics;

  constructor(
    private readonly cena: Phaser.Scene,
    private readonly puzzle: PuzzleOrdenacao,
    /** Posições dos pilares no mundo, da esquerda para a direita. */
    private readonly pilares: readonly Phaser.GameObjects.Image[],
    private readonly energia: ResourceMeter,
    private readonly eventos: EventosOrdenacao,
  ) {
    if (pilares.length !== puzzle.pesos.length) {
      throw new Error(`a sala tem ${pilares.length} pilares, mas o puzzle tem ${puzzle.pesos.length} pesos`);
    }
    this.fileira = new Fileira(puzzle.pesos);
    const { alturaLetra, fonteLetra } = PILARES_VISUAL.mundo;
    this.letras = pilares.map((p) =>
      criarTexto(cena, p.x, p.y - alturaLetra, '', fonteLetra)
        .setResolution(TILE.escala)
        .setOrigin(0.5)
        .setDepth(CAMADAS.prompt),
    );
    this.plataformas = cena.add.graphics().setDepth(CAMADAS.objetos);
    this.redesenhar();
  }

  /** Espada Divisora golpeando o pilar `pilar`: divide o segmento dele ao meio. */
  dividir(pilar: Phaser.GameObjects.Image): boolean {
    const dividiu = this.fileira.dividir(this.pilares.indexOf(pilar));
    this.redesenhar();
    return dividiu;
  }

  /** Dados para abrir o overlay de um altar; o desfecho volta para `tratar`. */
  dadosDoAltar(modo: ModoAltar, retorno: string): DadosPilares {
    return {
      retorno,
      modo,
      fileira: this.fileira,
      energia: this.energia,
      exigeProva: this.puzzle.exigeProva,
      aoGastar: () => this.eventos.aoGastarRecurso(),
      aoFechar: (desfecho) => this.tratar(desfecho),
    };
  }

  /**
   * Modo Apresentação: repete as operações gravadas na fileira real, gastando energia a cada
   * comparação. Sem energia, a sala falha como falharia para o jogador; no fim, confirma.
   */
  executarOps(ops: readonly OperacaoFileira[], atrasoMs: number, aoTerminar: () => void): void {
    const f = this.fileira;
    let k = 0;
    const encerrar = (desfecho: DesfechoAltar) => {
      aoTerminar();
      this.tratar(desfecho);
    };
    const passo = () => {
      if (k >= ops.length) {
        encerrar('confirmar');
        return;
      }
      const o = ops[k++];
      if (o.op === 'comparar' || o.op === 'compararFrentes') {
        if (!this.energia.consumir()) {
          encerrar('semEnergia');
          return;
        }
        this.eventos.aoGastarRecurso();
      }
      if (o.op === 'comparar') f.comparar(o.i, o.j);
      else if (o.op === 'trocar') f.trocar(o.i);
      else if (o.op === 'dividir') f.dividir(o.i);
      else if (o.op === 'iniciarFusao') f.iniciarFusao(o.k);
      else if (o.op === 'compararFrentes') f.compararFrentes();
      else f.escolher(o.lado);
      if (!f.fusaoAtual) this.redesenhar();
      if (provaImpossivel(f, this.puzzle.exigeProva, this.energia.vazio)) {
        encerrar('semEnergia');
        return;
      }
      this.cena.time.delayedCall(atrasoMs, passo);
    };
    passo();
  }

  private tratar(desfecho: DesfechoAltar): void {
    this.redesenhar();
    const f = this.fileira;
    switch (desfecho) {
      case 'sair':
        return;
      case 'semEnergia':
        this.eventos.aoFalhar(falaFalhaEnergia(f, this.puzzle.exigeProva));
        return;
      case 'confirmar': {
        const d = desfechoAoConfirmar(f, this.puzzle.exigeProva, this.energia.vazio);
        switch (d.tipo) {
          case 'avisoSemProva':
            this.eventos.aoAvisar(FALAS.ordenacao_sem_prova);
            return;
          case 'falhaSemProva':
            this.eventos.aoFalhar(falaFalhaEnergia(f, true));
            return;
          case 'falhaOrdem':
            this.revelarPesos();
            this.eventos.aoFalhar(falaFalhaOrdem(f, d.indice));
            return;
          case 'concluir':
            this.revelarPesos();
            this.eventos.aoConcluir(f.comparacoes);
        }
      }
    }
  }

  /** Letras na ordem atual e uma plataforma por segmento (o vão entre elas mostra os cortes da Espada). */
  private redesenhar(): void {
    this.fileira.ordem.forEach((p, i) => this.letras[i].setText(letraDoPilar(p.id)));
    const { recuoPlataforma, alturaPlataforma, corPlataforma } = PILARES_VISUAL.mundo;
    const meio = TILE.tamanho / 2;
    this.plataformas.clear().fillStyle(corPlataforma);
    for (const { inicio, fim } of this.fileira.segmentos) {
      const esquerda = this.pilares[inicio].x - meio + recuoPlataforma;
      const direita = this.pilares[fim - 1].x + meio - recuoPlataforma;
      this.plataformas.fillRect(esquerda, this.pilares[inicio].y + meio, direita - esquerda, alturaPlataforma);
    }
  }

  private revelarPesos(): void {
    const { alturaPeso, fontePeso } = PILARES_VISUAL.mundo;
    this.fileira.ordem.forEach((p, i) => {
      const { x, y } = this.pilares[i];
      criarTexto(this.cena, x, y + alturaPeso, String(p.peso), fontePeso, CORES_UI.destaque)
        .setResolution(TILE.escala)
        .setOrigin(0.5)
        .setDepth(CAMADAS.prompt);
    });
  }
}
