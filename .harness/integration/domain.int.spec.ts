/**
 * Testes de integração de domínio com fakes de repositório.
 * @sdd SPEC-002
 */
import { describe, it, expect } from 'vitest';
import { PoliticaNotaPadrao, LancarNota, AcessoNegadoError, MatricularAluno } from '../../packages/shared/src/index.js';
import { fakeRead, fakeWrite, MemoryCacheSpy } from './helpers.js';

describe('SPEC-002 — Integração', () => {
  it('CA-002.3: professor de outra turma recebe 403 (AcessoNegado)', async () => {
    const cache = new MemoryCacheSpy();
    const uc = new LancarNota(fakeRead(), fakeWrite(), new PoliticaNotaPadrao(), cache);
    await expect(
      uc.executar({ userId: 'outro-prof', roles: ['professor'] }, 't1', 1, 8),
    ).rejects.toThrow(AcessoNegadoError);
  });

  it('CA-002.5: capacidade é respeitada na matrícula', async () => {
    const read = fakeRead();
    read.countMatriculas = async () => 30;
    const uc = new MatricularAluno(read, fakeWrite(), new MemoryCacheSpy());
    await expect(uc.executar('a1', 't1')).rejects.toThrow(/Turma cheia/);
  });

  it('CA-004.2: escrita invalida chaves do domínio', async () => {
    const cache = new MemoryCacheSpy();
    await cache.set('siga:turma:t1:v1', { nome: 'Turma 1' });
    const uc = new MatricularAluno(fakeRead(), fakeWrite(), cache);
    await uc.executar('a1', 't1');
    expect(cache.invalidations).toContain('siga:turma:');
    expect(await cache.get('siga:turma:t1:v1')).toBeNull();
  });
});
