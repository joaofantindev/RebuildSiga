/**
 * Responsabilidade única: calcular média e situação final.
 * @sdd SPEC-002 / CA-002.3, CA-002.4
 */
import type { Nota } from './value-objects.js';
import { PercentualFrequencia, type Frequencia } from './value-objects.js';

export type Situacao = 'aprovado' | 'reprovado' | 'recuperacao';

export const NOTA_APROVACAO = 6;
export const FREQUENCIA_MINIMA = 75;

export interface ResultadoFinal {
  media: number;
  frequencia: number;
  situacao: Situacao;
}

export class CalculadoraMedia {
  /** Média aritmética dos 4 bimestres (RF-002.3). */
  calcular(notas: readonly Nota[]): number {
    if (notas.length === 0) return 0;
    const soma = notas.reduce((acc, n) => acc + n.valor, 0);
    return soma / notas.length;
  }

  /** @sdd CA-002.4 */
  avaliar(notas: readonly Nota[], frequencia: Frequencia): ResultadoFinal {
    const media = this.calcular(notas);
    const freq = new PercentualFrequencia(frequencia).value;

    let situacao: Situacao;
    if (media >= NOTA_APROVACAO && freq >= FREQUENCIA_MINIMA) {
      situacao = 'aprovado';
    } else if (freq < FREQUENCIA_MINIMA) {
      situacao = 'reprovado';
    } else {
      situacao = 'recuperacao';
    }

    return { media, frequencia: freq, situacao };
  }
}
