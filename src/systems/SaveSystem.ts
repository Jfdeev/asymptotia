import { SAVE } from '../config';

/** Subconjunto da API de Storage usado pelo jogo (facilita testes com um falso). */
export interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
  removeItem(chave: string): void;
}

export const VERSAO_SAVE = 1;

export interface DadosSave {
  readonly versao: typeof VERSAO_SAVE;
  readonly salaAtual: string;
  readonly salasConcluidas: readonly string[];
}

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

  carregar(): DadosSave | null {
    try {
      const bruto = this.obterArmazenamento().getItem(this.chave);
      if (bruto === null) {
        return null;
      }
      const dados: unknown = JSON.parse(bruto);
      return saveValido(dados) ? dados : null;
    } catch {
      return null;
    }
  }

  /** Retorna true se conseguiu gravar. */
  salvar(dados: Omit<DadosSave, 'versao'>): boolean {
    const completo: DadosSave = { versao: VERSAO_SAVE, ...dados };
    try {
      this.obterArmazenamento().setItem(this.chave, JSON.stringify(completo));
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

function saveValido(dados: unknown): dados is DadosSave {
  if (typeof dados !== 'object' || dados === null) {
    return false;
  }
  const d = dados as Record<string, unknown>;
  return (
    d.versao === VERSAO_SAVE &&
    typeof d.salaAtual === 'string' &&
    Array.isArray(d.salasConcluidas) &&
    d.salasConcluidas.every((s) => typeof s === 'string')
  );
}

/** Instância compartilhada pelas cenas. */
export const saveSystem = new SaveSystem();
