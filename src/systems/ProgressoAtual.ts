import { type Progresso, progressoInicial } from './progresso';
import { SALA_INICIAL } from './RoomManager';
import { saveSystem, type SaveSystem } from './SaveSystem';

/**
 * Progresso da partida em memória. Toda mudança é persistida em seguida,
 * mas a memória é a fonte da verdade: se o save falhar, a partida continua.
 */
export class ProgressoAtual {
  private atual: Progresso;

  constructor(private readonly save: SaveSystem) {
    this.atual = progressoInicial(SALA_INICIAL);
  }

  get valor(): Progresso {
    return this.atual;
  }

  novoJogo(): void {
    this.save.apagar();
    this.atual = progressoInicial(SALA_INICIAL);
  }

  /** Carrega o save; retorna false (e mantém o estado) se não houver save válido. */
  continuar(): boolean {
    const carregado = this.save.carregar();
    if (carregado === null) return false;
    this.atual = carregado;
    return true;
  }

  atualizar(transformar: (p: Progresso) => Progresso): void {
    this.atual = transformar(this.atual);
    this.save.salvar(this.atual);
  }
}

export const progressoAtual = new ProgressoAtual(saveSystem);
