import Phaser from 'phaser';
import { TEXTURAS } from '../assets/manifest';
import { CAMADAS, CAMERA, HEROI, INTERACAO, MASMORRA_3, SALA_VISUAL, TILE } from '../config';
import { type ChaveFala, type Fala, FALAS, TEXTOS } from '../data/dialogos';
import { carregarSala, pontoDeEntrada } from '../rooms/parser';
import type { Celula, DefinicaoSala, Entidade, PuzzleTsp, TipoEntidade } from '../rooms/tipos';
import { limitar, limitesDaCamera } from '../systems/camera';
import { indiceMaisProximo } from '../systems/interacao';
import { velocidadeDoHeroi } from '../systems/movimento';
import { concederItem, concluiu, type Item, moverPara, possui, registrarConclusao } from '../systems/progresso';
import { progressoAtual } from '../systems/ProgressoAtual';
import {
  type DadosRelatorio,
  relatorioBusca,
  relatorioLacos,
  relatorioOrdenacao,
  relatorioPrevisao,
  relatorioTrono,
} from '../systems/relatorios';
import { ResourceMeter } from '../systems/ResourceMeter';
import { obterSala, todasAsSalas } from '../systems/RoomManager';
import { destinosDemo, progressoParaDemo } from '../systems/apresentacao';
import { objetivoDaSala } from '../systems/objetivos';
import { tecnicasDaSala } from '../systems/tecnicas';
import { atrasoDoPasso, type Plano, planosDaSala, passosDoPlano } from '../systems/planos';
import {
  CENAS,
  type DadosHud,
  type DadosOverlay,
  type DadosSala,
  REGISTRO_APRESENTACAO,
  REGISTRO_HEROI_TELA,
  REGISTRO_HUD,
  REGISTRO_INTROS,
} from './chaves';
import { ControladorBusca } from './ControladorBusca';
import type { DadosApresentacao, EscolhaApresentacao } from './ApresentacaoScene';
import { ControladorMercado } from './ControladorMercado';
import { ControladorOficina } from './ControladorOficina';
import { ControladorOrdenacao } from './ControladorOrdenacao';
import { ControladorPrevisao } from './ControladorPrevisao';
import { ControladorTrono } from './ControladorTrono';
import type { DadosForcaBruta } from './PuzzleOverlayForcaBruta';
import type { DadosDialogo } from './DialogScene';
import type { DadosGrimorio } from './GrimorioScene';
import type { DadosPausa } from './PauseScene';
import { CORES_UI, criarTexto } from '../ui/widgets';

const TEXTURA_ENTIDADE: Record<TipoEntidade, string> = {
  bau: TEXTURAS.bau,
  porta: TEXTURAS.porta,
  npc: TEXTURAS.sabio,
  placa: TEXTURAS.placa,
  pilar: TEXTURAS.pilar,
  balanca: TEXTURAS.balanca,
  fusao: TEXTURAS.altarFusao,
  encaixe: TEXTURAS.encaixe,
  pedestal: TEXTURAS.pedestal,
  alavanca: TEXTURAS.alavanca,
  mostrador: TEXTURAS.mostrador,
  balcao: TEXTURAS.balcao,
  mochila: TEXTURAS.mochila,
  mercador: TEXTURAS.mercador,
};

/** Fala da porta de saída enquanto o puzzle da sala não foi resolvido. */
const FALA_DA_SAIDA: Record<NonNullable<DefinicaoSala['puzzle']>['tipo'], ChaveFala> = {
  busca: 'porta_trancada',
  ordenacao: 'porta_trancada_pilares',
  lacos: 'porta_trancada_mecanismo',
  previsao: 'porta_trancada_mecanismo',
  tsp: 'porta_trancada',
  troco: 'porta_trancada_mercado',
  mochila: 'porta_trancada_mercado',
};

/** Itens mostrados na HUD, na ordem em que são ganhos. */
const ITENS_NA_HUD: readonly Item[] = ['lanterna', 'espada', 'engrenagemMestra', 'bussola'];

