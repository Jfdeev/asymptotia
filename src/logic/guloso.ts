/**
 * Masmorra 4 — Mercado do Mercador Guloso.
 *
 * Um algoritmo guloso faz, a cada passo, a escolha que parece melhor agora e nunca volta atrás.
 * Ele é ótimo quando o problema tem:
 * - PROPRIEDADE DA ESCOLHA GULOSA: existe solução ótima que começa pela escolha gulosa;
 * - SUBESTRUTURA ÓTIMA: depois dela, o resto é o mesmo problema, menor.
 * O troco com moedas comuns e a mochila FRACIONÁRIA têm as duas; o troco com moedas
 * "alienígenas" e a mochila 0/1 não têm a primeira — e aí só a programação dinâmica garante o ótimo.
 */

// ---------------------------------------------------------------------------
// Troco
// ---------------------------------------------------------------------------

/** Passo da Bússola no troco: a maior moeda que ainda cabe no que falta, ou null. */
export function passoGulosoTroco(moedas: readonly number[], restante: number): number | null {
  const cabem = moedas.filter((m) => m <= restante);
  return cabem.length === 0 ? null : Math.max(...cabem);
}

/** Troco guloso: repete o passo até zerar. null se travar sem completar o valor. */
export function trocoGuloso(moedas: readonly number[], valor: number): number[] | null {
  const usadas: number[] = [];
  let restante = valor;
  while (restante > 0) {
    const moeda = passoGulosoTroco(moedas, restante);
    if (moeda === null) return null;
    usadas.push(moeda);
    restante -= moeda;
  }
  return usadas;
}

/**
 * Troco ótimo por programação dinâmica: menor[v] = 1 + min(menor[v − m]) sobre as moedas m ≤ v.
 * Devolve as moedas em ordem decrescente, ou null se o valor não pode ser formado.
 */
export function trocoOtimo(moedas: readonly number[], valor: number): number[] | null {
  const menor: number[] = [0];
  const ultima: number[] = [0];
  for (let v = 1; v <= valor; v++) {
    menor[v] = Infinity;
    for (const m of moedas) {
      if (m <= v && menor[v - m] + 1 < menor[v]) {
        menor[v] = menor[v - m] + 1;
        ultima[v] = m;
      }
    }
  }
  if (menor[valor] === Infinity) return null;
  const usadas: number[] = [];
  for (let v = valor; v > 0; v -= ultima[v]) usadas.push(ultima[v]);
  return usadas.sort((a, b) => b - a);
}

export type AvaliacaoTroco =
  | { readonly tipo: 'ok' }
  | { readonly tipo: 'somaErrada'; readonly soma: number }
  | { readonly tipo: 'naoOtimo'; readonly usadas: number; readonly otimo: readonly number[] };

/** Porta do balcão: o troco precisa somar o valor certo com o MENOR número de moedas. */
export function avaliarTroco(dadas: readonly number[], moedas: readonly number[], valor: number): AvaliacaoTroco {
  const soma = dadas.reduce((a, b) => a + b, 0);
  if (soma !== valor) return { tipo: 'somaErrada', soma };
  const otimo = trocoOtimo(moedas, valor)!;
  return dadas.length <= otimo.length ? { tipo: 'ok' } : { tipo: 'naoOtimo', usadas: dadas.length, otimo };
}

// ---------------------------------------------------------------------------
// Mochila
// ---------------------------------------------------------------------------

export interface Item {
  readonly peso: number;
  readonly valor: number;
}

/**
 * Estado da mochila: quanto de cada item foi colocado, em unidades de peso (inteiras).
 * Na 0/1 cada quantidade é 0 ou o peso inteiro do item.
 */
export type Quantidades = readonly number[];

export function pesoTotal(quantidades: Quantidades): number {
  return quantidades.reduce((a, b) => a + b, 0);
}

/** Valor da mochila: cada item vale proporcionalmente ao que foi colocado dele. */
export function valorTotal(itens: readonly Item[], quantidades: Quantidades): number {
  return quantidades.reduce((total, q, i) => total + (itens[i].valor * q) / itens[i].peso, 0);
}

