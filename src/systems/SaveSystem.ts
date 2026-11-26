import { SAVE } from '../config';
import { type ClasseBestiario, type Item, ORDEM_BESTIARIO, type Progresso } from './progresso';

/** Subconjunto da API de Storage usado pelo jogo (facilita testes com um falso). */
export interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

/**
 * Versão do formato do save.
 * v1 (M0): salaAtual, salasConcluidas. v2 (M1): + itens, melhores, bestiario.
 */
export const VERSAO_SAVE = 2;

const ITENS: readonly Item[] = ['grimorio', 'lanterna', 'espada', 'engrenagemMestra', 'bussola'];

/**
 * Único ponto do jogo que acessa o localStorage.
 * Toda leitura/escrita fica em try/catch: se o navegador bloquear o armazenamento,
 * o jogo segue funcionando, só que sem salvar.
 */
export class SaveSystem {
  constructor(
    private readonly obterArmazenamento: () => Armazenamento = () => globalThis.localStorage,
    private readonly chave: string = SAVE.chave,
  ) {}

  /** Lê o save; formatos antigos são migrados; corrompidos viram null. */
  carregar(): Progresso | null {
    try {
      const bruto = this.obterArmazenamento().getItem(this.chave);
      return bruto === null ? null : lerSave(JSON.parse(bruto));
    } catch {
      return null;
    }
  }

  /** Retorna true se conseguiu gravar. */
  salvar(progresso: Progresso): boolean {
    try {
      this.obterArmazenamento().setItem(this.chave, JSON.stringify({ versao: VERSAO_SAVE, ...progresso }));
      return true;
    } catch {
      return false;
    }
  }

  apagar(): void {
    try {
      this.obterArmazenamento().removeItem(this.chave);
    } catch {
      // Sem armazenamento disponível: não há o que apagar.
    }
  }

  existe(): boolean {
    return this.carregar() !== null;
  }
}

function lerSave(dados: unknown): Progresso | null {
  if (typeof dados !== 'object' || dados === null) return null;
  const d = dados as Record<string, unknown>;
  if (typeof d.salaAtual !== 'string' || !listaDe(d.salasConcluidas, (s) => typeof s === 'string')) return null;

  const base = { salaAtual: d.salaAtual, salasConcluidas: d.salasConcluidas as string[] };
  if (d.versao === 1) {
    return { ...base, itens: ['grimorio'], melhores: {}, bestiario: [] };
  }
  if (
    d.versao !== VERSAO_SAVE ||
    !listaDe(d.itens, (i) => ITENS.includes(i as Item)) ||
    !listaDe(d.bestiario, (c) => ORDEM_BESTIARIO.includes(c as ClasseBestiario)) ||
    !registroDeNumeros(d.melhores)
  ) {
    return null;
  }
  return {
    ...base,
    itens: d.itens as Item[],
    bestiario: d.bestiario as ClasseBestiario[],
    melhores: d.melhores as Record<string, number>,
  };
}

function listaDe(valor: unknown, valido: (x: unknown) => boolean): boolean {
  return Array.isArray(valor) && valor.every(valido);
}

function registroDeNumeros(valor: unknown): boolean {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    !Array.isArray(valor) &&
    Object.values(valor).every((v) => typeof v === 'number' && Number.isFinite(v))
  );
}

/** Instância compartilhada pelas cenas. */
export const saveSystem = new SaveSystem();
