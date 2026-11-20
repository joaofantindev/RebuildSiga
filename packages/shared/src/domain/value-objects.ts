/**
 * Value Objects do domínio acadêmico.
 * @sdd SPEC-002
 */

export type Bimestre = 1 | 2 | 3 | 4;
export type Semestre = 1 | 2;
export type Role = 'aluno' | 'professor' | 'coordenador' | 'admin';

export class NotaInvalidaError extends Error {
  constructor(valor: number) {
    super(`Nota ${valor} fora do intervalo [0,10]`);
    this.name = 'NotaInvalidaError';
  }
}

export class BimestreInvalidoError extends Error {
  constructor(bimestre: number) {
    super(`Bimestre ${bimestre} inválido (1..4)`);
    this.name = 'BimestreInvalidoError';
  }
}

/** @sdd CA-002.2 */
export class Nota {
  readonly valor: number;
  readonly bimestre: Bimestre;

  constructor(valor: number, bimestre: number) {
    if (valor < 0 || valor > 10) throw new NotaInvalidaError(valor);
    if (!Number.isInteger(bimestre) || bimestre < 1 || bimestre > 4) {
      throw new BimestreInvalidoError(bimestre);
    }
    this.valor = valor;
    this.bimestre = bimestre as Bimestre;
  }
}

export interface Frequencia {
  aulas: number;
  presencas: number;
}

export class FrequenciaInvalidaError extends Error {
  constructor() {
    super('Frequência inválida: presenças não podem exceder aulas');
    this.name = 'FrequenciaInvalidaError';
  }
}

export class PercentualFrequencia {
  readonly value: number;

  constructor(f: Frequencia) {
    if (f.aulas < 0 || f.presencas < 0 || f.presencas > f.aulas) {
      throw new FrequenciaInvalidaError();
    }
    this.value = f.aulas === 0 ? 100 : (f.presencas / f.aulas) * 100;
  }
}