/** Fala do Sábio ao ganhar cada item. */
const FALA_DO_ITEM: Partial<Record<Item, ChaveFala>> = {
  lanterna: 'lanterna_ganha',
  espada: 'espada_ganha',
  engrenagemMestra: 'engrenagemMestra_ganha',
  bussola: 'bussola_ganha',
};

interface ObjetoInterativo {
  readonly entidade: Entidade;
  readonly imagem: Phaser.Physics.Arcade.Image;
  /** Baú já aberto: não aceita mais interação. */
  aberto: boolean;
}

type Teclas = Record<
  'cima' | 'baixo' | 'esquerda' | 'direita' | 'w' | 'a' | 's' | 'd' | 'e' | 'espaco' | 'r' | 'esc' | 'g' | 'h' | 'j' | 'f2',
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
  private ordenacao: ControladorOrdenacao | null = null;
  private oficina: ControladorOficina | null = null;
  private previsao: ControladorPrevisao | null = null;
  private mercado: ControladorMercado | null = null;
  private trono: ControladorTrono | null = null;
  private saidaTrancada: ObjetoInterativo | null = null;
  /** Portas da vila seladas até a masmorra anterior ser vencida. */
  private portasSeladas: ObjetoInterativo[] = [];
  /** Sala encerrada (falhou): o herói não se move até reiniciar. */
  private encerrada = false;
  /** Modo Apresentação executando um plano: a entrada do jogador fica bloqueada. */
  private demoRodando = false;
  /** Fade de saída em andamento: evita duas trocas de sala seguidas. */
  private transicionando = false;
  private larguraMapa = 0;

  constructor() {
    super(CENAS.sala);
  }

  init(dados: DadosSala): void {
    this.dados = dados;
    this.objetos = [];
    this.recurso = null;
    this.busca = null;
    this.ordenacao = null;
    this.oficina = null;
    this.previsao = null;
    this.mercado = null;
    this.trono = null;
    this.saidaTrancada = null;
    this.portasSeladas = [];
    this.encerrada = false;
    this.demoRodando = false;
    this.transicionando = false;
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

    this.aplicarTrancasESelos();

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

    this.cameras.main.fadeIn(SALA_VISUAL.duracaoFade);
    this.mostrarIntroducao();
  }

  override update(_tempo: number, deltaMs: number): void {
    const t = this.teclas;
    const cam = this.cameras.main;
    this.registry.set(REGISTRO_HEROI_TELA, {
      x: (this.heroi.x - cam.worldView.x) * cam.zoom,
      y: (this.heroi.y - cam.worldView.y) * cam.zoom,
    });
    const JustDown = Phaser.Input.Keyboard.JustDown;
    if (this.encerrada || this.transicionando) {
      this.heroi.setVelocity(0, 0);
      return;
    }
    if (this.demoRodando) {
      // O plano move o herói; os toques do Trono continuam valendo.
      this.heroi.setVelocity(0, 0);
      this.oficina?.acompanharHeroi();
      this.trono?.atualizar(deltaMs, false);
      return;
    }

    const forcada = this.trono?.velocidadeForcada();
    if (forcada) {
      // Atingido por um projétil do Rei: empurrado e atordoado, sem controle nem interação.
      this.heroi.setVelocity(forcada.x, forcada.y);
      this.trono?.atualizar(deltaMs, true);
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

    this.oficina?.acompanharHeroi();
    this.trono?.atualizar(deltaMs, true);
    const { alvo, pilar } = this.atualizarPrompt();

    if (alvo && (JustDown(t.e) || JustDown(t.espaco))) {
      this.interagir(alvo);
    } else if (pilar && JustDown(t.j)) {
      this.ordenacao?.dividir(pilar.imagem);
    } else if (JustDown(t.r)) {
      this.reiniciar();
    } else if (JustDown(t.h)) {
      // Passo a passo da técnica desta sala, no Grimório (a fala de entrada some da memória; o Grimório fica).
      this.abrirOverlay(CENAS.grimorio, {
        retorno: CENAS.sala,
        modo: 'tecnicas',
        foco: tecnicasDaSala(this.def.id)[0],
      } satisfies DadosGrimorio);
    } else if (JustDown(t.g)) {
      this.abrirOverlay(CENAS.grimorio, { retorno: CENAS.sala, modo: 'indice' } satisfies DadosGrimorio);
    } else if (JustDown(t.f2)) {
      this.abrirMenuApresentacao();
    } else if (JustDown(t.esc)) {
      this.abrirOverlay(CENAS.pausa, { retorno: CENAS.sala, salaId: this.def.id } satisfies DadosPausa);
    }
  }

  private configurarCamera(colunas: number, linhas: number): void {
    this.larguraMapa = colunas * TILE.tamanho;
    const camera = this.cameras.main;
    // A arena do chefe usa zoom menor: no caixeiro-viajante é preciso ver todos os cristais.
    const zoom = this.def.zoom ?? TILE.escala;
    camera.setZoom(zoom);
    const limites = limitesDaCamera(this.larguraMapa, linhas * TILE.tamanho, camera.width / zoom, camera.height / zoom);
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
      f2: K.F2,
      h: K.H,
      j: K.J,
    }) as Teclas;
  }

  /** Liga baús ou pilares ao controlador do puzzle e tranca a porta de saída se a sala ainda não foi vencida. */
  private montarPuzzle(): void {
    const { puzzle, nome } = this.def;
    if (!puzzle) return;

    // O chefe não tem porta de saída: vencer leva ao final.
    if (puzzle.tipo === 'tsp') {
      this.montarTrono(puzzle);
      return;
    }
    if (!concluiu(progressoAtual.valor, this.def.id)) {
      this.saidaTrancada = this.porta(puzzle.saida);
      this.saidaTrancada?.imagem.setTexture(TEXTURAS.portaTrancada);
    }

    const aoGastarRecurso = () => this.publicarHud();
    const aoFalhar = (fala: Fala) => this.falhar(fala);
    // Salas de laços (3.1–3.5) e do mercado (4.x) não têm recurso; as demais sim.
    if (puzzle.tipo === 'troco' || puzzle.tipo === 'mochila') {
      this.mercado = new ControladorMercado(puzzle, nome, () => possui(progressoAtual.valor, 'bussola'), {
        aoConcluir: (relatorio) => this.concluir(relatorio),
        aoFalhar,
        aoAvisar: (fala) => this.abrirDialogo(fala),
      });
      return;
    }
    if (puzzle.tipo === 'lacos') {
      const vagas = this.objetos
        .filter((o) => o.entidade.tipo === 'encaixe' || o.entidade.tipo === 'pedestal')
        .map((o) => ({ tipo: o.entidade.tipo as 'encaixe' | 'pedestal', celula: o.entidade, imagem: o.imagem }));
      this.oficina = new ControladorOficina(this, puzzle, vagas, this.heroi, {
        aoMudar: () => this.publicarHud(),
        aoRecusar: (fala) => this.abrirDialogo(fala),
        aoAprovar: (mecanismo) =>
          this.concluir(relatorioLacos(nome, mecanismo, puzzle.exigencia.classe, MASMORRA_3.nsDeTeste)),
      });
      return;
    }
    const recurso = this.recurso;
    if (!recurso) throw new Error(`a sala ${this.def.id} precisa de um recurso para o puzzle ${puzzle.tipo}`);
    if (puzzle.tipo === 'previsao') {
      this.previsao = new ControladorPrevisao(puzzle, recurso, {
        aoGastarRecurso,
        aoErrar: (fala) => this.abrirDialogo(fala),
        aoEsgotar: aoFalhar,
        aoAcertar: (tentativas) => this.concluir(relatorioPrevisao(nome, puzzle.oculto, puzzle.n, tentativas)),
      });
    } else if (puzzle.tipo === 'busca') {
      const baus = this.objetosDoTipo('bau');
      this.busca = new ControladorBusca(this, puzzle, baus, recurso, possui(progressoAtual.valor, 'lanterna'), {
        aoGastarRecurso,
        aoFalhar,
        aoAchar: (aberturas) => this.concluir(relatorioBusca(nome, baus.length, aberturas, puzzle.ordenado)),
      });
    } else {
      const pilares = this.objetosDoTipo('pilar').map((o) => o.imagem);
      this.ordenacao = new ControladorOrdenacao(this, puzzle, pilares, recurso, {
        aoGastarRecurso,
        aoFalhar,
        aoAvisar: (fala) => this.abrirDialogo(fala),
        aoConcluir: (comparacoes) =>
          this.concluir(relatorioOrdenacao(nome, pilares.length, comparacoes, puzzle.exigeProva)),
      });
    }
  }

  /**
   * Chefe: três fases na mesma arena. Estourar a mana reinicia só a fase (não a sala).
   * Entre as fases o Rei fala; antes da 3ª ele se gaba com a força bruta; depois da 3ª vêm o
   * Relatório, a fala final e o EndScene.
   */
  private montarTrono(puzzle: PuzzleTsp): void {
    const faseInicial = this.dados.fase ?? 0;
    const ultima = puzzle.fases.length - 1;
    const abrirForcaBruta = () =>
      this.abrirOverlay(CENAS.forcaBruta, {
        retorno: CENAS.sala,
        pontos: puzzle.fases[ultima].pontos,
        aoFechar: () => trono.iniciarFase(ultima),
      } satisfies DadosForcaBruta);
    const trono = new ControladorTrono(this, puzzle, this.heroi, () => possui(progressoAtual.valor, 'bussola'), {
      aoMudar: () => this.publicarHud(),
      aoAbsorver: (fala) => this.abrirDialogo(fala, () => trono.iniciarFase(trono.numeroDaFase)),
      aoVencerFase: (fase, comprimento, pontos) => {
        const proxima = fase + 1;
        if (proxima >= trono.totalDeFases) {
          this.concluir(relatorioTrono(this.def.nome, pontos, comprimento), () =>
            this.abrirDialogo(FALAS.rei_final, () => this.irParaOFinal()),
          );
          return;
        }
        const falaDaFase = FALAS[proxima === trono.totalDeFases - 1 ? 'rei_fase3' : 'rei_fase2'];
        this.abrirDialogo(falaDaFase, () => {
          if (proxima < trono.totalDeFases - 1) {
            trono.iniciarFase(proxima);
            return;
          }
          // A força bruta abre DEPOIS que o diálogo fecha e a sala é retomada.
          abrirForcaBruta();
        });
      },
    }, faseInicial);
    this.trono = trono;
    // Modo Apresentação pulando direto para a última fase: o Rei se gaba e mostra a força bruta.
    if (faseInicial === ultima) {
      this.events.once(Phaser.Scenes.Events.POST_UPDATE, () => this.abrirDialogo(FALAS.rei_fase3, abrirForcaBruta));
    }
  }

  /** F2: menu do Modo Apresentação (revelar, ingênua, pular de sala, sair). */
  private abrirMenuApresentacao(): void {
    const fase = this.trono?.numeroDaFase ?? 0;
    const planos = planosDaSala(this.def, fase);
    const salas = todasAsSalas();
    const destinos = destinosDemo(salas).map((d) => ({
      destino: d,
      rotulo: d.fase === undefined ? obterSala(d.salaId).nome : TEXTOS.apresentacao.fase(obterSala(d.salaId).nome, d.fase + 1),
    }));
    this.abrirOverlay(CENAS.apresentacao, {
      retorno: CENAS.sala,
      podeRevelar: planos !== null && !this.encerrada,
      podeIngenua: planos?.ingenuo != null && !this.encerrada,
      destinos,
      aoFechar: (escolha) => this.tratarEscolha(escolha),
    } satisfies DadosApresentacao);
  }

  private tratarEscolha(escolha: EscolhaApresentacao | null): void {
    if (!escolha) return;
    this.registry.set(REGISTRO_APRESENTACAO, escolha.tipo !== 'sair');
    const planos = planosDaSala(this.def, this.trono?.numeroDaFase ?? 0);
    switch (escolha.tipo) {
      case 'sair':
        return;
      case 'ir': {
        const { salaId, fase } = escolha.destino;
        progressoAtual.atualizar((p) => progressoParaDemo(p, todasAsSalas(), salaId));
        this.trocarDeSala({ salaId, fase });
        return;
      }
      case 'revelar':
        if (planos) this.executarPlano(planos.otimo);
        return;
      case 'ingenua':
        if (planos?.ingenuo) this.executarPlano(planos.ingenuo);
    }
  }

  /** Reproduz um plano pelas regras da sala, com animação; a entrada fica bloqueada até ele acabar. */
  private executarPlano(plano: Plano): void {
    const atraso = atrasoDoPasso(passosDoPlano(plano, this.def));
    const fim = () => {
      this.demoRodando = false;
    };
    this.demoRodando = true;
    this.prompt.setVisible(false);
    switch (plano.tipo) {
      case 'busca':
        this.busca?.executarPolitica(plano.politica, atraso, fim);
        return;
      case 'ordenacao':
        this.ordenacao?.executarOps(plano.ops, atraso, fim);
        return;
      case 'lacos':
        this.oficina?.executarUsos(plano.usos, atraso, () => {
          fim();
          if (this.oficina) this.abrirOverlay(CENAS.alavanca, this.oficina.dadosDaAlavanca(CENAS.sala));
        });
        return;
      case 'previsao':
        fim();
        this.previsao?.revelar(plano.palpite);
        return;
      case 'troco': {
        fim();
        const dados = this.mercado?.dadosDoBalcao(CENAS.sala, { moedas: plano.moedas, atrasoMs: atraso });
        if (dados) this.abrirOverlay(CENAS.balcao, dados);
        return;
      }
      case 'mochila': {
        fim();
        const dados = this.mercado?.dadosDaMochila(CENAS.sala, { quantidades: plano.quantidades, atrasoMs: atraso });
        if (dados) this.abrirOverlay(CENAS.mochila, dados);
        return;
      }
      case 'tsp':
        this.trono?.executarOrdem(plano.ordem, atraso, fim);
    }
  }

  private irParaOFinal(): void {
    this.scene.stop(CENAS.ui);
    this.scene.start(CENAS.fim);
  }

  /** Vila: portas seladas até a masmorra anterior acabar, e um selo sobre as já vencidas. */
  private aplicarTrancasESelos(): void {
    const p = progressoAtual.valor;
    for (const [simbolo, requisito] of Object.entries(this.def.trancas ?? {})) {
      const porta = this.porta(simbolo);
      if (porta && !concluiu(p, requisito)) {
        porta.imagem.setTexture(TEXTURAS.portaTrancada);
        this.portasSeladas.push(porta);
      }
    }
    for (const [simbolo, salaFinal] of Object.entries(this.def.selos ?? {})) {
      const porta = this.porta(simbolo);
      if (porta && concluiu(p, salaFinal)) {
        criarTexto(this, porta.imagem.x, porta.imagem.y - SALA_VISUAL.alturaSelo, TEXTOS.hud.selo, SALA_VISUAL.fonteSelo, CORES_UI.destaque)
          .setResolution(TILE.escala)
          .setOrigin(0.5)
          .setDepth(CAMADAS.prompt);
      }
    }
  }

  private porta(simbolo: string): ObjetoInterativo | null {
    return this.objetos.find((o) => o.entidade.tipo === 'porta' && o.entidade.simbolo === simbolo) ?? null;
  }

  private objetosDoTipo(tipo: TipoEntidade): ObjetoInterativo[] {
    return this.objetos.filter((o) => o.entidade.tipo === tipo);
  }

  /** Mostra a fala de entrada da sala uma vez por sessão (e não em salas já vencidas). */
  private mostrarIntroducao(): void {
    const { falaEntrada } = this.def;
    const vistas: Set<string> = this.registry.get(REGISTRO_INTROS) ?? new Set<string>();
    const pulouParaFase = (this.dados.fase ?? 0) > 0;
    if (!falaEntrada || pulouParaFase || vistas.has(this.def.id) || concluiu(progressoAtual.valor, this.def.id)) return;
    vistas.add(this.def.id);
    this.registry.set(REGISTRO_INTROS, vistas);
    // Espera o primeiro quadro: pausar a cena dentro do create a deixaria sem desenhar.
    this.events.once(Phaser.Scenes.Events.POST_UPDATE, () => this.abrirDialogo(FALAS[falaEntrada]));
  }

  /**
   * Acha o alvo do E (objeto mais próximo, sem contar pilares) e o do J (pilar mais próximo,
   * só com a Espada numa sala com Altar da Fusão). O prompt mostra o do E; sem ele, o do J.
   * Pilares ficam fora do E porque, no corredor, pilar e altar ficam à mesma distância do herói.
   */
  private atualizarPrompt(): { alvo: ObjetoInterativo | null; pilar: ObjetoInterativo | null } {
    const alvo = this.maisProximo(this.objetos.filter((o) => !o.aberto && o.entidade.tipo !== 'pilar'));
    const pilar = this.espadaAtiva() ? this.maisProximo(this.objetosDoTipo('pilar')) : null;
    const mostrado = alvo ?? pilar;
    this.prompt.setVisible(mostrado !== null);
    if (mostrado) {
      this.prompt.setText(TEXTOS.prompts[mostrado.entidade.tipo]);
      // Mantém o prompt inteiro dentro do mapa (portas na borda cortariam o texto).
      const metade = this.prompt.width / 2;
      const x = limitar(mostrado.imagem.x, metade, this.larguraMapa - metade);
      const altura = mostrado.entidade.tipo === 'pilar' ? INTERACAO.alturaPromptPilar : INTERACAO.alturaPrompt;
      this.prompt.setPosition(x, mostrado.imagem.y - altura);
    }
    return { alvo, pilar };
  }

  private maisProximo(candidatos: readonly ObjetoInterativo[]): ObjetoInterativo | null {
    const indice = indiceMaisProximo(
      { x: this.heroi.x, y: this.heroi.y },
      candidatos.map((o) => ({ x: o.imagem.x, y: o.imagem.y })),
      INTERACAO.raio,
    );
    return indice === null ? null : candidatos[indice];
  }

  /**
   * A Espada só divide onde dá para fundir de volta: com o Altar da Fusão na sala.
   * Sem ele (2.1/2.2 rejogadas), trocas entre segmentos ficariam bloqueadas para sempre.
   */
  private espadaAtiva(): boolean {
    return (
      this.ordenacao !== null &&
      possui(progressoAtual.valor, 'espada') &&
      this.objetosDoTipo('fusao').length > 0
    );
  }

  private interagir(alvo: ObjetoInterativo): void {
    const { entidade } = alvo;
    switch (entidade.tipo) {
      case 'porta':
        if (alvo === this.saidaTrancada) {
          this.abrirDialogo(FALAS[FALA_DA_SAIDA[this.def.puzzle!.tipo]]);
          return;
        }
        if (this.portasSeladas.includes(alvo)) {
          this.abrirDialogo(FALAS.porta_selada);
          return;
        }
        this.trocarDeSala({ salaId: entidade.destino!, origemId: this.def.id });
        return;
      case 'npc':
      case 'placa':
        this.abrirDialogo(FALAS[entidade.fala!]);
        return;
      case 'mercador':
        this.falarComQuemConcede(entidade);
        return;
      case 'balcao': {
        const dados = this.mercado?.dadosDoBalcao(CENAS.sala);
        if (dados) this.abrirOverlay(CENAS.balcao, dados);
        return;
      }
      case 'mochila': {
        const dados = this.mercado?.dadosDaMochila(CENAS.sala);
        if (dados) this.abrirOverlay(CENAS.mochila, dados);
        return;
      }
      case 'balanca':
      case 'fusao':
        if (this.ordenacao) {
          this.abrirOverlay(CENAS.pilares, this.ordenacao.dadosDoAltar(entidade.tipo, CENAS.sala));
        }
        return;
      case 'encaixe':
      case 'pedestal':
        this.oficina?.usar(alvo.imagem);
        return;
      case 'alavanca':
        if (this.oficina) this.abrirOverlay(CENAS.alavanca, this.oficina.dadosDaAlavanca(CENAS.sala));
        return;
      case 'mostrador':
        if (this.previsao) this.abrirOverlay(CENAS.mostrador, this.previsao.dadosDoMostrador(CENAS.sala));
        return;
      case 'pilar':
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

  /**
   * NPC que entrega um item (o Mercador e a Bússola): na primeira conversa, a fala e depois o item;
   * nas seguintes, só a fala de "já te dei".
   */
  private falarComQuemConcede(entidade: Entidade): void {
    const concessao = this.def.concedeAoFalar?.[entidade.simbolo];
    if (!concessao) {
      this.abrirDialogo(FALAS[entidade.fala!]);
      return;
    }
    if (possui(progressoAtual.valor, concessao.item)) {
      this.abrirDialogo(FALAS[concessao.falaDepois]);
      return;
    }
    this.abrirDialogo(FALAS[entidade.fala!], () => {
      progressoAtual.atualizar((p) => concederItem(p, concessao.item));
      this.publicarHud();
      const falaItem = FALA_DO_ITEM[concessao.item];
      if (falaItem) this.abrirDialogo(FALAS[falaItem]);
    });
  }

  private abrirBauComum(alvo: ObjetoInterativo): void {
    alvo.aberto = true;
    alvo.imagem.setTexture(TEXTURAS.bauAberto);
    if (alvo.entidade.fala) {
      this.abrirDialogo(FALAS[alvo.entidade.fala]);
    }
  }

  /**
   * Sala vencida: registra a marca, concede o item, destranca a saída e abre o Relatório.
   * `depois` roda quando o Relatório (e a fala do item, se houver) fecha.
   */
  private concluir(relatorio: DadosRelatorio, depois?: () => void): void {
    const { concedeItem, id } = this.def;
    const ganhouItem = concedeItem !== undefined && !possui(progressoAtual.valor, concedeItem);
    // No Modo Apresentação as marcas e conclusões não vão para o save (só o item, para seguir a demo).
    const demo = this.registry.get(REGISTRO_APRESENTACAO) === true;
    progressoAtual.atualizar((p) => {
      const concluido = demo ? p : registrarConclusao(p, id, relatorio.marca, relatorio.classes, relatorio.marcaMaiorEMelhor);
      return concedeItem ? concederItem(concluido, concedeItem) : concluido;
    });
    this.publicarHud();
    this.destrancarSaida();

    const falaItem = ganhouItem ? FALA_DO_ITEM[concedeItem] : undefined;
    this.abrirOverlay(CENAS.grimorio, {
      retorno: CENAS.sala,
      modo: 'relatorio',
      relatorio,
      aoFechar: falaItem ? () => this.abrirDialogo(FALAS[falaItem], depois) : depois,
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
      duration: SALA_VISUAL.duracaoPorta,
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
      fillAlpha: SALA_VISUAL.alfaEscuro,
      duration: SALA_VISUAL.duracaoEscurecer,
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
    this.trocarDeSala({ salaId: this.def.id });
  }

  /** Troca (ou reinicia) a sala com fade; ignora pedidos repetidos durante o fade. */
  private trocarDeSala(dados: DadosSala): void {
    if (this.transicionando) return;
    this.transicionando = true;
    this.heroi.setVelocity(0, 0);
    this.cameras.main.fadeOut(SALA_VISUAL.duracaoFade);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.restart(dados satisfies DadosSala),
    );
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
      this.trono?.recursoHud() ??
      (this.def.recurso && this.recurso
        ? { rotulo: TEXTOS.recursos[this.def.recurso.tipo], atual: this.recurso.atual, maximo: this.recurso.maximo }
        : undefined);
    const itens = ITENS_NA_HUD.filter((i) => possui(progressoAtual.valor, i)).map((i) => TEXTOS.itens[i]);
    const painel = this.oficina?.painel() ?? this.previsao?.painel() ?? this.trono?.painel();
    const objetivo = objetivoDaSala(this.def) ?? undefined;
    this.registry.set(REGISTRO_HUD, { nomeSala: this.def.nome, recurso, itens, painel, objetivo } satisfies DadosHud);
  }
}

/** Centro, em pixels de mundo, de uma célula da grade. */
function centro(c: Celula): { x: number; y: number } {
  return { x: c.col * TILE.tamanho + TILE.tamanho / 2, y: c.lin * TILE.tamanho + TILE.tamanho / 2 };
}
