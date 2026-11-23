import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { BUSCA_VISUAL, CAMADAS, CAMERA, HEROI, INTERACAO, TILE } from '../config';
import { type ChaveFala, type Fala, FALAS, TEXTOS } from '../data/dialogos';
import { carregarSala, pontoDeEntrada } from '../rooms/parser';
import type { Celula, DefinicaoSala, Entidade, TipoEntidade } from '../rooms/tipos';
import { limitar, limitesDaCamera } from '../systems/camera';
import { indiceMaisProximo } from '../systems/interacao';
import { velocidadeDoHeroi } from '../systems/movimento';
import { concederItem, concluiu, moverPara, possui, registrarConclusao } from '../systems/progresso';
import { progressoAtual } from '../systems/ProgressoAtual';
import { relatorioBusca } from '../systems/relatorios';
import { ResourceMeter } from '../systems/ResourceMeter';
import { obterSala } from '../systems/RoomManager';
import { CENAS, type DadosHud, type DadosOverlay, type DadosSala, REGISTRO_HUD, REGISTRO_INTROS } from './chaves';
import { ControladorBusca } from './ControladorBusca';
import type { DadosDialogo } from './DialogScene';
import type { DadosGrimorio } from './GrimorioScene';
import type { DadosPausa } from './PauseScene';
import { criarTexto } from '../ui/widgets';

const TEXTURA_ENTIDADE: Record<TipoEntidade, string> = {
  bau: TEXTURAS.bau,
  porta: TEXTURAS.porta,
  npc: TEXTURAS.sabio,
  placa: TEXTURAS.placa,
};

interface ObjetoInterativo {
  readonly entidade: Entidade;
  readonly imagem: Phaser.Physics.Arcade.Image;
  /** Baú já aberto: não aceita mais interação. */
  aberto: boolean;
}

type Teclas = Record<
  'cima' | 'baixo' | 'esquerda' | 'direita' | 'w' | 'a' | 's' | 'd' | 'e' | 'espaco' | 'r' | 'esc' | 'g',
  Phaser.Input.Keyboard.Key
>;

/**
 * Cena genérica de sala: monta o mapa a partir dos dados, move o herói e repassa interações.
 * As regras de quebra-cabeça ficam em src/logic; os controladores (ex.: ControladorBusca) só as ligam à tela.
 */
export class RoomScene extends Phaser.Scene {
  private dados!: DadosSala;
  private def!: DefinicaoSala;
  private heroi!: Phaser.Physics.Arcade.Image;
  private teclas!: Teclas;
  private objetos: ObjetoInterativo[] = [];
  private prompt!: Phaser.GameObjects.Text;
  private recurso: ResourceMeter | null = null;
  private busca: ControladorBusca | null = null;
  private saidaTrancada: ObjetoInterativo | null = null;
  /** Sala encerrada (falhou): o herói não se move até reiniciar. */
  private encerrada = false;
  private larguraMapa = 0;

  constructor() {
    super(CENAS.sala);
  }

  init(dados: DadosSala): void {
    this.dados = dados;
    this.objetos = [];
    this.recurso = null;
    this.busca = null;
    this.saidaTrancada = null;
    this.encerrada = false;
  }

