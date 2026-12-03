import { distancia, type Ponto } from './tsp';

/**
 * Projéteis do Rei Exponencial no Trono. Só dificultam o caminho: um acerto empurra e atordoa
 * o herói, mas não gasta mana (a mana continua medindo só a ordem dos cristais).
 * Unidades: pixels de mundo e milissegundos.
 */

export interface Ataque {
  /** Tempo entre dois disparos. */
  readonly intervaloMs: number;
  /** Projéteis por disparo (1 = tiro único; mais = leque). */
  readonly tiros: number;
  /** Ângulo total do leque, em radianos. */
  readonly abertura: number;
  /** Velocidade de cada projétil, em px/s. */
  readonly velocidade: number;
}

export interface Projetil {
  readonly x: number;
  readonly y: number;
  /** Direção unitária. */
  readonly dx: number;
  readonly dy: number;
}

export interface Retangulo {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

/** Direções unitárias de um disparo: centrado no alvo, `tiros` espalhados igualmente pela abertura. */
export function direcoesEmLeque(origem: Ponto, alvo: Ponto, tiros: number, abertura: number): Ponto[] {
  const centro = Math.atan2(alvo.y - origem.y, alvo.x - origem.x);
  return Array.from({ length: tiros }, (_, i) => {
    const angulo = tiros === 1 ? centro : centro - abertura / 2 + (abertura * i) / (tiros - 1);
    return { x: Math.cos(angulo), y: Math.sin(angulo) };
  });
}

/** Projéteis em voo: dispara no ritmo do ataque, move, descarta os que saem da arena e detecta o acerto. */
export class Saraivada {
  private voando: Projetil[] = [];
  private acumuladoMs = 0;

  constructor(
    private readonly ataque: Ataque,
    private readonly origem: Ponto,
    private readonly limites: Retangulo,
  ) {}

  get projeteis(): readonly Projetil[] {
    return this.voando;
  }

  /**
   * Avança `dtMs`: move os projéteis, dispara (no máximo um disparo por chamada, para um quadro
   * longo não despejar uma rajada) e devolve o projétil que acertou o alvo, já removido, ou null.
   */
  avancar(dtMs: number, alvo: Ponto, raioAcerto: number): Projetil | null {
    const passo = (this.ataque.velocidade * dtMs) / 1000;
    this.voando = this.voando
      .map((p) => ({ ...p, x: p.x + p.dx * passo, y: p.y + p.dy * passo }))
      .filter((p) => dentro(p, this.limites));

    this.acumuladoMs += dtMs;
    if (this.acumuladoMs >= this.ataque.intervaloMs) {
      this.acumuladoMs = 0;
      for (const d of direcoesEmLeque(this.origem, alvo, this.ataque.tiros, this.ataque.abertura)) {
        this.voando.push({ x: this.origem.x, y: this.origem.y, dx: d.x, dy: d.y });
      }
    }

    const acerto = this.voando.find((p) => distancia(p, alvo) <= raioAcerto) ?? null;
    if (acerto) this.voando = this.voando.filter((p) => p !== acerto);
    return acerto;
  }

  /** Some com tudo e recomeça a contagem até o próximo disparo. */
  limpar(): void {
    this.voando = [];
    this.acumuladoMs = 0;
  }
}

function dentro(p: Ponto, r: Retangulo): boolean {
  return p.x >= r.minX && p.x <= r.maxX && p.y >= r.minY && p.y <= r.maxY;
}

export interface ConfigGolpe {
  /** Herói sem controle depois do acerto. */
  readonly atordoadoMs: number;
  /** Parte inicial do atordoamento em que o herói é empurrado. */
  readonly empurraoMs: number;
  /** Velocidade do empurrão, em px/s. */
  readonly empurraoVelocidade: number;
  /** Depois do acerto, novos acertos são ignorados por este tempo (> atordoadoMs). */
  readonly invulneravelMs: number;
}

/** Efeito de um acerto no tempo: empurrão, depois parado, depois invulnerável piscando. */
export class Golpe {
  private desde = -Infinity;
  private direcao: Ponto = { x: 0, y: 0 };

  constructor(private readonly config: ConfigGolpe) {}

  /** Registra o acerto (ignorado se ainda invulnerável); `direcao` já unitária, ou zero para só atordoar. */
  atingir(agora: number, direcao: Ponto): boolean {
    if (this.invulneravel(agora)) return false;
    this.desde = agora;
    this.direcao = direcao;
    return true;
  }

  atordoado(agora: number): boolean {
    return agora - this.desde < this.config.atordoadoMs;
  }

  invulneravel(agora: number): boolean {
    return agora - this.desde < this.config.invulneravelMs;
  }

  /** Velocidade imposta ao herói: o empurrão, depois zero; null quando o jogador controla. */
  velocidade(agora: number): Ponto | null {
    if (!this.atordoado(agora)) return null;
    if (agora - this.desde >= this.config.empurraoMs) return { x: 0, y: 0 };
    const v = this.config.empurraoVelocidade;
    return { x: this.direcao.x * v, y: this.direcao.y * v };
  }

  /** Esquece o acerto (fase recomeçou). */
  reiniciar(): void {
    this.desde = -Infinity;
  }
}

/**
 * Direção do empurrão, ou zero se ele levaria o herói para perto de um cristal ainda não tocado:
 * um tiro não pode coletar um cristal fora de hora e estourar a rota do jogador.
 */
export function direcaoSegura(
  heroi: Ponto,
  direcao: Ponto,
  alcance: number,
  perigos: readonly Ponto[],
  raio: number,
): Ponto {
  const destino = { x: heroi.x + direcao.x * alcance, y: heroi.y + direcao.y * alcance };
  const meio = { x: (heroi.x + destino.x) / 2, y: (heroi.y + destino.y) / 2 };
  const arrisca = perigos.some((c) => distancia(c, destino) <= raio || distancia(c, meio) <= raio);
  return arrisca ? { x: 0, y: 0 } : direcao;
}
