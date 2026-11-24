import { describe, expect, it } from 'vitest';
import { progressoInicial, registrarConclusao } from '../src/systems/progresso';
import { ProgressoAtual } from '../src/systems/ProgressoAtual';
import { type Armazenamento, SaveSystem, VERSAO_SAVE } from '../src/systems/SaveSystem';

class ArmazenamentoFalso implements Armazenamento {
  readonly dados = new Map<string, string>();
  getItem(chave: string): string | null {
    return this.dados.get(chave) ?? null;
  }
  setItem(chave: string, valor: string): void {
    this.dados.set(chave, valor);
  }
  removeItem(chave: string): void {
    this.dados.delete(chave);
  }
}

const quebrado: Armazenamento = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
  removeItem: () => {
    throw new Error('SecurityError');
  },
};

const CHAVE = 'teste.save';

function criar(armazenamento: Armazenamento = new ArmazenamentoFalso()) {
  return { armazenamento, save: new SaveSystem(() => armazenamento, CHAVE) };
}

describe('SaveSystem', () => {
  const progresso = registrarConclusao(progressoInicial('m1_s2'), 'm1_s1', 5, ['linear']);

  it('sem save, carregar retorna null', () => {
    const { save } = criar();
    expect(save.carregar()).toBeNull();
    expect(save.existe()).toBe(false);
  });

  it('salva com a versão atual e carrega o mesmo progresso', () => {
    const { armazenamento, save } = criar();
    expect(save.salvar(progresso)).toBe(true);
    expect(JSON.parse(armazenamento.getItem(CHAVE)!).versao).toBe(VERSAO_SAVE);
    expect(save.carregar()).toEqual(progresso);
    expect(save.existe()).toBe(true);
  });

  it('migra o save v1 do M0, completando os campos novos', () => {
    const { armazenamento, save } = criar();
    armazenamento.setItem(CHAVE, JSON.stringify({ versao: 1, salaAtual: 'vila', salasConcluidas: ['x'] }));
    expect(save.carregar()).toEqual({
      salaAtual: 'vila',
      salasConcluidas: ['x'],
      itens: ['grimorio'],
      melhores: {},
      bestiario: [],
    });
  });

  it('aceita todos os itens do jogo, incluindo a Espada Divisora', () => {
    const { save } = criar();
    const comItens = { ...progresso, itens: ['grimorio', 'lanterna', 'espada'] as const };
    save.salvar(comItens);
    expect(save.carregar()).toEqual(comItens);
  });

  it('apaga o save', () => {
    const { save } = criar();
    save.salvar(progresso);
    save.apagar();
    expect(save.carregar()).toBeNull();
  });

  const v2 = (extra: object) => JSON.stringify({ versao: VERSAO_SAVE, ...progressoInicial('vila'), ...extra });
  it.each([
    ['JSON inválido', '{nao é json'],
    ['não objeto', '42'],
    ['null', 'null'],
    ['versão diferente', v2({ versao: 999 })],
    ['salaAtual ausente', v2({ salaAtual: undefined })],
    ['salasConcluidas inválida', v2({ salasConcluidas: [1] })],
    ['item desconhecido', v2({ itens: ['espada_lendaria'] })],
    ['classe desconhecida', v2({ bestiario: ['O(n^3)'] })],
    ['melhores não numéricos', v2({ melhores: { m1_s1: 'cinco' } })],
    ['melhores como lista', v2({ melhores: [1] })],
  ])('ignora save corrompido (%s)', (_caso, bruto) => {
    const { armazenamento, save } = criar();
    armazenamento.setItem(CHAVE, bruto);
    expect(save.carregar()).toBeNull();
  });

  it('não quebra quando o armazenamento lança exceções', () => {
    const { save } = criar(quebrado);
    expect(save.salvar(progresso)).toBe(false);
    expect(save.carregar()).toBeNull();
    expect(() => save.apagar()).not.toThrow();
    expect(save.existe()).toBe(false);
  });

  it('não quebra quando nem o acesso ao armazenamento é permitido', () => {
    const save = new SaveSystem(() => {
      throw new Error('localStorage bloqueado');
    }, CHAVE);
    expect(save.salvar(progresso)).toBe(false);
    expect(save.carregar()).toBeNull();
    expect(() => save.apagar()).not.toThrow();
  });
});

describe('ProgressoAtual', () => {
  it('novo jogo apaga o save e volta ao início', () => {
    const { armazenamento, save } = criar();
    save.salvar(progressoInicial('m1_s3'));
    const atual = new ProgressoAtual(save);
    atual.novoJogo();
    expect(atual.valor).toEqual(progressoInicial('vila'));
    expect(armazenamento.getItem(CHAVE)).toBeNull();
  });

  it('continuar carrega o save; sem save mantém o estado e retorna false', () => {
    const { save } = criar();
    const atual = new ProgressoAtual(save);
    expect(atual.continuar()).toBe(false);
    save.salvar(progressoInicial('m1_s2'));
    expect(atual.continuar()).toBe(true);
    expect(atual.valor.salaAtual).toBe('m1_s2');
  });

  it('atualizar muda a memória e persiste', () => {
    const { save } = criar();
    const atual = new ProgressoAtual(save);
    atual.atualizar((p) => ({ ...p, salaAtual: 'm1_s1' }));
    expect(atual.valor.salaAtual).toBe('m1_s1');
    expect(save.carregar()?.salaAtual).toBe('m1_s1');
  });

  it('se o save falhar, a memória continua valendo', () => {
    const atual = new ProgressoAtual(new SaveSystem(() => quebrado, CHAVE));
    atual.atualizar((p) => ({ ...p, salaAtual: 'm1_s4' }));
    expect(atual.valor.salaAtual).toBe('m1_s4');
  });
});