  create(): void {
    this.def = obterSala(this.dados.salaId);
    const sala = carregarSala(this.def);
    progressoAtual.atualizar((p) => moverPara(p, this.def.id));

    const paredes = this.physics.add.staticGroup();
    sala.tiles.forEach((linha, lin) =>
      linha.forEach((tile, col) => {
        const { x, y } = centro({ col, lin });
        if (tile === 'parede') {
          paredes.create(x, y, TEXTURAS.parede).setDepth(CAMADAS.chao);
        } else {
          this.add.image(x, y, TEXTURAS.chao).setDepth(CAMADAS.chao);
        }
      }),
    );

    const solidos = this.physics.add.staticGroup();
    for (const entidade of sala.entidades) {
      const { x, y } = centro(entidade);
      const imagem = solidos.create(x, y, TEXTURA_ENTIDADE[entidade.tipo]) as Phaser.Physics.Arcade.Image;
      imagem.setDepth(CAMADAS.objetos);
      this.objetos.push({ entidade, imagem, aberto: false });
    }

    const entrada = centro(pontoDeEntrada(sala, this.dados.origemId));
    this.heroi = this.physics.add.image(entrada.x, entrada.y, TEXTURAS.heroi).setDepth(CAMADAS.heroi);
    const corpo = this.heroi.body as Phaser.Physics.Arcade.Body;
    corpo.setSize(HEROI.corpo.largura, HEROI.corpo.altura).setOffset(HEROI.corpo.deslocX, HEROI.corpo.deslocY);
    this.physics.add.collider(this.heroi, paredes);
    this.physics.add.collider(this.heroi, solidos);

    this.configurarCamera(sala.largura, sala.altura);

    this.prompt = criarTexto(this, 0, 0, '', INTERACAO.fontePrompt)
      .setResolution(TILE.escala)
      .setOrigin(0.5, 1)
      .setDepth(CAMADAS.prompt)
      .setVisible(false);

    this.criarTeclas();
    if (this.def.recurso) {
      this.recurso = new ResourceMeter(this.def.recurso.maximo);
    }
    this.montarPuzzle();
    this.publicarHud();
    if (!this.scene.isActive(CENAS.ui)) {
      this.scene.launch(CENAS.ui);
    }

    // Ao voltar de um overlay, descarta teclas que ficaram "apertadas" durante a pausa.
    // Os eventos da cena sobrevivem ao restart, então o listener sai no shutdown.
    const descartarTeclas = () => this.input.keyboard!.resetKeys();
    this.events.on(Phaser.Scenes.Events.RESUME, descartarTeclas);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.events.off(Phaser.Scenes.Events.RESUME, descartarTeclas),
    );

