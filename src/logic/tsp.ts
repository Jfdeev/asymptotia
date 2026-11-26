import { mulberry32 } from './aleatorio';

/**
 * Chefe — Trono do Rei Exponencial: o problema do caixeiro-viajante (TSP).
 *
 * Sair do trono (ponto 0), tocar todos os cristais (1..k) e voltar. Há k!/2 rotas distintas;
 * testar todas (força bruta) explode. Held-Karp (programação dinâmica) acha o ótimo em O(k²·2ᵏ):
 * ainda exponencial, mas viável para k ≤ 12. O vizinho mais próximo é rápido e às vezes erra.
 * Verificar o comprimento de UMA rota é O(k); encontrar a melhor não tem algoritmo eficiente conhecido.
 */

export interface Ponto {
  readonly x: number;
  readonly y: number;
}

/** Tolerância para comparar comprimentos (somas de raízes). */
export const EPSILON = 1e-9;

export function distancia(a: Ponto, b: Ponto): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Comprimento da rota trono → ordem[0] → … → ordem[k−1] → trono. Verificar uma rota é O(k). */
export function comprimentoRota(pontos: readonly Ponto[], ordem: readonly number[]): number {
  let total = 0;
  let anterior = 0;
  for (const i of ordem) {
    total += distancia(pontos[anterior], pontos[i]);
    anterior = i;
  }
  return total + distancia(pontos[anterior], pontos[0]);
}

export function fatorial(n: number): number {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}

/** Rotas distintas com k cristais partindo do trono: k!/2 (uma rota e o seu reverso são a mesma). */
export function rotasDistintas(k: number): number {
  return k <= 1 ? 1 : fatorial(k) / 2;
}

export interface Rota {
  readonly ordem: readonly number[];
  readonly comprimento: number;
}

/**
 * Held-Karp: melhor[S][j] = menor caminho que sai do trono, visita exatamente o conjunto S
 * de cristais e termina em j. Combina subconjuntos menores: O(k²·2ᵏ) em vez de k!.
 */
export function heldKarp(pontos: readonly Ponto[]): Rota {
  const k = pontos.length - 1;
  if (k === 0) return { ordem: [], comprimento: 0 };
  const total = 1 << k;
  const melhor = Array.from({ length: total }, () => new Float64Array(k).fill(Infinity));
  const anterior = Array.from({ length: total }, () => new Int8Array(k).fill(-1));
  for (let j = 0; j < k; j++) melhor[1 << j][j] = distancia(pontos[0], pontos[j + 1]);

  for (let s = 1; s < total; s++) {
    for (let j = 0; j < k; j++) {
      if (!(s & (1 << j)) || melhor[s][j] === Infinity) continue;
      for (let prox = 0; prox < k; prox++) {
        if (s & (1 << prox)) continue;
        const t = s | (1 << prox);
        const custo = melhor[s][j] + distancia(pontos[j + 1], pontos[prox + 1]);
        if (custo < melhor[t][prox] - EPSILON) {
          melhor[t][prox] = custo;
          anterior[t][prox] = j;
        }
      }
    }
  }

  const cheio = total - 1;
  let fim = 0;
  let comprimento = Infinity;
  for (let j = 0; j < k; j++) {
    const c = melhor[cheio][j] + distancia(pontos[j + 1], pontos[0]);
    if (c < comprimento - EPSILON) {
      comprimento = c;
      fim = j;
    }
  }
  const ordem: number[] = [];
  for (let s = cheio, j = fim; j !== -1; ) {
    ordem.unshift(j + 1);
    const p = anterior[s][j];
    s ^= 1 << j;
    j = p;
  }
  return { ordem, comprimento };
}

