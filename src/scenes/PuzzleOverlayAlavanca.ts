import Phaser from 'phaser';
import { HUD, OFICINA_VISUAL, PILARES_VISUAL } from '../config';
import { TEXTOS } from '../data/dialogos';
import { type Classe, formatar } from '../logic/complexidade';
import { classeDe, contarVoltas, type Mecanismo, nomeDaColuna, pseudocodigo } from '../logic/lacos';
import { CORES_UI, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';
import { TEXTURA_DA_ENGRENAGEM } from './ControladorOficina';

export interface DadosAlavanca extends DadosOverlay {
  readonly mecanismo: Mecanismo;
  readonly exigida: Classe;
  readonly aprovada: boolean;
  /** Entradas testadas (8, 64, 1024). */
  readonly ns: readonly number[];
  /** Chamado depois que o overlay fecha e a sala é retomada. */
  readonly aoFechar: () => void;
}

const V = OFICINA_VISUAL.alavanca;
const T = TEXTOS.lacos;

/**
 * Alavanca de teste: as engrenagens giram, os contadores sobem até as voltas para cada n
 * (calculadas pela fórmula, não simulando 10⁹ voltas) e aparece a classe montada contra a exigida.
 */
export class PuzzleOverlayAlavanca extends Phaser.Scene {
  private dados!: DadosAlavanca;

  constructor() {
    super(CENAS.alavanca);
  }

  init(dados: DadosAlavanca): void {
    this.dados = dados;
  }

  create(): void {
    const { width, height } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    criarVeu(this);
    criarPainel(this, margem / 2, margem / 2, width - margem, height - margem);
    criarTexto(this, margem, margem, T.tituloAlavanca, HUD.fonte.grande, CORES_UI.destaque);

    this.desenharMecanismo();
    const fim = this.animarContadores();
    this.time.delayedCall(fim, () => this.mostrarVeredito());

    for (const tecla of ['E', 'SPACE', 'ENTER', 'ESC']) {
      this.input.keyboard!.on(`keydown-${tecla}`, () => this.fechar());
    }
  }

  /** Colunas lado a lado, níveis empilhados; tudo gira. Embaixo, o código equivalente. */
  private desenharMecanismo(): void {
    const niveis = Math.max(1, ...this.dados.mecanismo.map((c) => c.length));
    const yCodigo = V.topoMecanismo + niveis * V.espacoEngrenagem;
    criarTexto(this, PILARES_VISUAL.overlay.margem, yCodigo, pseudocodigo(this.dados.mecanismo).join('\n'), HUD.fonte.pequena);
    this.dados.mecanismo.forEach((coluna, k) => {
      const x = V.xMecanismo + k * V.espacoEngrenagem * 2;
      criarTexto(this, x, V.topoMecanismo - HUD.fonte.media * 2, nomeDaColuna(k), HUD.fonte.media, CORES_UI.apagado).setOrigin(0.5, 0);
      coluna.forEach((tipo, nivel) => {
        const engrenagem = this.add
          .image(x, V.topoMecanismo + nivel * V.espacoEngrenagem, TEXTURA_DA_ENGRENAGEM[tipo])
          .setDisplaySize(V.tamanhoEngrenagem, V.tamanhoEngrenagem);
        // Níveis internos giram mais rápido: dão mais voltas por volta do externo.
        this.tweens.add({ targets: engrenagem, angle: 360, duration: V.duracaoGiro / (nivel + 1), repeat: -1 });
      });
    });
  }

  /** Contadores de voltas para cada n, subindo juntos. Devolve quando terminam (ms). */
  private animarContadores(): number {
    const { ns, mecanismo } = this.dados;
    ns.forEach((n, i) => {
      const y = V.topoTabela + i * V.linhaTabela;
      criarTexto(this, V.xTabela, y, T.voltasPara(n), HUD.fonte.media);
      const contador = criarTexto(this, this.scale.width - PILARES_VISUAL.overlay.margem, y, '0', HUD.fonte.media, CORES_UI.destaque).setOrigin(1, 0);
      const alvo = contarVoltas(mecanismo, n);
      this.tweens.addCounter({
        from: 0,
        to: alvo,
        duration: V.duracaoContagem,
        onUpdate: (t) => contador.setText(Math.round(t.getValue() ?? 0).toLocaleString('pt-BR')),
      });
    });
    return V.duracaoContagem;
  }

  private mostrarVeredito(): void {
    const { mecanismo, exigida, aprovada, ns } = this.dados;
    const classe = classeDe(mecanismo);
    const y = V.topoTabela + (ns.length + 1) * V.linhaTabela;
    criarTexto(this, V.xTabela, y, `${T.montada}: ${classe ? formatar(classe) : '—'}`, HUD.fonte.media);
    criarTexto(this, V.xTabela, y + V.linhaTabela, `${T.exigida}: ${formatar(exigida)}`, HUD.fonte.media);
    criarTexto(
      this,
      V.xTabela,
      y + V.linhaTabela * 2.5,
      aprovada ? T.passou : T.naoPassou,
      HUD.fonte.grande,
      aprovada ? CORES_UI.destaque : CORES_UI.texto,
    );
    const { width, height } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    criarTexto(this, width - margem, height - margem, T.fecharAlavanca, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(1, 1);
  }

  private fechar(): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar();
  }
}
