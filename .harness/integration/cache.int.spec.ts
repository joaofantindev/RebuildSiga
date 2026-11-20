/**
 * Testes de integração de cache (best-effort).
 * @sdd SPEC-004
 */
import { describe, it, expect } from 'vitest';
import { MemoryCache, SafeCache, cacheKey } from '../../packages/shared/src/index.js';
import { MemoryCacheSpy } from './helpers.js';

describe('SPEC-004 — Integração', () => {
  it('CA-004.1: hit no segundo acesso usando chave padronizada', async () => {
    const cache = new MemoryCache();
    const key = cacheKey('aluno', 'a1');
    await cache.set(key, { id: 'a1', nome: 'Ana' });
    expect(await cache.get(key)).toEqual({ id: 'a1', nome: 'Ana' });
  });

  it('CA-004.2: invalidate limpa somente o prefixo informado', async () => {
    const cache = new MemoryCacheSpy();
    await cache.set('siga:nota:n1:v1', 9);
    await cache.set('siga:aluno:a1:v1', 8);
    await cache.invalidate('siga:nota:');
    expect(await cache.get('siga:nota:n1:v1')).toBeNull();
    expect(await cache.get('siga:aluno:a1:v1')).toBe(8);
  });

  it('CA-004.3: falha do cache não derruba a API', async () => {
    const quebrado = {
      get: async () => { throw new Error('down'); },
      set: async () => { throw new Error('down'); },
      invalidate: async () => { throw new Error('down'); },
    };
    const safe = new SafeCache(quebrado);
    await expect(safe.get('k')).resolves.toBeNull();
    await expect(safe.set('k', 1)).resolves.toBeUndefined();
    await expect(safe.invalidate('k')).resolves.toBeUndefined();
  });

  it('CA-004.4: TTL expirado força nova busca', async () => {
    const cache = new MemoryCache();
    await cache.set('k', 'v', -1);
    expect(await cache.get('k')).toBeNull();
  });
});
