/**
 * Testes unitários de cache.
 * @sdd SPEC-004
 */
import { describe, it, expect } from 'vitest';
import { MemoryCache, SafeCache, cacheKey, type Cache } from '../../packages/shared/src/index.js';

describe('SPEC-004 — Cache', () => {
  it('CA-004.1: chave segue formato siga:{dominio}:{id}:v{versao}', () => {
    expect(cacheKey('turma', 't1')).toBe('siga:turma:t1:v1');
  });

  it('CA-004.1: segunda leitura acerta cache', async () => {
    const cache = new MemoryCache();
    await cache.set('siga:aluno:a1:v1', { nome: 'Ana' });
    expect(await cache.get('siga:aluno:a1:v1')).toEqual({ nome: 'Ana' });
  });

  it('CA-004.2: invalidação por prefixo remove apenas o domínio', async () => {
    const cache = new MemoryCache();
    await cache.set('siga:nota:n1:v1', 9);
    await cache.set('siga:turma:t1:v1', { id: 't1' });
    await cache.invalidate('siga:nota:');
    expect(await cache.get('siga:nota:n1:v1')).toBeNull();
    expect(await cache.get('siga:turma:t1:v1')).toEqual({ id: 't1' });
  });

  it('CA-004.3: SafeCache degrada sem lançar', async () => {
    const quebrado: Cache = {
      get: async () => { throw new Error('redis down'); },
      set: async () => { throw new Error('redis down'); },
      invalidate: async () => { throw new Error('redis down'); },
    };
    const safe = new SafeCache(quebrado);
    expect(await safe.get('x')).toBeNull();
    await expect(safe.set('x', 1)).resolves.toBeUndefined();
    await expect(safe.invalidate('x')).resolves.toBeUndefined();
  });

  it('CA-004.4: TTL expirado retorna null', async () => {
    const cache = new MemoryCache();
    await cache.set('k', 'v', -1); // expira imediatamente
    expect(await cache.get('k')).toBeNull();
  });
});
