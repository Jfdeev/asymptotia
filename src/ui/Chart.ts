import Phaser from 'phaser';
import { HUD } from '../config';
import type { DadosGrafico } from '../systems/relatorios';
import { type Escala, escalaLinear, escalaLog, espacarMarcas, marcasEixo, potenciasDe10, rotuloCompacto } from './escalas';
import { CORES_UI, criarTexto } from './widgets';

const ESTILO = {
  /** Cabe "100 mil" na fonte pequena. */
  margemEsquerda: 52,
  margemInferior: 26,
  folgaY: 1.1,
  marcas: 4,
  /** No eixo log, no máximo estas marcas (k! passa de 10¹²). */
  marcasLog: 7,
  amostras: 120,
  raioPonto: 5,
  espessuraCurva: 2,
  corEixo: 0x8d86a8,
  corPonto: 0xf4c430,
  legendaLinha: 18,
  legendaTraco: 16,
} as const;

/**
 * Desenha curvas de complexidade (eixos, rótulos, legenda) e destaca o resultado do jogador.
 * (x, y) é o canto superior esquerdo da área total, incluindo eixos e legenda.
 */
export function desenharGrafico(
  cena: Phaser.Scene,
  x: number,
  y: number,
  largura: number,
  altura: number,
  dados: DadosGrafico,
): void {
  const legendaAltura = dados.curvas.length * ESTILO.legendaLinha;
  const area = {
    esquerda: x + ESTILO.margemEsquerda,
    direita: x + largura,
    topo: y,
    base: y + altura - ESTILO.margemInferior - legendaAltura,
  };

  const yMax = Math.ceil(
    Math.max(dados.ponto?.y ?? 0, ...dados.curvas.map((c) => c.f(dados.xMax))) * ESTILO.folgaY,
  );
  const escX = escalaLinear(0, dados.xMax, area.esquerda, area.direita);
  const escY: Escala =
    dados.escalaY === 'log'
      ? escalaLog(1, yMax, area.base, area.topo)
      : escalaLinear(0, yMax, area.base, area.topo);

  const g = cena.add.graphics();
  desenharEixos(cena, g, area, dados, escX, escY, yMax);

  for (const curva of dados.curvas) {
    g.lineStyle(ESTILO.espessuraCurva, curva.cor);
    g.beginPath();
    for (let k = 0; k <= ESTILO.amostras; k++) {
      const vx = Math.max(1, (dados.xMax * k) / ESTILO.amostras);
      const px = escX(vx);
      const py = Math.max(area.topo, escY(curva.f(vx)));
      if (k === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
  }

  const { ponto } = dados;
  if (ponto) {
    const px = escX(ponto.x);
    const py = escY(ponto.y);
    g.fillStyle(ESTILO.corPonto).fillCircle(px, py, ESTILO.raioPonto);
    g.lineStyle(1, 0xffffff).strokeCircle(px, py, ESTILO.raioPonto);
    const rotulo = criarTexto(cena, px + ESTILO.raioPonto * 2, py, `${ponto.rotulo} (${rotuloCompacto(ponto.y)})`, HUD.fonte.pequena, CORES_UI.destaque).setOrigin(0, 0.5);
    // Sem espaço à direita do ponto, o rótulo vai para a esquerda.
    if (rotulo.x + rotulo.width > area.direita) rotulo.setX(px - ESTILO.raioPonto * 2).setOrigin(1, 0.5);
  }

  dados.curvas.forEach((curva, i) => {
    const ly = area.base + ESTILO.margemInferior + i * ESTILO.legendaLinha + ESTILO.legendaLinha / 2;
    g.lineStyle(ESTILO.espessuraCurva, curva.cor).lineBetween(area.esquerda, ly, area.esquerda + ESTILO.legendaTraco, ly);
    criarTexto(cena, area.esquerda + ESTILO.legendaTraco + 6, ly, curva.rotulo, HUD.fonte.pequena).setOrigin(0, 0.5);
  });
}

function desenharEixos(
  cena: Phaser.Scene,
  g: Phaser.GameObjects.Graphics,
  area: { esquerda: number; direita: number; topo: number; base: number },
  dados: DadosGrafico,
  escX: Escala,
  escY: Escala,
  yMax: number,
): void {
  g.lineStyle(1, ESTILO.corEixo);
  g.lineBetween(area.esquerda, area.base, area.direita, area.base);
  g.lineBetween(area.esquerda, area.base, area.esquerda, area.topo);

  const pequena = HUD.fonte.pequena;
  for (const m of marcasEixo(dados.xMax, ESTILO.marcas)) {
    g.lineBetween(escX(m), area.base, escX(m), area.base + 3);
    criarTexto(cena, escX(m), area.base + 4, rotuloCompacto(m), pequena, CORES_UI.apagado).setOrigin(0.5, 0);
  }
  const marcasY =
    dados.escalaY === 'log' ? espacarMarcas(potenciasDe10(yMax), ESTILO.marcasLog) : marcasEixo(yMax, ESTILO.marcas);
  for (const m of marcasY) {
    g.lineBetween(area.esquerda - 3, escY(m), area.esquerda, escY(m));
    criarTexto(cena, area.esquerda - 5, escY(m), rotuloCompacto(m), pequena, CORES_UI.apagado).setOrigin(1, 0.5);
  }
  criarTexto(cena, area.direita, area.base - 4, dados.rotuloX, pequena, CORES_UI.apagado).setOrigin(1, 1);
  // Acima da área, para não encostar no rótulo da marca mais alta do eixo y.
  criarTexto(cena, area.esquerda + 4, area.topo - 2, dados.rotuloY, pequena, CORES_UI.apagado).setOrigin(0, 1);
}
