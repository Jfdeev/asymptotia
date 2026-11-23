import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { CAMADAS, CAMERA, HEROI, INTERACAO, TILE } from '../config';
import { type ChaveFala, TEXTOS } from '../data/dialogos';
import { carregarSala, pontoDeEntrada } from '../rooms/parser';
import type { Celula, DefinicaoSala, Entidade, TipoEntidade } from '../rooms/tipos';
import { limitar, limitesDaCamera } from '../systems/camera';
import { indiceMaisProximo } from '../systems/interacao';
import { velocidadeDoHeroi } from '../systems/movimento';
import { ResourceMeter } from '../systems/ResourceMeter';
import { obterSala } from '../systems/RoomManager';
import { saveSystem } from '../systems/SaveSystem';
import { CENAS, type DadosHud, type DadosOverlay, type DadosSala, REGISTRO_HUD } from './chaves';
import type { DadosDialogo } from './DialogScene';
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
  aberto: boolean;
}

type Teclas = Record<'cima' | 'baixo' | 'esquerda' | 'direita' | 'w' | 'a' | 's' | 'd' | 'e' | 'espaco' | 'r' | 'esc', Phaser.Input.Keyboard.Key>;

/**
 * Cena genérica de sala: monta o mapa a partir dos dados, move o herói e repassa interações.
 * Não contém regra de quebra-cabeça; só desenha e encaminha input.
 */
export class RoomScene extends Phaser.Scene {
  private dados!: DadosSala;
  private def!: DefinicaoSala;
  private heroi!: Phaser.Physics.Arcade.Image;
  private teclas!: Teclas;
  private objetos: ObjetoInterativo[] = [];
  private prompt!: Phaser.GameObjects.Text;
  private recurso: ResourceMeter | null = null;
  private larguraMapa = 0;

  constructor() {
    super(CENAS.sala);
  }

  init(dados: DadosSala): void {
    this.dados = dados;
    this.objetos = [];
    this.recurso = null;
  }

  create(): void {
    this.def = obterSala(this.dados.salaId);
    const sala = carregarSala(this.def);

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

    this.larguraMapa = sala.largura * TILE.tamanho;
    const camera = this.cameras.main;
    camera.setZoom(TILE.escala);
    const limites = limitesDaCamera(
      this.larguraMapa,
      sala.altura * TILE.tamanho,
      camera.width / TILE.escala,
      camera.height / TILE.escala,
    );
    camera.setBounds(limites.x, limites.y, limites.largura, limites.altura);
    camera.startFollow(this.heroi, true, CAMERA.suavizacao, CAMERA.suavizacao);

    this.prompt = criarTexto(this, 0, 0, '', INTERACAO.fontePrompt)
      .setResolution(TILE.escala)
      .setOrigin(0.5, 1)
      .setDepth(CAMADAS.prompt)
      .setVisible(false);

    this.criarTeclas();

    if (this.def.recurso) {
      this.recurso = new ResourceMeter(this.def.recurso.maximo);
    }
    this.publicarHud();
    if (!this.scene.isActive(CENAS.ui)) {
      this.scene.launch(CENAS.ui);
    }

    this.salvarProgresso();

    // Ao voltar de um overlay, descarta teclas que ficaram "apertadas" durante a pausa.
    // Os eventos da cena sobrevivem ao restart, então o listener sai no shutdown.
    const descartarTeclas = () => this.input.keyboard!.resetKeys();
    this.events.on(Phaser.Scenes.Events.RESUME, descartarTeclas);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, descartarTeclas));
  }

  override update(): void {
    const t = this.teclas;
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

    const JustDown = Phaser.Input.Keyboard.JustDown;
    if (alvo && (JustDown(t.e) || JustDown(t.espaco))) {
      this.interagir(alvo);
    } else if (JustDown(t.r)) {
      this.scene.restart({ salaId: this.def.id } satisfies DadosSala);
    } else if (JustDown(t.esc)) {
      this.abrirOverlay(CENAS.pausa, { retorno: CENAS.sala, salaId: this.def.id } satisfies DadosPausa);
    }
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
    }) as Teclas;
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
        this.scene.restart({ salaId: entidade.destino!, origemId: this.def.id } satisfies DadosSala);
        return;
      case 'npc':
      case 'placa':
        this.abrirDialogo(entidade.fala!);
        return;
      case 'bau':
        this.abrirBau(alvo);
        return;
    }
  }

  private abrirBau(alvo: ObjetoInterativo): void {
    if (this.recurso && !this.recurso.consumir()) {
      this.abrirDialogo('tocha_apagada');
      return;
    }
    alvo.aberto = true;
    alvo.imagem.setTexture(TEXTURAS.bauAberto);
    this.publicarHud();
    if (alvo.entidade.fala) {
      this.abrirDialogo(alvo.entidade.fala);
    }
  }

  private abrirDialogo(fala: ChaveFala): void {
    this.abrirOverlay(CENAS.dialogo, { retorno: CENAS.sala, fala } satisfies DadosDialogo);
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
    this.registry.set(REGISTRO_HUD, { nomeSala: this.def.nome, recurso } satisfies DadosHud);
  }

  private salvarProgresso(): void {
    const anterior = saveSystem.carregar();
    saveSystem.salvar({ salaAtual: this.def.id, salasConcluidas: anterior?.salasConcluidas ?? [] });
  }
}

/** Centro, em pixels de mundo, de uma célula da grade. */
function centro(c: Celula): { x: number; y: number } {
  return { x: c.col * TILE.tamanho + TILE.tamanho / 2, y: c.lin * TILE.tamanho + TILE.tamanho / 2 };
}
