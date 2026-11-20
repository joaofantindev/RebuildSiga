/** Fakes de infraestrutura para testes de integração (sem Postgres/Redis). */
import type { Cache, ReadRepository, WriteRepository, Turma } from '../../packages/shared/src/index.js';

const turmaFake: Turma = {
  id: 't1',
  disciplinaId: 'd1',
  professorId: 'prof-1',
  ano: 2026,
  semestre: 1,
  capacidade: 30,
  ativa: true,
};

export function fakeRead(): ReadRepository {
  return {
    findAluno: async (id) => ({ id, nome: 'Ana', matricula: '2026001', email: 'ana@etec.sp.gov.br', ativo: true }),
    listAlunos: async (page, limit) => ({
      items: [{ id: 'a1', nome: 'Ana', matricula: '2026001', email: 'ana@etec.sp.gov.br', ativo: true }],
      total: 1,
    }),
    findTurma: async () => turmaFake,
    countMatriculas: async () => 0,
  };
}

export function fakeWrite(): WriteRepository {
  return {
    saveMatricula: async () => {},
    findMatricula: async () => null,
    saveNota: async () => {},
  };
}

export class MemoryCacheSpy implements Cache {
  private data = new Map<string, { value: unknown; expiresAt: number }>();
  invalidations: string[] = [];

  async get<T>(key: string): Promise<T | null> {
    const e = this.data.get(key);
    if (!e) return null;
    if (e.expiresAt < Date.now()) { this.data.delete(key); return null; }
    return e.value as T;
  }

  async set<T>(key: string, value: T, ttl = 300): Promise<void> {
    this.data.set(key, { value, expiresAt: Date.now() + ttl * 1000 });
  }

  async invalidate(prefix: string): Promise<void> {
    this.invalidations.push(prefix);
    for (const k of this.data.keys()) if (k.startsWith(prefix)) this.data.delete(k);
  }
}

/** Simula revogação de refresh tokens (Redis) para testes de auth. */
export class RefreshTokenStore {
  private tokens = new Map<string, { userId: string; family: string; revoked: boolean }>();

  async save(token: string, userId: string, family: string): Promise<void> {
    this.tokens.set(token, { userId, family, revoked: false });
  }

  async revoke(token: string): Promise<void> {
    const entry = this.tokens.get(token);
    if (entry) entry.revoked = true;
  }

  async revokeFamily(family: string): Promise<void> {
    for (const entry of this.tokens.values()) {
      if (entry.family === family) entry.revoked = true;
    }
  }

  async isRevoked(token: string): Promise<boolean> {
    return this.tokens.get(token)?.revoked ?? true;
  }
}