    this.mostrarIntroducao();
  }

  override update(): void {
    const t = this.teclas;
    const JustDown = Phaser.Input.Keyboard.JustDown;
    if (this.encerrada) {
      this.heroi.setVelocity(0, 0);
      return;
    }

    const v = velocidadeDoHeroi(
      {
        esquerda: t.esquerda.isDown || t.a.isDown,
        direita: t.direita.isDown || t.d.isDown,
        cima: t.cima.isDown || t.w.isDown,
        baixo: t.baixo.isDown || t.s.isDown,
      },
      HEROI.velocidade,
    );
    this.heroi.setVelocity(v.x, v.y);
    if (v.x !== 0) {
      this.heroi.setFlipX(v.x < 0);
    }

    const alvo = this.atualizarPrompt();

    if (alvo && (JustDown(t.e) || JustDown(t.espaco))) {
      this.interagir(alvo);
    } else if (JustDown(t.r)) {
      this.reiniciar();
    } else if (JustDown(t.g)) {
      this.abrirOverlay(CENAS.grimorio, { retorno: CENAS.sala, modo: 'indice' } satisfies DadosGrimorio);
    } else if (JustDown(t.esc)) {
      this.abrirOverlay(CENAS.pausa, { retorno: CENAS.sala, salaId: this.def.id } satisfies DadosPausa);
    }
  }

  private configurarCamera(colunas: number, linhas: number): void {
    this.larguraMapa = colunas * TILE.tamanho;
    const camera = this.cameras.main;
    camera.setZoom(TILE.escala);
    const limites = limitesDaCamera(
      this.larguraMapa,
      linhas * TILE.tamanho,
      camera.width / TILE.escala,
      camera.height / TILE.escala,
    );
    camera.setBounds(limites.x, limites.y, limites.largura, limites.altura);
    camera.startFollow(this.heroi, true, CAMERA.suavizacao, CAMERA.suavizacao);
  }

  private criarTeclas(): void {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.teclas = this.input.keyboard!.addKeys({
      cima: K.UP,
      baixo: K.DOWN,
      esquerda: K.LEFT,
      direita: K.RIGHT,
      w: K.W,
      a: K.A,
      s: K.S,
      d: K.D,
      e: K.E,
      espaco: K.SPACE,
      r: K.R,
      esc: K.ESC,
      g: K.G,
    }) as Teclas;
  }

  /** Liga os baús ao controlador do puzzle e tranca a porta de saída se a sala ainda não foi vencida. */
  private montarPuzzle(): void {
    const { puzzle } = this.def;
    if (!puzzle || !this.recurso) return;

    if (!concluiu(progressoAtual.valor, this.def.id)) {
      this.saidaTrancada =
        this.objetos.find((o) => o.entidade.tipo === 'porta' && o.entidade.simbolo === puzzle.saida) ?? null;
      this.saidaTrancada?.imagem.setTexture(TEXTURAS.portaTrancada);
    }

    const baus = this.objetos.filter((o) => o.entidade.tipo === 'bau');
    this.busca = new ControladorBusca(this, puzzle, baus, this.recurso, possui(progressoAtual.valor, 'lanterna'), {
      aoGastarRecurso: () => this.publicarHud(),
      aoAchar: (aberturas) => this.concluirBusca(aberturas),
      aoFalhar: (fala) => this.falhar(fala),
    });
  }

  /** Mostra a fala de entrada da sala uma vez por sessão (e não em salas já vencidas). */
  private mostrarIntroducao(): void {
    const { falaEntrada } = this.def;
    const vistas: Set<string> = this.registry.get(REGISTRO_INTROS) ?? new Set<string>();
    if (!falaEntrada || vistas.has(this.def.id) || concluiu(progressoAtual.valor, this.def.id)) return;
    vistas.add(this.def.id);
    this.registry.set(REGISTRO_INTROS, vistas);
    // Espera o primeiro quadro: pausar a cena dentro do create a deixaria sem desenhar.
    this.events.once(Phaser.Scenes.Events.POST_UPDATE, () => this.abrirDialogo(FALAS[falaEntrada]));
  }

  /** Mostra "[E] ..." sobre o objeto interativo mais próximo e o retorna. */
  private atualizarPrompt(): ObjetoInterativo | null {
    const candidatos = this.objetos.filter((o) => !o.aberto);
    const indice = indiceMaisProximo(
      { x: this.heroi.x, y: this.heroi.y },
      candidatos.map((o) => ({ x: o.imagem.x, y: o.imagem.y })),
      INTERACAO.raio,
    );
    const alvo = indice === null ? null : candidatos[indice];
    this.prompt.setVisible(alvo !== null);
    if (alvo) {
      this.prompt.setText(TEXTOS.prompts[alvo.entidade.tipo]);
      // Mantém o prompt inteiro dentro do mapa (portas na borda cortariam o texto).
      const metade = this.prompt.width / 2;
      const x = limitar(alvo.imagem.x, metade, this.larguraMapa - metade);
      this.prompt.setPosition(x, alvo.imagem.y - INTERACAO.alturaPrompt);
    }
    return alvo;
  }

  private interagir(alvo: ObjetoInterativo): void {
    const { entidade } = alvo;
    switch (entidade.tipo) {
      case 'porta':
        if (alvo === this.saidaTrancada) {
          this.abrirDialogo(FALAS.porta_trancada);
          return;
        }
        this.scene.restart({ salaId: entidade.destino!, origemId: this.def.id } satisfies DadosSala);
        return;
      case 'npc':
      case 'placa':
        this.abrirDialogo(FALAS[entidade.fala!]);
        return;
      case 'bau':
        if (this.busca) {
          this.busca.abrir(alvo);
        } else {
          this.abrirBauComum(alvo);
        }
        return;
    }
  }

  private abrirBauComum(alvo: ObjetoInterativo): void {
    alvo.aberto = true;
    alvo.imagem.setTexture(TEXTURAS.bauAberto);
    if (alvo.entidade.fala) {
      this.abrirDialogo(FALAS[alvo.entidade.fala]);
    }
  }

  private concluirBusca(aberturas: number): void {
    const { puzzle, concedeItem, nome, id } = this.def;
    const relatorio = relatorioBusca(nome, this.objetos.filter((o) => o.entidade.tipo === 'bau').length, aberturas, puzzle!.ordenado);
    const ganhouItem = concedeItem !== undefined && !possui(progressoAtual.valor, concedeItem);
    progressoAtual.atualizar((p) => {
      const concluido = registrarConclusao(p, id, relatorio.marca, relatorio.classes);
      return concedeItem ? concederItem(concluido, concedeItem) : concluido;
    });
    this.publicarHud();
    this.destrancarSaida();

    const falaItem: ChaveFala | null = ganhouItem && concedeItem === 'lanterna' ? 'lanterna_ganha' : null;
    this.abrirOverlay(CENAS.grimorio, {
      retorno: CENAS.sala,
      modo: 'relatorio',
      relatorio,
      aoFechar: falaItem ? () => this.abrirDialogo(FALAS[falaItem]) : undefined,
    } satisfies DadosGrimorio);
  }

  /** Porta de saída abre com uma piscada. */
  private destrancarSaida(): void {
    const porta = this.saidaTrancada;
    if (!porta) return;
    this.saidaTrancada = null;
    porta.imagem.setTexture(TEXTURAS.porta);
    this.tweens.add({
      targets: porta.imagem,
      alpha: { from: 0.2, to: 1 },
      duration: BUSCA_VISUAL.duracaoPorta,
      repeat: 2,
    });
  }

  /** Recurso acabou: a sala escurece e o Sábio explica o erro, oferecendo nova tentativa ou dica. */
  private falhar(fala: Fala): void {
    this.encerrada = true;
    this.prompt.setVisible(false);
    const { width, height } = this.scale;
    const escuro = this.add
      .rectangle(0, 0, width, height, 0x000000, 0)
      .setOrigin(0)
      .setScrollFactor(0)
      .setDepth(CAMADAS.escuro);
    // Com zoom, a câmera amplia o retângulo a partir do centro: ele sobra para fora e cobre a tela toda.
    this.tweens.add({
      targets: escuro,
      fillAlpha: BUSCA_VISUAL.alfaEscuro,
      duration: BUSCA_VISUAL.duracaoEscurecer,
      onComplete: () => this.oferecerNovaTentativa(fala),
    });
  }

  private oferecerNovaTentativa(fala: Fala): void {
    const { dica } = this.def;
    this.abrirOverlay(CENAS.dialogo, {
      retorno: CENAS.sala,
      fala,
      escolhas: [
        { rotulo: TEXTOS.dialogo.tentarDeNovo, acao: () => this.reiniciar() },
        ...(dica
          ? [{ rotulo: TEXTOS.dialogo.verDica, acao: () => this.abrirDialogo(FALAS[dica], () => this.reiniciar()) }]
          : []),
      ],
    } satisfies DadosDialogo);
  }

  private reiniciar(): void {
    this.scene.restart({ salaId: this.def.id } satisfies DadosSala);
  }

  private abrirDialogo(fala: Fala, aoFechar?: () => void): void {
    this.abrirOverlay(CENAS.dialogo, { retorno: CENAS.sala, fala, aoFechar } satisfies DadosDialogo);
  }

  /** Congela a sala (e o herói) e abre uma cena por cima. */
  private abrirOverlay<T extends DadosOverlay>(cena: string, dados: T): void {
    this.heroi.setVelocity(0, 0);
    this.prompt.setVisible(false);
    this.scene.pause();
    this.scene.launch(cena, dados);
  }

  private publicarHud(): void {
    const recurso =
      this.def.recurso && this.recurso
        ? { rotulo: TEXTOS.recursos[this.def.recurso.tipo], atual: this.recurso.atual, maximo: this.recurso.maximo }
        : undefined;
    const itens = possui(progressoAtual.valor, 'lanterna') ? [TEXTOS.hud.lanterna] : [];
    this.registry.set(REGISTRO_HUD, { nomeSala: this.def.nome, recurso, itens } satisfies DadosHud);
  }
}

/** Centro, em pixels de mundo, de uma célula da grade. */
function centro(c: Celula): { x: number; y: number } {
  return { x: c.col * TILE.tamanho + TILE.tamanho / 2, y: c.lin * TILE.tamanho + TILE.tamanho / 2 };
}
