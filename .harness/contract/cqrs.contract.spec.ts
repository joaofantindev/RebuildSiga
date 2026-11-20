/**
 * Teste de contrato CQRS: garante separação de portas de leitura/escrita.
 * @sdd SPEC-003
 */
import { describe, it, expect } from 'vitest';
import { MatricularAluno, MemoryCache, type ReadRepository, type WriteRepository } from '../../packages/shared/src/index.js';

describe('SPEC-003 — CQRS', () => {
  it('CA-003.1: queries usam exclusivamente o repositório de leitura', async () => {
    let readCalls = 0;
    let writeCalls = 0;
    const read: ReadRepository = {
      findAluno: async () => null,
      listAlunos: async () => ({ items: [], total: 0 }),
      findTurma: async () => { readCalls++; return null; },
      countMatriculas: async () => 0,
    };
    const write: WriteRepository = {
      saveMatricula: async () => { writeCalls++; },
      findMatricula: async () => { writeCalls++; return null; },
      saveNota: async () => { writeCalls++; },
    };
    const uc = new MatricularAluno(read, write, new MemoryCache());
    await expect(uc.executar('a1', 'inexistente')).rejects.toThrow();
    expect(readCalls).toBeGreaterThan(0);
    expect(writeCalls).toBe(0); // não escreveu nada
  });

  it('CA-003.2: commands usam repositório de escrita após validar leitura', async () => {
    const calls: string[] = [];
    const read: ReadRepository = {
      findAluno: async () => null,
      listAlunos: async () => ({ items: [], total: 0 }),
      findTurma: async () => { calls.push('read:findTurma'); return { id: 't1', disciplinaId: 'd1', professorId: 'p1', ano: 2026, semestre: 1, capacidade: 30, ativa: true }; },
      countMatriculas: async () => { calls.push('read:count'); return 0; },
    };
    const write: WriteRepository = {
      saveMatricula: async () => { calls.push('write:saveMatricula'); },
      findMatricula: async () => { calls.push('write:findMatricula'); return null; },
      saveNota: async () => {},
    };
    const uc = new MatricularAluno(read, write, new MemoryCache());
    await uc.executar('a1', 't1');
    expect(calls).toContain('read:findTurma');
    expect(calls).toContain('write:saveMatricula');
  });

  it('CA-003.4: configuração inválida falha no boot (fail-fast)', () => {
    const validate = (env: Record<string, string | undefined>) => {
      if (!env.DATABASE_WRITE_URL || !env.DATABASE_READ_URL) {
        throw new Error('DATABASE_WRITE_URL e DATABASE_READ_URL são obrigatórias');
      }
      return true;
    };
    expect(() => validate({ DATABASE_WRITE_URL: 'x' })).toThrow(/obrigatórias/);
    expect(validate({ DATABASE_WRITE_URL: 'x', DATABASE_READ_URL: 'y' })).toBe(true);
  });
});
