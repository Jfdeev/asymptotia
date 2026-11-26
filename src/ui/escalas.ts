/** Converte um valor do domínio (dados) para o intervalo de pixels do gráfico. */
export type Escala = (valor: number) => number;

export function escalaLinear(dMin: number, dMax: number, pMin: number, pMax: number): Escala {
  if (dMax === dMin) throw new RangeError('Domínio vazio na escala linear');
  return (v) => pMin + ((v - dMin) / (dMax - dMin)) * (pMax - pMin);
}

/** Escala logarítmica (base 10). O domínio precisa ser positivo; valores ≤ 0 vão para dMin. */
export function escalaLog(dMin: number, dMax: number, pMin: number, pMax: number): Escala {
  if (dMin <= 0 || dMax <= dMin) throw new RangeError('Domínio inválido na escala log');
  const lMin = Math.log10(dMin);
  const lMax = Math.log10(dMax);
  return (v) => pMin + ((Math.log10(Math.max(v, dMin)) - lMin) / (lMax - lMin)) * (pMax - pMin);
}

/** Marcas inteiras igualmente espaçadas de 0 a max (inclusive), no máximo `quantidade` intervalos. */
export function marcasEixo(max: number, quantidade: number): number[] {
  if (max <= 0 || quantidade < 1) return [0];
  const passo = Math.max(1, Math.ceil(max / quantidade));
  const marcas: number[] = [];
  for (let v = 0; v <= max; v += passo) marcas.push(v);
  return marcas;
}

const SUFIXOS = [
  { base: 1e12, sufixo: 'tri' },
  { base: 1e9, sufixo: 'bi' },
  { base: 1e6, sufixo: 'mi' },
  { base: 1e3, sufixo: 'mil' },
] as const;

/** Rótulo curto para o eixo: 950, 1 mil, 10 mil, 1 mi, 2,5 bi. */
export function rotuloCompacto(v: number): string {
  const faixa = SUFIXOS.find((s) => Math.abs(v) >= s.base);
  if (!faixa) return String(v);
  const valor = Math.round((v / faixa.base) * 10) / 10;
  return `${String(valor).replace('.', ',')} ${faixa.sufixo}`;
}

/** No máximo `limite` marcas, pulando de forma regular e mantendo a primeira (ex.: 1, 100, 10 mil…). */
export function espacarMarcas(marcas: readonly number[], limite: number): number[] {
  const passo = Math.ceil(marcas.length / limite);
  return marcas.filter((_, i) => i % passo === 0);
}

/** Marcas do eixo logarítmico: 1, 10, 100, ... até max. */
export function potenciasDe10(max: number): number[] {
  const marcas: number[] = [];
  for (let v = 1; v <= max; v *= 10) marcas.push(v);
  return marcas;
}

const EXPOENTES = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];

/** Números enormes (contagens de rotas): até 1 tri usa rotuloCompacto; acima, "7,8 × 10²⁴". */
export function numeroGrande(v: number): string {
  if (Math.abs(v) < 1e15) return rotuloCompacto(v);
  const expoente = Math.floor(Math.log10(Math.abs(v)));
  const mantissa = Math.round((v / 10 ** expoente) * 10) / 10;
  const sobrescrito = [...String(expoente)].map((d) => EXPOENTES[Number(d)]).join('');
  return `${String(mantissa).replace('.', ',')} × 10${sobrescrito}`;
}

/** Recursos inteiros como estão; a mana (distância) com uma casa, em pt-BR. */
export function formatarRecurso(v: number): string {
  return Number.isInteger(v) ? String(v) : v.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
