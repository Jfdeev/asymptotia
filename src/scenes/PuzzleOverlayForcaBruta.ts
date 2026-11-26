import Phaser from 'phaser';
import { HUD, PILARES_VISUAL, TRONO, TRONO_VISUAL } from '../config';
import { TEXTOS } from '../data/dialogos';
import { ForcaBruta, formatarDuracao, type Ponto, rotasDistintas } from '../logic/tsp';
import { formatarDistancia } from '../systems/relatorios';
import { numeroGrande } from '../ui/escalas';
import { CORES_UI, criarBotao, criarPainel, criarTexto, criarVeu } from '../ui/widgets';
import { CENAS, type DadosOverlay } from './chaves';

export interface DadosForcaBruta extends DadosOverlay {
  /** Pontos da fase 3 (0 = trono). */
  readonly pontos: readonly Ponto[];
  readonly aoFechar: () => void;
}

const T = TEXTOS.trono;
const V = TRONO_VISUAL.forcaBruta;
const F = TRONO.forcaBruta;

/**
 * O Rei se gaba: [Calcular a rota perfeita (força bruta)] testa rotas DE VERDADE por alguns segundos,
 * em fatias de cada quadro, mede a taxa (rotas/s) e estima quanto levaria para testar todas —
 * para 12 cristais e, na mesma velocidade, para mais cristais.
 */
export class PuzzleOverlayForcaBruta extends Phaser.Scene {
  private dados!: DadosForcaBruta;
  private forca: ForcaBruta | null = null;
  private inicio = 0;
  private acabou = false;
  private textos: Phaser.GameObjects.Text[] = [];

  constructor() {
    super(CENAS.forcaBruta);
  }

  init(dados: DadosForcaBruta): void {
    this.dados = dados;
    this.forca = null;
    this.acabou = false;
  }

  create(): void {
    const { width, height } = this.scale;
    const margem = PILARES_VISUAL.overlay.margem;
    criarVeu(this);
    criarPainel(this, margem / 2, margem / 2, width - margem, height - margem);
    criarTexto(this, margem, margem, T.tituloForcaBruta, HUD.fonte.grande, CORES_UI.destaque);
    this.textos = Array.from({ length: 10 }, (_, i) => criarTexto(this, margem, V.linhaY + i * V.linha, '', HUD.fonte.media));
    const botao = criarBotao(this, width / 2, V.botaoY, T.botaoForcaBruta, () => {
      botao.destroy();
      this.comecar();
    });
    const ajuda = criarTexto(this, width / 2, height - margem, T.pularForcaBruta, HUD.fonte.pequena, CORES_UI.apagado).setOrigin(0.5, 1);

    this.input.keyboard!.on('keydown-ENTER', () => {
      if (this.forca === null) {
        botao.destroy();
        this.comecar();
      }
    });
    this.input.keyboard!.on('keydown-ESC', () => this.fechar());
    this.input.keyboard!.on('keydown-E', () => this.acabou && this.fechar());
    this.events.on('forcaBruta:fim', () => ajuda.setText(T.fecharForcaBruta));
  }

  private comecar(): void {
    this.forca = new ForcaBruta(this.dados.pontos);
    this.inicio = performance.now();
  }

  /** A cada quadro, testa rotas por no máximo `fatiaMs`; para quando acaba o tempo ou as rotas. */
  override update(): void {
    const f = this.forca;
    if (!f || this.acabou) return;
    const limite = performance.now() + F.fatiaMs;
    while (performance.now() < limite && !f.terminou) f.avancar(F.lote);
    const decorrido = (performance.now() - this.inicio) / 1000;
    this.acabou = f.terminou || decorrido * 1000 >= F.duracaoMs;
    this.mostrar(f, decorrido);
    if (this.acabou) this.events.emit('forcaBruta:fim');
  }

  private mostrar(f: ForcaBruta, decorrido: number): void {
    const k = this.dados.pontos.length - 1;
    const total = rotasDistintas(k);
    const taxa = decorrido > 0 ? f.avaliadas / decorrido : 0;
    const linhas = [
      T.testadas(f.avaliadas.toLocaleString('pt-BR'), total.toLocaleString('pt-BR')),
      T.taxa(Math.round(taxa).toLocaleString('pt-BR')),
      T.melhorAteAgora(Number.isFinite(f.melhor) ? formatarDistancia(f.melhor) : '—'),
    ];
    if (taxa > 0) {
      linhas.push(T.estimativa(k, formatarDuracao(total / taxa)), '', T.extrapolacao);
      for (const kk of F.extrapolar) {
        linhas.push(T.linhaExtrapolada(kk, numeroGrande(rotasDistintas(kk)), formatarDuracao(rotasDistintas(kk) / taxa)));
      }
    }
    this.textos.forEach((t, i) => t.setText(linhas[i] ?? ''));
    if (this.acabou) this.textos[this.textos.length - 1].setText(T.conclusao).setColor(CORES_UI.destaque);
  }

  private fechar(): void {
    this.scene.stop();
    this.scene.resume(this.dados.retorno);
    this.dados.aoFechar();
  }
}