/** Próximo cristal pela heurística do vizinho mais próximo, a partir de `ultimo` (empate: índice menor). */
export function proximoVizinho(pontos: readonly Ponto[], coletados: ReadonlySet<number>, ultimo: number): number | null {
  let melhor: number | null = null;
  let menor = Infinity;
  for (let i = 1; i < pontos.length; i++) {
    if (coletados.has(i)) continue;
    const d = distancia(pontos[ultimo], pontos[i]);
    if (d < menor - EPSILON) {
      menor = d;
      melhor = i;
    }
  }
  return melhor;
}

/** Rota do vizinho mais próximo: a que a Bússola Gulosa indica, passo a passo. */
export function vizinhoMaisProximo(pontos: readonly Ponto[]): Rota {
  const coletados = new Set<number>();
  const ordem: number[] = [];
  for (let atual = 0, prox = proximoVizinho(pontos, coletados, 0); prox !== null; ) {
    ordem.push(prox);
    coletados.add(prox);
    atual = prox;
    prox = proximoVizinho(pontos, coletados, atual);
  }
  return { ordem, comprimento: comprimentoRota(pontos, ordem) };
}

// ---------------------------------------------------------------------------
// Força bruta (o Rei se gaba)
// ---------------------------------------------------------------------------

/** Próxima permutação em ordem lexicográfica, no lugar. false quando acabou. */
export function proximaPermutacao(a: number[]): boolean {
  let i = a.length - 2;
  while (i >= 0 && a[i] >= a[i + 1]) i--;
  if (i < 0) return false;
  let j = a.length - 1;
  while (a[j] <= a[i]) j--;
  [a[i], a[j]] = [a[j], a[i]];
  for (let l = i + 1, h = a.length - 1; l < h; l++, h--) [a[l], a[h]] = [a[h], a[l]];
  return true;
}

/**
 * Testa as rotas uma a uma, em lotes (a cena chama `avancar` a cada quadro).
 * Pula a rota espelhada (primeiro > último): conta exatamente k!/2 rotas.
 */
export class ForcaBruta {
  private readonly perm: number[];
  private readonly d: number[][];
  private acabou = false;
  avaliadas = 0;
  melhor = Infinity;

  constructor(pontos: readonly Ponto[]) {
    this.perm = Array.from({ length: pontos.length - 1 }, (_, i) => i + 1);
    this.d = pontos.map((a) => pontos.map((b) => distancia(a, b)));
    this.acabou = this.perm.length === 0;
  }

  get terminou(): boolean {
    return this.acabou;
  }

  /** Percorre até `lote` permutações; devolve quantas rotas (distintas) avaliou. */
  avancar(lote: number): number {
    const { perm, d } = this;
    const k = perm.length;
    let avaliadasAgora = 0;
    for (let n = 0; n < lote && !this.acabou; n++) {
      if (k === 1 || perm[0] < perm[k - 1]) {
        let L = d[0][perm[0]];
        for (let i = 1; i < k; i++) L += d[perm[i - 1]][perm[i]];
        L += d[perm[k - 1]][0];
        if (L < this.melhor) this.melhor = L;
        avaliadasAgora++;
      }
      this.acabou = !proximaPermutacao(perm);
    }
    this.avaliadas += avaliadasAgora;
    return avaliadasAgora;
  }
}

