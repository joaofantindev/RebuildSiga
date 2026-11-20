/**
 * Casos de uso — orquestram domínio + portas.
 * @sdd SPEC-002
 */
import { Nota } from './value-objects.js';
import { AcessoNegadoError } from './autorizacao.js';
import type {
  AutorizacaoNota,
  Cache,
  Identidade,
  ReadRepository,
  WriteRepository,
} from './ports.js';

export class ConflitoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConflitoError';
  }
}

export class NaoEncontradoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NaoEncontradoError';
  }
}

export class MatricularAluno {
  constructor(
    private readonly read: ReadRepository,
    private readonly write: WriteRepository,
    private readonly cache: Cache,
  ) {}

  async executar(alunoId: string, turmaId: string): Promise<void> {
    const turma = await this.read.findTurma(turmaId);
    if (!turma || !turma.ativa) {
      throw new ConflitoError('Turma inexistente ou inativa');
    }

    const existente = await this.write.findMatricula(alunoId, turmaId);
    /** @sdd CA-002.1 */
    if (existente) throw new ConflitoError('Aluno já matriculado nesta turma');

    /** @sdd CA-002.5 */
    const count = await this.read.countMatriculas(turmaId);
    if (count >= turma.capacidade) {
      throw new ConflitoError('Turma cheia');
    }

    await this.write.saveMatricula({
      id: crypto.randomUUID(),
      alunoId,
      turmaId,
      status: 'ativa',
    });

    /** @sdd CA-004.2 */
    await this.cache.invalidate('siga:turma:');
    await this.cache.invalidate('siga:matricula:');
  }
}

export class LancarNota {
  constructor(
    private readonly read: ReadRepository,
    private readonly write: WriteRepository,
    private readonly autorizacao: AutorizacaoNota,
    private readonly cache: Cache,
  ) {}

  async executar(
    identidade: Identidade,
    matriculaId: string,
    bimestre: number,
    valor: number,
  ): Promise<void> {
    // A nota valida intervalo e bimestre na construção (@sdd CA-002.2)
    const nota = new Nota(valor, bimestre);

    // Buscamos a matrícula via repositório de leitura (aqui simplificado via turma)
    const turma = await this.read.findTurma(matriculaId);
    if (!turma) throw new NaoEncontradoError('Matrícula não encontrada');

    /** @sdd CA-002.3 */
    if (!this.autorizacao.podeLancar(identidade, turma)) {
      throw new AcessoNegadoError();
    }

    await this.write.saveNota({
      matriculaId,
      bimestre: nota.bimestre,
      valor: nota.valor,
    });

    await this.cache.invalidate('siga:nota:');
  }
}
