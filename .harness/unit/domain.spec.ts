/**
 * Testes unitários do domínio.
 * @sdd SPEC-002
 */
import { describe, it, expect } from 'vitest';
import {
  Nota,
  NotaInvalidaError,
  BimestreInvalidoError,
  CalculadoraMedia,
  PoliticaNotaPadrao,
  MatricularAluno,
  LancarNota,
  AcessoNegadoError,
  ConflitoError,
  MemoryCache,
  type ReadRepository,
  type WriteRepository,
  type Turma,
  type Identidade,
} from '../../packages/shared/src/index.js';

const turma: Turma = {
  id: 't1',
  disciplinaId: 'd1',
  professorId: 'prof-1',
  ano: 2026,
  semestre: 1,
  capacidade: 2,
  ativa: true,
};

function makeRepos(opts: { matriculas?: number; jaMatriculado?: boolean } = {}) {
  const read: ReadRepository = {
    findAluno: async () => null,
    listAlunos: async () => ({ items: [], total: 0 }),
    findTurma: async () => turma,
    countMatriculas: async () => opts.matriculas ?? 0,
  };
  const write: WriteRepository = {
    saveMatricula: async () => {},
    findMatricula: async () => (opts.jaMatriculado ? { id: 'm1', alunoId: 'a1', turmaId: 't1', status: 'ativa' } : null),
    saveNota: async () => {},
  };
  return { read, write };
}

describe('SPEC-002 — Domínio acadêmico', () => {
  it('CA-002.2: nota fora do intervalo é rejeitada', () => {
    expect(() => new Nota(11, 1)).toThrow(NotaInvalidaError);
    expect(() => new Nota(-1, 1)).toThrow(NotaInvalidaError);
  });

  it('bimestre inválido é rejeitado', () => {
    expect(() => new Nota(8, 5)).toThrow(BimestreInvalidoError);
  });

  it('CA-002.4: média de 6.0 com 75% aprova', () => {
    const notas = [6, 6, 6, 6].map((v, i) => new Nota(v, (i + 1) as 1 | 2 | 3 | 4));
    const resultado = new CalculadoraMedia().avaliar(notas, { aulas: 100, presencas: 75 });
    expect(resultado.media).toBe(6);
    expect(resultado.frequencia).toBe(75);
    expect(resultado.situacao).toBe('aprovado');
  });

  it('frequência abaixo de 75% reprova', () => {
    const notas = [10, 10, 10, 10].map((v, i) => new Nota(v, (i + 1) as 1 | 2 | 3 | 4));
    const resultado = new CalculadoraMedia().avaliar(notas, { aulas: 100, presencas: 74 });
    expect(resultado.situacao).toBe('reprovado');
  });

  it('CA-002.1: matrícula duplicada gera conflito', async () => {
    const { read, write } = makeRepos({ jaMatriculado: true });
    const uc = new MatricularAluno(read, write, new MemoryCache());
    await expect(uc.executar('a1', 't1')).rejects.toThrow(ConflitoError);
  });

  it('CA-002.5: turma cheia gera conflito', async () => {
    const { read, write } = makeRepos({ matriculas: 2 });
    const uc = new MatricularAluno(read, write, new MemoryCache());
    await expect(uc.executar('a1', 't1')).rejects.toThrow(/Turma cheia/);
  });

  it('CA-002.3: professor de outra turma não lança nota', () => {
    const politica = new PoliticaNotaPadrao();
    const identidade: Identidade = { userId: 'prof-2', roles: ['professor'] };
    expect(politica.podeLancar(identidade, turma)).toBe(false);
    expect(() => {
      if (!politica.podeLancar(identidade, turma)) throw new AcessoNegadoError();
    }).toThrow(AcessoNegadoError);
  });

  it('coordenador pode lançar nota em qualquer turma', () => {
    const politica = new PoliticaNotaPadrao();
    expect(politica.podeLancar({ userId: 'coord', roles: ['coordenador'] }, turma)).toBe(true);
  });

  it('LancarNota rejeita nota inválida antes de persistir', async () => {
    const { read, write } = makeRepos();
    const uc = new LancarNota(read, write, new PoliticaNotaPadrao(), new MemoryCache());
    await expect(
      uc.executar({ userId: 'prof-1', roles: ['professor'] }, 't1', 1, 42),
    ).rejects.toThrow(NotaInvalidaError);
  });
});
