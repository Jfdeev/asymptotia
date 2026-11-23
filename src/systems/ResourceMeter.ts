/**
 * Recurso limitado de uma sala (tocha, energia, mana...).
 * É o coração do design: a estratégia ingênua esgota o recurso quando n cresce.
 */
export class ResourceMeter {
  private restante: number;

  constructor(readonly maximo: number) {
    if (!Number.isInteger(maximo) || maximo <= 0) {
      throw new RangeError(`Máximo do recurso deve ser inteiro positivo; recebido ${maximo}`);
    }
    this.restante = maximo;
  }

  get atual(): number {
    return this.restante;
  }

  get vazio(): boolean {
    return this.restante === 0;
  }

  /** Fração restante, de 0 a 1 (para desenhar a barra). */
  get fracao(): number {
    return this.restante / this.maximo;
  }

  /**
   * Gasta `quantidade` unidades. Se não houver o suficiente, nada é gasto e retorna false.
   */
  consumir(quantidade = 1): boolean {
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
      throw new RangeError(`Quantidade a consumir deve ser inteiro positivo; recebido ${quantidade}`);
    }
    if (quantidade > this.restante) {
      return false;
    }
    this.restante -= quantidade;
    return true;
  }

  reiniciar(): void {
    this.restante = this.maximo;
  }
}