/** Ordem gulosa: maior valor por unidade de peso primeiro; empate pelo índice menor. */
export function ordemGulosa(itens: readonly Item[]): number[] {
  return itens
    .map((_, i) => i)
    .sort((a, b) => itens[b].valor / itens[b].peso - itens[a].valor / itens[a].peso || a - b);
}

/**
 * Passo da Bússola na mochila: o próximo item pela ordem gulosa que ainda pode receber algo.
 * Fracionária: despeja o que couber dele. 0/1: pega o item inteiro se couber; senão pula para o próximo.
 */
export function passoGulosoMochila(
  itens: readonly Item[],
  quantidades: Quantidades,
  capacidade: number,
  fracionaria: boolean,
): { readonly indice: number; readonly quantidade: number } | null {
  const livre = capacidade - pesoTotal(quantidades);
  for (const i of ordemGulosa(itens)) {
    const falta = itens[i].peso - quantidades[i];
    if (falta === 0) continue;
    if (fracionaria && livre > 0) return { indice: i, quantidade: quantidades[i] + Math.min(falta, livre) };
    if (!fracionaria && quantidades[i] === 0 && itens[i].peso <= livre) return { indice: i, quantidade: itens[i].peso };
  }
  return null;
}

/** Mochila gulosa por valor/peso, do zero até a Bússola não ter mais passo. */
export function mochilaGulosa(itens: readonly Item[], capacidade: number, fracionaria: boolean): number[] {
  const q = itens.map(() => 0);
  for (let passo = passoGulosoMochila(itens, q, capacidade, fracionaria); passo; ) {
    q[passo.indice] = passo.quantidade;
    passo = passoGulosoMochila(itens, q, capacidade, fracionaria);
  }
  return q;
}

/**
 * Mochila 0/1 ótima por programação dinâmica: melhor[i][c] = melhor valor usando os
 * primeiros i itens com capacidade c. Devolve as quantidades (0 ou o peso de cada item).
 */
export function mochila01Otima(itens: readonly Item[], capacidade: number): number[] {
  const melhor = Array.from({ length: itens.length + 1 }, () => new Array<number>(capacidade + 1).fill(0));
  itens.forEach(({ peso, valor }, i) => {
    for (let c = 0; c <= capacidade; c++) {
      melhor[i + 1][c] = melhor[i][c];
      if (peso <= c) melhor[i + 1][c] = Math.max(melhor[i + 1][c], melhor[i][c - peso] + valor);
    }
  });
  const q = itens.map(() => 0);
  for (let i = itens.length, c = capacidade; i > 0; i--) {
    if (melhor[i][c] !== melhor[i - 1][c]) {
      q[i - 1] = itens[i - 1].peso;
      c -= itens[i - 1].peso;
    }
  }
  return q;
}

/** Ótimo da sala: na fracionária o guloso por valor/peso É o ótimo; na 0/1, a PD. */
export function mochilaOtima(itens: readonly Item[], capacidade: number, fracionaria: boolean): number[] {
  return fracionaria ? mochilaGulosa(itens, capacidade, true) : mochila01Otima(itens, capacidade);
}

export type AvaliacaoMochila =
  | { readonly tipo: 'ok' }
  | { readonly tipo: 'excesso'; readonly peso: number }
  | { readonly tipo: 'insuficiente'; readonly valor: number; readonly otimo: Quantidades };

/** Porta da mochila: sem passar da capacidade e com valor ≥ exigido. */
export function avaliarMochila(
  itens: readonly Item[],
  quantidades: Quantidades,
  capacidade: number,
  fracionaria: boolean,
  exigido: number,
): AvaliacaoMochila {
  const peso = pesoTotal(quantidades);
  if (peso > capacidade) return { tipo: 'excesso', peso };
  const valor = valorTotal(itens, quantidades);
  return valor >= exigido
    ? { tipo: 'ok' }
    : { tipo: 'insuficiente', valor, otimo: mochilaOtima(itens, capacidade, fracionaria) };
}