/** Duração legível: "12,9 segundos", "4,2 minutos", "10,1 horas", "3,5 dias", "2.120 anos", "20,0 bilhões de anos". */
export function formatarDuracao(segundos: number): string {
  const faixas: readonly [number, string][] = [
    [365 * 24 * 3600, 'anos'],
    [24 * 3600, 'dias'],
    [3600, 'horas'],
    [60, 'minutos'],
    [1, 'segundos'],
  ];
  const [base, unidade] = faixas.find(([b]) => segundos >= b) ?? faixas[faixas.length - 1];
  const valor = segundos / base;
  // Milhões e bilhões de anos ficam ilegíveis por extenso.
  const grandes: readonly [number, string][] = [
    [1e9, 'bilhões de anos'],
    [1e6, 'milhões de anos'],
  ];
  const grande = unidade === 'anos' ? grandes.find(([b]) => valor >= b) : undefined;
  if (grande) {
    const v = valor / grande[0];
    return `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} ${grande[1]}`;
  }
  const casas = valor >= 100 ? 0 : 1;
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: casas, minimumFractionDigits: casas })} ${unidade}`;
}

// ---------------------------------------------------------------------------
// Fases da arena
// ---------------------------------------------------------------------------

export interface Arena {
  /** Retângulo onde os cristais podem cair (em tiles, inclusive). */
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

/**
 * Posições dos cristais de uma fase, geradas com seed: células inteiras dentro da arena,
 * a pelo menos `espaco` do trono e entre si. Índice 0 é o trono.
 */
export function posicoesDaFase(seed: number, k: number, arena: Arena, trono: Ponto, espaco: number): Ponto[] {
  const rng = mulberry32(seed);
  const pontos: Ponto[] = [trono];
  for (let tentativas = 0; pontos.length <= k; tentativas++) {
    if (tentativas > 10_000) throw new Error(`não coube ${k} cristais com espaço ${espaco}`);
    const p = {
      x: arena.minX + Math.floor(rng() * (arena.maxX - arena.minX + 1)),
      y: arena.minY + Math.floor(rng() * (arena.maxY - arena.minY + 1)),
    };
    if (pontos.every((q) => distancia(p, q) >= espaco)) pontos.push(p);
  }
  return pontos;
}

export type ResultadoColeta = 'ok' | 'estourou';
export type ResultadoVolta = { readonly tipo: 'venceu'; readonly comprimento: number } | { readonly tipo: 'estourou' } | { readonly tipo: 'faltam' };

/**
 * Percurso de uma fase: a ordem de coleta define a rota; a mana é o orçamento de distância.
 * Passar do orçamento (com tolerância) é falha; terminar exatamente nele passa.
 */
export class Percurso {
  private readonly ordem: number[] = [];
  private readonly coletados = new Set<number>();
  private gastoAtual = 0;

  constructor(
    readonly pontos: readonly Ponto[],
    readonly orcamento: number,
  ) {}

  get gasto(): number {
    return this.gastoAtual;
  }

  get restante(): number {
    return Math.max(0, this.orcamento - this.gastoAtual);
  }

  get ultimo(): number {
    return this.ordem[this.ordem.length - 1] ?? 0;
  }

  get completo(): boolean {
    return this.coletados.size === this.pontos.length - 1;
  }

  coletado(i: number): boolean {
    return this.coletados.has(i);
  }

  get rota(): readonly number[] {
    return this.ordem;
  }

  /** Tocar um cristal: entra na rota (se ainda não entrou) e gasta a distância desde o último ponto. */
  coletar(i: number): ResultadoColeta {
    if (i < 1 || i >= this.pontos.length) throw new RangeError(`cristal ${i} não existe`);
    if (!this.coletados.has(i)) {
      this.gastoAtual += distancia(this.pontos[this.ultimo], this.pontos[i]);
      this.ordem.push(i);
      this.coletados.add(i);
    }
    return this.gastoAtual > this.orcamento + EPSILON ? 'estourou' : 'ok';
  }

  /** Tocar o trono: só fecha a rota depois de todos os cristais (o herói começa em cima dele). */
  voltarAoTrono(): ResultadoVolta {
    if (!this.completo) return { tipo: 'faltam' };
    const comprimento = this.gastoAtual + distancia(this.pontos[this.ultimo], this.pontos[0]);
    this.gastoAtual = comprimento;
    return comprimento > this.orcamento + EPSILON ? { tipo: 'estourou' } : { tipo: 'venceu', comprimento };
  }

  /** Para onde a Bússola aponta: o vizinho mais próximo do ÚLTIMO ponto da rota; sem cristais, o trono. */
  alvoDaBussola(): number {
    return proximoVizinho(this.pontos, this.coletados, this.ultimo) ?? 0;
  }
}
