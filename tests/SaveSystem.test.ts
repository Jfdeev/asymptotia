import { describe, expect, it } from 'vitest';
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
  it('sem save, carregar retorna null', () => {
    const { save } = criar();
    expect(save.carregar()).toBeNull();
    expect(save.existe()).toBe(false);
  });

  it('salva e carrega com a versão atual', () => {
    const { save } = criar();
    expect(save.salvar({ salaAtual: 'vila', salasConcluidas: ['m1_s1'] })).toBe(true);
    expect(save.carregar()).toEqual({ versao: VERSAO_SAVE, salaAtual: 'vila', salasConcluidas: ['m1_s1'] });
    expect(save.existe()).toBe(true);
  });

  it('apaga o save', () => {
    const { save } = criar();
    save.salvar({ salaAtual: 'vila', salasConcluidas: [] });
    save.apagar();
    expect(save.carregar()).toBeNull();
  });

  it.each([
    ['JSON inválido', '{nao é json'],
    ['não objeto', '42'],
    ['null', 'null'],
    ['versão diferente', JSON.stringify({ versao: 999, salaAtual: 'vila', salasConcluidas: [] })],
    ['salaAtual ausente', JSON.stringify({ versao: VERSAO_SAVE, salasConcluidas: [] })],
    ['salasConcluidas inválida', JSON.stringify({ versao: VERSAO_SAVE, salaAtual: 'vila', salasConcluidas: [1] })],
  ])('ignora save corrompido (%s)', (_caso, bruto) => {
    const { armazenamento, save } = criar();
    armazenamento.setItem(CHAVE, bruto);
    expect(save.carregar()).toBeNull();
  });

  it('não quebra quando o armazenamento lança exceções', () => {
    const { save } = criar(quebrado);
    expect(save.salvar({ salaAtual: 'vila', salasConcluidas: [] })).toBe(false);
    expect(save.carregar()).toBeNull();
    expect(() => save.apagar()).not.toThrow();
    expect(save.existe()).toBe(false);
  });

  it('não quebra quando nem o acesso ao armazenamento é permitido', () => {
    const save = new SaveSystem(() => {
      throw new Error('localStorage bloqueado');
    }, CHAVE);
    expect(save.salvar({ salaAtual: 'vila', salasConcluidas: [] })).toBe(false);
    expect(save.carregar()).toBeNull();
    expect(() => save.apagar()).not.toThrow();
  });
});
