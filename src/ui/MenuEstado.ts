/** Estado de um menu vertical navegável por teclado (seleção circular). */
export class MenuEstado {
  private atual = 0;

  constructor(readonly total: number) {
    if (!Number.isInteger(total) || total <= 0) {
      throw new RangeError(`Menu precisa de pelo menos 1 opção; recebido ${total}`);
    }
  }

  get indice(): number {
    return this.atual;
  }

  /** Move a seleção `delta` posições, dando a volta nas pontas. */
  mover(delta: number): number {
    this.atual = (((this.atual + delta) % this.total) + this.total) % this.total;
    return this.atual;
  }
}
